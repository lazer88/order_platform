import FormRender from '@/components/form-render'
import React, { useState, useRef, useEffect } from '@shared/deps/react'
import type { FormInstance } from '@shared/deps/form-render'
import { Button, Form, Input, Modal, Radio, Space, Table, Typography, message } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { Schema } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import ScrollBar from 'react-custom-scrollbars'
import { useMount, useResetState, useSetState } from '@shared/deps/ahooks'
import {
	getProductLineAuthorizationCategoryTree,
	getPriceDetails,
	directSubordinatePageList,
	createPrice,
	editPrice,
	getRelationList,
	getPriceScope,
	getAuthorizationCategoryTree
} from '@/api/finance/price-list'
import { getDictInfo, showStringByLength } from '@/utils/common'
import OperateModal from '../components/operate-modal'
import { ModalTypeEnum } from '../../modal-type.enum'
import { RangePickerProps } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import lodash from '@shared/deps/lodash'
import SelectedCommodityModal from './../components/selected-commodity-modal'
import HeaderForm from '@/components/header-form'
import store from '@/store'
import { dict, returnFloat } from '../../config'
import { CommodityItem } from '../../interface'

type customType = {
	id: number
	customName: string
}

// type commodityType = {
// 	id: number
// 	code: string
// 	category: string
// 	model: string
// 	policyPrice: number | string
// 	categoryId: number
// 	policyPoint?: number | string
// 	standardPrice?: number
// 	relationId?: number
// }

const Index = () => {
	const formHeadRef = useRef<FormInstance>(null)
	const formRef = useRef<FormInstance>(null)
	const formRef2 = useRef<any>(null)
	const [form] = Form.useForm()
	const [forms] = Form.useForm()
	const { state } = useLocation()
	const { user } = store.getState().counter
	const [loading, setLoading] = useState(false)

	const disabledDate: RangePickerProps['disabledDate'] = current => {
		return current && current < dayjs().subtract(1, 'days').endOf('day')
	}
	// 选择客户
	const [customStatus, setCustomStatus] = useState(2)
	const [customTable, setCustomTable] = useState<customType[]>([])
	const [customPagination, setCustomPagination] = useState({
		page: 1,
		size: 10
	})
	const [customTableRowKey, setCustomTableRowKey] = useState<React.Key[]>([])
	// const [customTableRows, setCustomTableRows] = useState<any[]>([])
	const customTableRowSelection = {
		selectedRowKeys: customTableRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: customType[]) => {
			setCustomTableRowKey(selectedRowKeys)
			// setCustomTableRows(selectedRows)
		}
	}

	//选择客户-MOdal
	const [selectCustomTable, setSelectCustomTable] = useState<customType[]>([])
	const [selectCustomModal, setSelectCustomModal] = useSetState({
		loading: false,
		visible: false,
		page: 1,
		size: 10,
		total: 0
	})
	const [selectCustomTableRowKey, setSelectCustomTableRowKey] = useState<React.Key[]>([])
	const [selectCustomTableRows, setselectCustomTableRows] = useState<any[]>([])
	const selectCustomTableRowSelection = {
		selectedRowKeys: selectCustomTableRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: customType[]) => {
			setSelectCustomTableRowKey(selectedRowKeys)
			setselectCustomTableRows(selectedRows)
		},
		getCheckboxProps: (record: customType) => {
			const idList: number[] = customTable.map(i => i.id)
			return {
				disabled: idList.includes(record.id)
			}
		}
	}
	const customTableColumns: ColumnsType<customType> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (_: any, record: customType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'id',
			width: 180,
			render: (_: any, record: customType) => (
				<a
					style={{ color: 'red' }}
					onClick={() => {
						setCustomTable(customTable.filter(i => record.id !== i.id))
						setCustomTableRowKey(customTableRowKey.filter(i => record.id !== i))
						// console.log(record, customTableRowKey);
					}}
				>
					删除
				</a>
			)
		},
		{
			title: '客户名称',
			dataIndex: 'name'
		}
	]
	const getCustomPageList = (param: any) => {
		setSelectCustomModal({ loading: true })
		directSubordinatePageList({ outletsId: user.outletsId, ...param })
			.then(res => {
				setSelectCustomTable(res.data.records)
				// setCustomTable(res.data.records)
				setSelectCustomModal({ size: res.data.size, total: res.data.total, page: res.data.current })
			})
			.finally(() => {
				setSelectCustomModal({ loading: false })
			})
	}

	// 商品价格
	// let DeletedIdList: any = []
	const [deletedIdList, setDeletedIdList] = useState<any>([])
	const [commodityTable, setCommodityTable] = useSetState<{ data: CommodityItem[]; total: number }>({
		data: [],
		total: 0
	})
	const [commoditySelectTable, setCommoditySelectTable] = useSetState<{ show: boolean; data: CommodityItem[] }>({
		show: false,
		data: []
	})
	const [commodityRowKey, setCommodityRowKey] = useState<React.Key[]>([])
	const commodityRowSelection = {
		// type: 'checkbox',
		selectedRowKeys: commodityRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setCommodityRowKey(selectedRowKeys)
		}
	}
	const [cateOptions, setCateOptions] = useState([]) // 商品类目

	// 商品查询
	const getSelectedData = (param?: { categoryIdList: number[][]; code: string; model: string }) => {
		let filterData = [...commodityTable?.data]
		// console.log('***** ~ param:', param)
		if (param?.categoryIdList && param?.categoryIdList?.length > 0) {
			const filterIds = param?.categoryIdList.map(i => {
				return i[i.length - 1]
			})
			filterData = filterData?.filter((i: CommodityItem) => filterIds.includes(i.categoryId))
		}
		if (param?.code) {
			filterData = filterData?.filter((i: CommodityItem) => i.code.includes(param.code))
		}
		if (param?.model) {
			filterData = filterData?.filter((i: CommodityItem) => i.model.includes(param.model))
		}
		setCommoditySelectTable({
			show: param ? true : false,
			data: param ? filterData : []
		})
	}
	const FormFooter = () => (
		<div style={{ width: '100%', borderBottom: '1px solid #f0f0f0' }}>
			<Space
				style={{
					display: 'flex',
					justifyContent: 'end',
					alignItems: 'center',
					marginBottom: '16px'
				}}
			>
				<Button
					type="primary"
					ghost
					onClick={() => {
						formRef.current?.resetFields()
						setCommodityRowKey([])
						getSelectedData()
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						const param = formRef.current?.getValues()
						setCommodityRowKey([])
						getSelectedData(param)
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	)
	const chooseSchema: Schema = {
		type: 'object',
		column: 4,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			categoryIdList: {
				title: '商品类目',
				type: 'array',
				widget: 'cascader',
				cellSpan: 2,
				placeholder: '请输入商品类目',
				props: {
					multiple: true,
					fieldNames: {
						label: 'name',
						value: 'id',
						children: 'children'
					},
					options: cateOptions,
					style: { width: '100%' },
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 'responsive',
					displayRender: (label: string[]) => label.join('/')
				}
			},
			model: {
				title: '型号',
				type: 'string',
				placeholder: '请输入型号'
			},
			code: {
				title: '商品编码',
				type: 'string',
				placeholder: '请选择商品编码'
			},
			Footer: {
				cellSpan: 4,
				type: 'string',
				widget: 'FormFooter'
			}
		}
	}

	// 选择商品
	const [commodityVisible, setCommodityVisible] = useState<boolean>(false)
	const [productType, setProductType] = useState(0) // 产品线
	const [commodityPagination, setCommodityPagination] = useState({ size: 10, page: 1 })
	const [policyNumber, setPolicyNumber] = useState(2)
	const navigate = useNavigate()

	const [modalData, setModalData] = useSetState<{
		visible: boolean
		operateType: string
		num?: number
		id: number | number[]
		modalType?: string
		title?: string
		failData?: { type: string; name: string; failMsg: string; data: JSX.Element; context: string }
	}>({
		visible: false,
		operateType: '',
		id: 0
	})

	const [failModalData, setFailModalData] = useSetState<{
		visible: boolean
		title: string
		tipTitle: string
		tipContext: string
		warnMsg: string
		failList: any
	}>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: []
	})

	const addSchema: Schema = {
		type: 'object',
		column: 4,
		displayType: 'row',
		properties: {
			name: {
				title: '价格表名称',
				type: 'string',
				span: 8,
				max: 100,
				placeholder: '请输入价格表名称',
				required: true,
				rules: CN_BOOLEAN
			},
			beginTime: {
				title: '开始时间',
				type: 'string',
				span: 8,
				widget: 'datePicker',
				required: true,
				props: {
					disabledDate: disabledDate
				}
			},
			endTime: {
				title: '结束时间',
				type: 'string',
				span: 8,
				widget: 'datePicker',
				required: true,
				rules: [
					{
						validator: (_: any, value: string) => {
							const startVal = new Date(formRef.current?.getValues().beginTime).getTime() / 1000
							const endVal = new Date(value).getTime() / 1000
							if (startVal && endVal && endVal < startVal) {
								throw new Error('结束时间需大于等于开始时间')
							}
							return true
						}
					}
				],
				props: {
					disabledDate: disabledDate
				}
			},
			remark: {
				title: '备注说明',
				type: 'string',
				max: 100,
				span: 24,
				placeholder: '请输入备注说明',
				rules: CN_BOOLEAN
			}
		}
	}

	const tabColumns: any = [
		{
			title: '序号',
			width: 70,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '商品类目',
			width: 280,
			dataIndex: 'category'
		},
		{
			title: '型号',
			width: 160,
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			width: 100,
			dataIndex: 'code'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 160,
			render: (text: string) => <>{text ?? '--'}</>
		},
		{
			title: '基准价(元)',
			width: 120,
			dataIndex: 'standardPrice'
		},
		{
			title: (
				<div>
					<div>
						<span style={{ color: '#FF5F67' }}> * </span>
						政策点位(基于基准价)
					</div>
				</div>
			),
			dataIndex: 'policyPoint',
			width: 200,
			render: (text: string, record: any, index: number) => (
				<Form.Item
					name={[record.key, 'policyPoint']}
					rules={[
						{
							required: true,
							message: '请输入政策点位'
						}
					]}
					getValueFromEvent={(e: any) => {
						let val = e.target.value.match(/^[0-9]{1,2}\.([0-9]{0,2})|^[0-9]{0,2}/)[0].replace(/^0\d/g, '')
						// console.log(val);
						// commoditySelectTable.show ? commoditySelectTable.data : commodityTable
						if (commoditySelectTable.show) {
							setCommoditySelectTable({
								data: commoditySelectTable.data.map(i => {
									if (record.key == i.key) {
										return { ...i, policyPoint: val }
									} else {
										return i
									}
								})
							})
						} else {
							setCommodityTable({
								data: commodityTable.data.map(i => {
									if (record.key == i.key) {
										return { ...i, policyPoint: val }
									} else {
										return i
									}
								})
							})
						}
						return val
					}}
					initialValue={text}
				>
					<Input placeholder="请输入" className={modules['input-group']} addonBefore="-" addonAfter="%" />
				</Form.Item>
			)
		},
		{
			title: '政策单价(元)',
			width: 120,
			dataIndex: 'policyPrice',
			render: (text: string, record: any) => {
				let val =
					record.policyPoint && record.standardPrice
						? record.standardPrice * (1 - record.policyPoint / 100)
						: false
				return val ? returnFloat(lodash.round(val, 2)) : '--'
			}
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					政策数量
				</>
			),
			width: 110,
			dataIndex: 'policyNum',
			render: (text: string, record: any) =>
				policyNumber == 2 ? (
					<Form.Item
						name={[record.key, 'policyNum']}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: '请输入政策数量'
							},
							{
								validator: async (rule, value) => {
									if (value && +value == 0) {
										throw new Error('数量不能小于1')
									} else {
										setCommodityTable({
											data: commodityTable.data.map(i => {
												if (i.key == record.key) {
													return { ...i, policyNum: value }
												} else {
													return i
												}
											})
										})
									}
								}
							}
						]}
						getValueFromEvent={(e: any) => {
							return e.target.value.match(/^[0-9]{0,5}/)[0].replace(/^0\d/g, '')
						}}
					>
						<Input />
					</Form.Item>
				) : (
					<span>不限制</span>
				)
		}
	]
	const getColumns = () => {
		const columns = tabColumns
		columns.splice(1, 0, {
			width: 70,
			title: '操作',
			dataIndex: 'operate',
			render: (text: string, record: any) => (
				<Typography.Link
					style={{ color: 'red', cursor: 'pointer' }}
					onClick={() => {
						setCommoditySelectTable({ data: commoditySelectTable.data.filter(i => record.key !== i.key) })
						const newData = commodityTable.data.filter(i => {
							if (record.key == i.key && i.relationId) {
								setDeletedIdList(deletedIdList.concat([i.relationId]))
							}
							return record.key !== i.key
						})
						setCommodityTable({
							data: newData,
							total: newData.length
						})
						setCommodityRowKey(commodityRowKey.filter(i => record.key !== i))
						const lists: any = {}
						if (commoditySelectTable.show) {
							commoditySelectTable.data.map(i => {
								lists[i.key] =
									record.key == i.key
										? {
												...i,
												policyPoint: '',
												policyNum: ''
										  }
										: { ...i }
							})
						} else {
							commodityTable.data.map(i => {
								lists[i.key] =
									record.key == i.key
										? {
												...i,
												policyPoint: '',
												policyNum: ''
										  }
										: { ...i }
							})
						}
						form?.setFieldsValue(lists)
					}}
				>
					删除
				</Typography.Link>
			)
		})
		return columns
	}

	const getFailData = (val: any) => {
		if (val.commodityFailList) {
			return (
				<div>
					<Table
						rowKey="id"
						columns={[
							{
								title: '商品类目',
								dataIndex: 'categoryPathName'
							},
							{
								title: '型号',
								dataIndex: 'model'
							},
							{
								title: '商品编码',
								dataIndex: 'code'
							},
							{
								title: '生产用编码',
								dataIndex: 'productCode',
								render: (text: string) => (text === null ? '--' : text)
							},
							{
								title: '失败原因',
								dataIndex: 'failReason',
								render: (text: string) => <>{showStringByLength(text, 12)}</>
							}
						]}
						dataSource={val.commodityFailList}
						pagination={false}
					/>
				</div>
			)
		} else if (val.applicationScopeFailList) {
			return (
				<div>
					<Table
						rowKey="channelOutletsId"
						columns={[
							{
								title: '客户名称',
								dataIndex: 'channelOutletsName',
								render: (text: string) => <>{showStringByLength(text, 12)}</>
							}
						]}
						dataSource={val.applicationScopeFailList}
						pagination={false}
					/>
				</div>
			)
		} else {
			return <></>
		}
	}

	//  新增/编辑
	const add = async () => {
		let param: any = {}
		formHeadRef.current?.validateFields().then(val => {
			param = { ...val }
			if (customStatus == 2 && customTable.length == 0) {
				return message.error('请选择客户范围')
			}
			param.customerScopeConfig = customStatus
			param.channelIdList = customTable?.map(i => {
				return i.id
			})
			console.log(commoditySelectTable, commodityTable)
			// param.channelIdList = [20, 19, 21, 22]
			if (commodityTable.data.length == 0) {
				return message.error('请选择商品')
			}
			console.log(
				policyNumber === 2 &&
					commodityTable.data?.some(i => {
						return !i.policyNum
					})
			)
			form.validateFields().then(vals => {
				if (
					policyNumber === 2 &&
					commodityTable.data?.some(i => {
						return !i.policyNum
					})
				) {
					return message.error('请输入政策数量！')
				}
				if (
					commodityTable.data?.some(i => {
						return !i.policyPoint
					})
				) {
					return message.error('请输入政策点位！')
				}
				param.commodityPriceRelationCreatedOrUpdatedDTOList = commodityTable.data?.map(
					(i: any, index: number) => {
						// console.log('***** ~ i:', i)
						return {
							commodityId: i.id,
							policyNum: i.policyNum ? i.policyNum : null,
							policyPoint: i.policyPoint ? i.policyPoint : null,
							id: state?.id && i.relationId ? i.relationId : null,
							productionCodeId: i.productionCodeId
						}
					}
				)
				param.productLineValue = productType
				param.numConfig = policyNumber
				param.type = 2
				console.log(param)
				// return
				setLoading(true)
				if (state?.id) {
					param.commodityPriceRelationDeletedIdList = deletedIdList
					editPrice({ ...param, id: state?.id })
						.then(res => {
							if (!res.data.result) {
								setModalData({
									visible: true,
									operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
									failData: {
										type: '操作',
										name: '编辑价格表',
										failMsg: res.data.failMsg,
										data: getFailData(res.data),
										context: ''
									}
								})
							} else {
								message.success('编辑保存政策价格表成功')
								navigate(toAdminPath('/finance/price-list'), { state: { tabKey: '2' } })
							}
						})
						.catch(res => {
							// console.log('***** ~ msg:',res )
							setModalData({
								visible: true,
								operateType: ModalTypeEnum.OPERATE_FAIL,
								failData: {
									type: '编辑',
									name: '',
									failMsg: '',
									data: <></>,
									context: res.response.data.msg
								}
							})
						})
						.finally(() => {
							setLoading(false)
						})
				} else {
					createPrice(param)
						.then(res => {
							if (!res.data.result) {
								setModalData({
									visible: true,
									operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
									failData: {
										type: '操作',
										name: '新增价格表',
										failMsg: res.data.failMsg,
										data: getFailData(res.data),
										context: ''
									}
								})
							} else {
								message.success('新增政策价格表成功')
								navigate(toAdminPath('/finance/price-list'), { state: { tabKey: '2' } })
							}
						})
						.finally(() => {
							setLoading(false)
						})
				}
			})
		})
	}

	//  打开批量删除弹窗
	const openBatch = (type: string) => {
		if (type === 'custom') {
			setModalData({
				num: customTableRowKey.length,
				modalType: type,
				title: '删除客户',
				visible: true,
				operateType: ModalTypeEnum.NEW_BATCH_DEL
			})
		}
		if (type === 'commodity') {
			setModalData({
				num: commodityRowKey.length,
				modalType: type,
				title: '删除商品',
				visible: true,
				operateType: ModalTypeEnum.NEW_BATCH_DEL
			})
		}
	}

	//  批量操作
	const batchDel = (val?: string) => {
		if (modalData.modalType === 'custom') {
			// 客户删除
			setCustomTable(customTable.filter(i => !customTableRowKey.includes(i.id)))
			setCustomTableRowKey([])
		}
		if (modalData.modalType === 'commodity') {
			// 商品删除
			setCommoditySelectTable({ data: commoditySelectTable.data.filter(i => !commodityRowKey.includes(i.key)) })
			const list: any = []
			const newData = commodityTable.data.filter(i => {
				if (commodityRowKey.includes(i.key) && i.relationId) {
					list.push(i.relationId)
				}
				return !commodityRowKey.includes(i.key)
			})
			setCommodityTable({ data: newData, total: newData.length })
			list.length && setDeletedIdList(deletedIdList.concat(list))
			setCommodityRowKey([])
			const lists: any = {}
			if (commoditySelectTable.show) {
				commoditySelectTable.data.map(i => {
					lists[i.key] = commodityRowKey.includes(i.key)
						? {
								...i,
								policyPoint: '',
								policyNum: ''
						  }
						: { ...i }
				})
			} else {
				commodityTable.data.map(i => {
					lists[i.key] = commodityRowKey.includes(i.key)
						? {
								...i,
								policyPoint: '',
								policyNum: ''
						  }
						: { ...i }
				})
			}
			form?.setFieldsValue(lists)
		}
		if (modalData.modalType === 'policy') {
			// 调整
			if (val) {
				const lists: any = {}
				if (commoditySelectTable.show) {
					setCommoditySelectTable({
						data: commoditySelectTable.data.map(i => {
							lists[i.key] = commodityRowKey.includes(i.key)
								? {
										...i,
										policyPoint: val
								  }
								: { ...i }
							if (commodityRowKey.includes(i.key)) {
								return { ...i, policyPoint: val }
							} else {
								return i
							}
						})
					})
				} else {
					setCommodityTable({
						data: commodityTable.data.map(i => {
							lists[i.key] = commodityRowKey.includes(i.key)
								? {
										...i,
										policyPoint: val
								  }
								: { ...i }
							if (commodityRowKey.includes(i.key)) {
								return { ...i, policyPoint: val }
							} else {
								return i
							}
						})
					})
				}
				form?.setFieldsValue(lists)
			}
		}
		setModalData({ visible: false, operateType: '' })
	}
	useEffect(() => {
		if (selectCustomModal.visible) {
			getCustomPageList({})
		}
	}, [selectCustomModal.visible])
	useEffect(() => {
		if (state?.id) {
			getPriceDetails({ priceId: state.id, type: 2 }).then(res => {
				const val = res.data
				formHeadRef.current?.setValues({
					// 政策价格表
					...val,
					beginTime: dayjs(res.data.beginTime).format('YYYY-MM-DD'),
					endTime: dayjs(res.data.endTime).format('YYYY-MM-DD')
				})
				setCustomStatus(val.customerScopeConfig) // 客户范围
				getPriceScope(state.id).then((resa: any) => {
					setCustomTable(
						resa.data?.map((i: any) => {
							return {
								name: i.channelOutletsName,
								id: i.channelOutletsId
							}
						})
					) // 客户
				})
				setPolicyNumber(val.numConfig) // 政策数量
				setProductType(val.productLineValue) // 产品线
				// 商品类目
				getProductLineAuthorizationCategoryTree(val.productLineValue).then(res => {
					setCateOptions(res.data)
				})
				getRelationList({ priceId: state.id, type: 2, size: -1 }).then(ress => {
					// 商品
					const lists: any = {}
					const data = ress.data.records?.map((i: any) => {
						lists[`${i.id}+${i.productionCodeId}`] = {
							...i,
							policyPoint: i.policyPoint,
							policyNum: i.policyNum
						}
						return { ...i, standardPrice: i.price, key: `${i.id}+${i.productionCodeId}` }
					})
					setCommodityTable({
						data: data,
						total: data.length
					})
					form?.setFieldsValue(lists)
				})
			})
		} else {
			getAuthorizationCategoryTree().then(res => {
				setCateOptions(res.data)
			})
		}
	}, [state?.id])

	useEffect(() => {
		if (state?.commodityData?.length > 0) {
			console.log(state?.commodityData)
			const lists: any = {}
			const data = state?.commodityData?.map(
				(i: {
					commodityId: number
					productionCodeId: number
					policyPoint: number
					categoryPathName: string
					commodityModel: string
					commodityCode: string
				}) => {
					lists[`${i.commodityId}+${i.productionCodeId}`] = {
						...i,
						policyPoint: Math.abs(i.policyPoint)
					}
					return {
						...i,
						category: i.categoryPathName,
						model: i.commodityModel,
						code: i.commodityCode,
						id: i.commodityId,
						key: `${i.commodityId}+${i.productionCodeId}`,
						policyPoint: Math.abs(i.policyPoint)
					}
				}
			)
			setProductType(state?.productLineValue)
			console.log(data)
			setCommodityTable({
				data: data,
				total: data.length
			})
			form?.setFieldsValue(lists)
		}
	}, [state?.commodityData])

	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				<TitleBar style={{ fontWeight: 'bold' }} label="政策价格表" />
				<FormRender ref={formHeadRef} schema={addSchema} labelWidth={100} colon={false}></FormRender>
				<TitleBar style={{ fontWeight: 'bold' }} label="客户范围" />
				<div>
					<div className={modules['span']}>
						<span className={modules['spot']}>适用客户</span>
					</div>
					<Radio.Group
						onChange={e => {
							setCustomStatus(e.target.value)
						}}
						value={customStatus}
					>
						<Radio value={1}>不限制</Radio>
						<Radio value={2}>限制范围</Radio>
					</Radio.Group>
				</div>
				{customStatus === 2 ? (
					<>
						<div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
							<Space size={16}>
								<Button onClick={() => setSelectCustomModal({ visible: true })} type="primary">
									选择客户
								</Button>
								{customTableRowKey.length > 0 && (
									<Button
										style={{ borderColor: 'red', color: 'red' }}
										onClick={() => openBatch('custom')}
									>
										批量删除
									</Button>
								)}
							</Space>
							<span style={{ marginLeft: 'auto' }}>
								已选择<span style={{ color: '#503FA6' }}>{customTableRowKey.length}</span>项
							</span>
						</div>
						<Table
							rowKey="id"
							style={{ marginBottom: '16px' }}
							columns={customTableColumns}
							rowSelection={customTableRowSelection}
							dataSource={customTable}
							pagination={{
								showQuickJumper: true,
								showSizeChanger: true,
								pageSize: customPagination.size,
								current: customPagination.page,
								total: customTable.length,
								showTotal: () => `共 ${customTable.length} 条记录`,
								pageSizeOptions: [10, 20, 30, 50, 100],
								onChange: (page, size) => {
									setCustomPagination({ page, size })
									// console.log(page, size);
								}
							}}
						/>
					</>
				) : null}
				<TitleBar style={{ fontWeight: 'bold' }} label="商品价格" />
				<FormRender
					style={{ width: '100%' }}
					ref={formRef}
					colon={false}
					schema={chooseSchema}
					widgets={{ FormFooter }}
				/>
				{/* <HeaderForm schema={chooseSchema} hasDivider={false} submit={(e: any) => submit(e)} reset={reset} /> */}
				<div style={{ marginBottom: '16px' }}>
					<Space>
						<Button onClick={() => setCommodityVisible(true)} type="primary">
							选择商品
						</Button>
						{commodityRowKey.length > 0 && (
							<Button style={{ borderColor: 'red', color: 'red' }} onClick={() => openBatch('commodity')}>
								批量删除
							</Button>
						)}
						{commodityRowKey.length > 0 && (
							<Button
								onClick={() => {
									setModalData({
										num: commodityRowKey.length,
										modalType: 'policy',
										title: '填写政策点位',
										visible: true,
										operateType: ModalTypeEnum.NEW_BATCH_DEL
									})
								}}
								type="primary"
							>
								批量调整点位
							</Button>
						)}
					</Space>
				</div>
				<div>
					<div className={modules['span']}>
						<span className={modules['spot']}>政策数量</span>
					</div>
					<Radio.Group
						onChange={e => {
							setPolicyNumber(e.target.value)
						}}
						value={policyNumber}
					>
						<Radio value={1}>不限制</Radio>
						<Radio value={2}>限制数量</Radio>
					</Radio.Group>
				</div>
				<div style={{ display: 'flex', justifyContent: 'space-between' }}>
					<div>
						<div className={modules['span_A']} style={{ width: '100px' }}>
							<span style={{ color: '#9D9D9D', fontWeight: 'bold' }}>产品线</span>
						</div>
						<span>{productType ? dict.commodity_product_line_value[productType?.toString()] : ''}</span>
					</div>
					<div>
						<span style={{ marginLeft: 'auto' }}>
							已选择<span style={{ color: '#503FA6' }}>{commodityRowKey.length}</span>项
						</span>
					</div>
				</div>
				<Form form={form}>
					<Table
						columns={getColumns()}
						dataSource={commoditySelectTable.show ? commoditySelectTable.data : commodityTable.data}
						rowKey={record => record.key}
						rowSelection={commodityRowSelection}
						scroll={{ x: 1230 }}
						pagination={{
							showQuickJumper: true,
							showSizeChanger: true,
							pageSize: commodityPagination.size,
							current: commodityPagination.page,
							total: commoditySelectTable.show ? commoditySelectTable.data.length : commodityTable.total,
							showTotal: () =>
								`共 ${
									commoditySelectTable.show ? commoditySelectTable.data.length : commodityTable.total
								} 条记录`,
							pageSizeOptions: [10, 20, 30, 50, 100],
							onChange: (page, size) => {
								setCommodityPagination({ page, size })
							}
						}}
					></Table>
				</Form>
			</ScrollBar>
			<div className={modules['bottom-bth']}>
				<Space>
					<Button
						onClick={() => navigate(toAdminPath('/finance/price-list'), { state: { tabKey: '2' } })}
						type="primary"
						ghost
					>
						取消
					</Button>
					<Button type="primary" onClick={add} loading={loading}>
						{state?.id ? '保存' : '新增'}
					</Button>
				</Space>
			</div>
			<Modal
				title={'选择客户'}
				open={selectCustomModal.visible}
				width={850}
				onCancel={() => {
					setSelectCustomModal({ visible: false })
					setSelectCustomTableRowKey([])
					setselectCustomTableRows([])
				}}
				footer={
					<div style={{ display: 'flex', justifyContent: 'space-between' }}>
						<div>
							<span style={{ marginLeft: 'auto' }}>
								已选择<span style={{ color: '#503FA6' }}>{selectCustomTableRowKey.length}</span>项
							</span>
						</div>
						<Space>
							<Button
								type="primary"
								ghost
								onClick={() => {
									setSelectCustomModal({ visible: false })
									setSelectCustomTableRowKey([])
									setselectCustomTableRows([])
								}}
							>
								取消
							</Button>
							<Button
								type="primary"
								disabled={selectCustomTableRows.length == 0}
								onClick={() => {
									setCustomTable(customTable.concat(selectCustomTableRows))
									setSelectCustomTableRowKey([])
									setselectCustomTableRows([])
									setSelectCustomModal({ visible: false })
								}}
							>
								确定
							</Button>
						</Space>
					</div>
				}
			>
				<Form
					form={forms}
					className={modules['customModal']}
					labelCol={{
						style: {
							width: '100px'
						}
					}}
				>
					<div style={{ display: 'flex', justifyContent: 'space-between' }}>
						<Form.Item name="nameAllLike" label="客户名称">
							<Input placeholder="请输入客户名称"></Input>
						</Form.Item>
						<Form.Item>
							<Space>
								<Button
									type="primary"
									onClick={() => {
										const param = forms.getFieldsValue()
										getCustomPageList({ page: 1, ...param })
										setSelectCustomTableRowKey([])
										setselectCustomTableRows([])
									}}
								>
									查询
								</Button>
								<Button
									type="primary"
									ghost
									onClick={() => {
										forms.resetFields()
										getCustomPageList({ page: 1 })
										setSelectCustomTableRowKey([])
										setselectCustomTableRows([])
									}}
								>
									重置
								</Button>
							</Space>
						</Form.Item>
					</div>
				</Form>
				<Table
					rowKey="id"
					columns={lodash.cloneDeep(customTableColumns).filter(i => i.title !== '操作')}
					rowSelection={selectCustomTableRowSelection}
					dataSource={selectCustomTable}
					loading={selectCustomModal.loading}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: selectCustomModal.size,
						current: selectCustomModal.page,
						total: selectCustomModal.total,
						showTotal: () => `共 ${selectCustomModal.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onChange: (page, size) => {
							const param = forms.getFieldsValue()
							getCustomPageList({ page, size, ...param })
						}
					}}
				></Table>
			</Modal>
			<SelectedCommodityModal
				setCateOptions={setCateOptions}
				setCommodityVisible={setCommodityVisible}
				commodityVisible={commodityVisible}
				productType={productType}
				setProductType={setProductType}
				commodityTable={commodityTable}
				setCommodityTable={setCommodityTable}
				commoditySelectTable={commoditySelectTable}
				setCommoditySelectTable={setCommoditySelectTable}
				setCommodityRowKey={setCommodityRowKey}
				dict={dict}
				form={form}
				selectedIds={{
					ids: commodityTable.data.map((i: CommodityItem) => {
						return i.id
					}),
					idsChild: commodityTable.data.map((i: CommodityItem) => {
						return i?.productionCodeId ?? 0
					})
				}}
			></SelectedCommodityModal>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				batchDel={batchDel}
			/>
		</>
	)
}

export default Index
