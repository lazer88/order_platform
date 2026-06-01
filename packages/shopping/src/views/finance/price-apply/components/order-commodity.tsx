import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { useMemoizedFn, useRequest, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Steps, Table, Tooltip, message } from '@shared/deps/antd'
import { useContext, useEffect, useRef, useState } from '@shared/deps/react'
import { ModalTypeEnum, lodashToFixed, statusColor } from './const'
import { deepCopy } from '@/utils/common'
import OperateModal from './operate-modal'
import {
	listEffectiveStandardPrice,
	listOrderProductLine,
	pageByCondition,
	pageOderLineInfoPriceApplication,
	pageOrderInfoPriceApplication,
	pageOrderItem
} from '@/api/finance/price-apply'

import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import modules from './const.module.scss'
import { modalDataType, PAItem } from './interface'
import { MainContext } from '@/components/layouts'
interface props {
	dict: any
	orderCommodityModal: { visible: boolean, id: number }
	setOrderCommodityModal: Function
	rowSelect: PAItem[]
	productType: string
	setProductType: Function
	setRowSelect: Function
	setQuerySelect: Function
	form?: any
	summary: any
	supplier: number
	customePageSize?: number
	setCustomePageSize?: Function
	sceneType?: number
}

export default (props: props) => {
	const {
		form,
		dict,
		supplier,
		orderCommodityModal,
		setOrderCommodityModal,
		rowSelect,
		productType,
		setProductType,
		setRowSelect,
		setQuerySelect,
		summary,
		customePageSize,
		setCustomePageSize,
		sceneType
	} = props
	const { state } = useLocation()
	const { user } = useSelector((store: StoreState) => store.counter)
	const { scrollSize } = useContext(MainContext)

	const orderRef = useRef<FormInstance>(null)
	const commodityRef = useRef<FormInstance>(null)
	const [current, setCurrent] = useState<number>(0) //当前进度
	const [productLineValue, setProductLineValue] = useState<undefined | string>() // 产品线
	const [productTypeList, setProductTypeList] = useState([])
	const [allList, setAllList] = useState<Record<string, any>>({})
	const [recordRows, setRecordRows] = useState<Record<string, PAItem>>({})
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<PAItem[]>([])
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: PAItem[]) => {
			setSelectedRowKey(selectedRowKeys)
			setSelectedRows(selectedRows)
		},
		getCheckboxProps: (record: PAItem) => ({
			disabled: false
		})
	}
	const [commoditySelectedRowKey, setCommoditySelectedRowKey] = useState<React.Key[]>([])
	const [commoditySelectedRows, setCommoditySelectedRows] = useState<PAItem[]>([])
	const commodityRowSelection = {
		selectedRowKeys: commoditySelectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: PAItem[]) => {
			setCommoditySelectedRowKey(selectedRowKeys)
			setCommoditySelectedRows(selectedRows)
		},

		getCheckboxProps: (record: any) => {
			let list: number[] = rowSelect?.map((i: any) => i.orderLineId || i.orderInfoLineId || 0)
			return {
				disabled: list.includes(record.id)
			}
		}
	}
	const [tableData, setTableData] = useSetState<{
		data: PAItem[]
		loading: boolean
		total: number
		page: number
		size: number
		param: any
	}>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: customePageSize ?? 10,
		param: {}
	})
	const [commodityTableData, setCommodityTableData] = useSetState<{
		data: PAItem[]
		loading: boolean
		total: number
		page: number
		size: number
		param: any
	}>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: customePageSize ?? 10,
		param: {}
	})
	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '' }
	})
	const columns = [
		{
			title: '序号',
			render: (text: string, record: PAItem, index: number) => <>{index + 1}</>
		},
		{ title: '订单号', dataIndex: 'code' },
		{ title: '订单类型', dataIndex: 'orderType', render: (text: string) => dict.order_type[text] ?? '' },
		{
			title: '订单状态',
			dataIndex: 'orderStatus',
			render: (text: number) => (
				<span
					style={{
						color: statusColor(text) ?? '#503fa6',
						fontWeight: 'bold',
						padding: '2px 5px',
						borderRadius: '2px'
					}}
				>
					{dict.order_status[text] ?? ''}
				</span>
			)
		}
	]
	const commodityColumns = [
		{
			title: '序号',
			width: '70px',
			render: (text: string, record: PAItem, index: number) => <>{index + 1}</>
		},
		{ title: '订单号', width: '150px', dataIndex: 'orderInfoCode' },
		{ title: '订单类型', width: '110px', dataIndex: 'orderType', render: (text: string) => dict.order_type[text] ?? '' },
		{ title: '商品型号', width: '150px', dataIndex: 'commodityModel', render: (text: string) => text ? text : '--' },
		{ title: '商品编码', width: '150px', dataIndex: 'commodityCode', render: (text: string, record: PAItem,) => text ? text : '--' },
		{
			title: '规格',
			width: '150px',
			render: (text: string, record: any) => {
				const tit = record.propertyList?.map((i: { propertyName: string, propertyValue: string }, index: number) => {
					return record.propertyList?.[index + 1] ? `${i.propertyName} : ${i.propertyValue},` : `${i.propertyName} : ${i.propertyValue}`
				})
				return record.displayName ? <Tooltip
					placement="topLeft"
					title={<div style={{ padding: '12px' }}>
						<div>{record.displayName}</div>
						<div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
						<div>{tit}</div>
					</div>} color="#fff" styles={{
						root: { minWidth: '300px', maxWidth: '450px' },
						body: { color: '#333' }
					}}>
					{record.displayName?.length > 12 ? `${record.displayName.slice(0, 12)}...` : record.displayName}
				</Tooltip> : '--'
			}
		},
		{ title: '生产用编码', width: '120px', dataIndex: 'productionCode', render: (text: string, record: PAItem,) => text ? text : '--' },
		{ title: '是否标品', width: '100px', dataIndex: 'attribute', render: (text: string) => dict.commodity_attribute[text] ?? '' },
		{ title: '是否定制', width: '100px', dataIndex: 'isCustomize', render: (text: boolean) => (text ? '定制' : '非定制') }
	]
	const getTitleBar = () => (
		<TitleBar style={{ margin: '0' }} label={<span style={{ fontWeight: 'bold' }}>选择商品</span>} />
	)
	const getTitleBarOne = () => (
		<TitleBar style={{ margin: '0' }} label={<span style={{ fontWeight: 'bold' }}>选择产品线</span>} />
	)
	const getTitleBarTwo = () => (
		<TitleBar style={{ margin: '0' }} label={<span style={{ fontWeight: 'bold' }}>选择订单</span>} />
	)
	const cleanSelectKey = (key: number) => {
		if (key === 1) {
			setCommoditySelectedRowKey([])
		} else {
			setSelectedRowKey([])
		}
	}
	const FormFooter = useMemoizedFn(() => (
		<div style={{ width: '100%' }}>
			<Space
				style={{
					display: 'flex',
					justifyContent: 'end',
					alignItems: 'center'
				}}
			>
				<Button
					type="primary"
					ghost
					onClick={() => {
						cleanSelectKey(current)
						if (current === 0) {
							orderRef.current?.setValues({
								orderCode: undefined,
								orderType: undefined
							})
							const param = orderRef.current?.getValues()
							getPageByCondition({ page: 1, size: 10, productLineList: param.productLineValue })
						}
						if (current === 1) {
							commodityRef.current?.setValues({
								commodityType: undefined,
								commodityCode: undefined
							})
							const param = commodityRef.current?.getValues()
							getPageOrderItem({ page: 1, size: 10, ...param })
						}
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						cleanSelectKey(current)
						if (current === 0) {
							const param = orderRef.current?.getValues()
							getPageByCondition({
								page: 1,
								size: 10,
								codeLike: param.orderCode,
								orderType: param.orderType,
								productLineList: param.productLineValue
							})
						}
						if (current === 1) {
							const param = commodityRef.current?.getValues()
							getPageOrderItem({ page: 1, size: 10, ...param })
						}
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	))
	const FormTable = useMemoizedFn(() => (
		<div style={{ width: '100%' }}>
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="id"
				style={{ width: '100%' }}
				rowSelection={rowSelection}
				className={modules.Table}
				scroll={{ y: (scrollSize?.height ?? 0) - 471 }}
				pagination={{
					disabled: tableData.loading,
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: tableData.size,
					current: tableData.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					// onShowSizeChange: sizeChangeHandle,
					onChange: (page, size) => {
						if (size !== customePageSize) {
							setCustomePageSize && setCustomePageSize(size)
						}
						getPageByCondition({
							...tableData.param,
							page: page,
							size: size,
						})
					}
				}}
			></Table>
		</div>
	))
	const commodityFormTable = useMemoizedFn(() => (
		<div style={{ width: '100%' }}>
			<Table
				columns={commodityColumns}
				dataSource={commodityTableData.data}
				loading={commodityTableData.loading}
				rowKey="key"
				rowSelection={commodityRowSelection}
				className={modules.Table}
				scroll={{ y: (scrollSize?.height ?? 0) - 375 }}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: commodityTableData.size,
					current: commodityTableData.page,
					total: commodityTableData.total,
					showTotal: () => `共 ${commodityTableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: (page, size) => {
						if (size !== customePageSize) {
							setCustomePageSize && setCustomePageSize(size)
						}
						getPageOrderItem({
							...commodityTableData.param,
							page: page,
							size: size,
						})
					}
				}}
			></Table>
		</div>
	))
	const orderForm: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			title_one: {
				type: 'string',
				cellSpan: 3,
				widget: 'getTitleBarOne'
			},
			productLineValue: {
				type: 'string',
				title: '产品线',
				widget: 'select',
				placeholder: '请选择产品线',
				props: {
					disabled: state?.type === 'edit',
					options: productTypeList
				}
			},
			title_two: {
				type: 'string',
				cellSpan: 3,
				hidden: '{{!formData.productLineValue}}',
				widget: 'getTitleBarTwo'
			},
			orderCode: {
				type: 'string',
				title: '订单号',
				hidden: '{{!formData.productLineValue}}',
				widget: 'input',
				placeholder: '请输入订单号',
				props: {
					maxLength: 100
				}
			},
			orderType: {
				type: 'string',
				title: '订单类型',
				hidden: '{{!formData.productLineValue}}',
				widget: 'select',
				placeholder: '请选择订单类型',
				props: {
					maxLength: 100,
					mode: 'multiple',
					options: dict.map?.order_type
				}
			},
			Footer: {
				type: 'string',
				hidden: '{{!formData.productLineValue}}',
				widget: 'FormFooter'
			},
			FormTable: {
				type: 'string',
				cellSpan: 3,
				hidden: '{{!formData.productLineValue}}',
				widget: 'FormTable'
			}
		}
	}
	const commodityForm: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			title_one: {
				type: 'string',
				cellSpan: 3,
				widget: 'getTitleBar'
			},
			commodityType: {
				type: 'string',
				title: '商品型号',
				widget: 'input',
				placeholder: '请输入商品型号',
				props: {
					maxLength: 100
				}
			},
			commodityCode: {
				type: 'string',
				title: '商品编码',
				widget: 'input',
				placeholder: '请输入商品编码',
				props: {
					maxLength: 100
				}
			},
			Footer: {
				type: 'string',
				widget: 'FormFooter'
			},
			FormTable: {
				type: 'string',
				cellSpan: 3,
				widget: 'commodityFormTable'
			}
		}
	}
	const steps = [
		{
			title: '选择订单',
			content: (
				<>
					<FormRender
						// className={modules.content}
						style={{ width: '100%' }}
						ref={orderRef}
						colon={false}
						schema={orderForm}
						watch={{
							productLineValue: val => {
								orderRef.current?.setValues({
									orderCode: undefined,
									orderType: undefined
								})
								setProductLineValue(val)
								setSelectedRowKey([])
								getPageByCondition({ page: 1, size: customePageSize ?? 10, productLineList: val })
							}
						}}
						widgets={{ getTitleBarOne, getTitleBarTwo, FormFooter, FormTable }}
					/>
				</>
			)
		},
		{
			title: '选择商品',
			content: (
				<>
					<FormRender
						style={{ width: '100%' }}
						ref={commodityRef}
						colon={false}
						schema={commodityForm}
						widgets={{ getTitleBar, FormFooter, commodityFormTable }}
					/>
				</>
			)
		}
	]
	// 价格清单商品限制1000
	const getCurtailList = useMemoizedFn((curtailList: any) => {
		return new Promise<void>((resolve) => {
			if (curtailList.length > 1000) {
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
					type: 'curtail',
					width: 720,
					failData: {
						type: '操作',
						title: '添加商品',
						msg: '价格清单商品已满，以下商品无法进行添加，',
						table: curtailList.splice(1000)
					}
				})
				setRowSelect(curtailList.splice(0, 1000))
			} else {
				setModalData({ visible: false, operateType: '' })
				setRowSelect(curtailList)
			}
			resolve()
		})
	})
	const [loading, setLoading] = useState(false)
	const questOnChange = useMemoizedFn(() => {
		const list: { commodityId: number, productionCodeId: number }[] = []
		const records: any = []
		const lists: any = {}
		Object.entries(allList)?.map((i: any) => {
			if (commoditySelectedRowKey.includes(i[0])) {
				list.push({
					commodityId: i[1].commodityId,
					productionCodeId: i[1].productionCodeId,
				})
			}
		})
		// 获取基准价
		listEffectiveStandardPrice({
			...(state?.type === 'edit' ? { currentOutletsId: summary.applicantId } : {}),
			channelOutletsId: state?.type == 'edit' ? summary.receiverChannelOutletsId : supplier,
			commodityIdAndProductionCodeIdQueries: list
		})
			.then(res => {
				const obj: { [key: number]: number } = {}
				res.data?.map((i: { commodityId: number; price: number, productionCodeId: number }) => {
					obj[i.productionCodeId ? i.productionCodeId : i.commodityId] = i.price
				})

				Object.entries(allList).map(i => {
					if (commoditySelectedRowKey.includes(i[0] ? i[0] : 0)) {
						const standardPriceKey = i[1].productionCodeId ? i[1].productionCodeId : i[1].commodityId
						const record = {
							...i[1],
							standardPrice: obj[standardPriceKey] ?? undefined,
							applicationUnitPrice: obj[standardPriceKey]
								? lodashToFixed(obj[standardPriceKey])
								: undefined,
							applicationQuantity: Number(i[1].commodityTotalQty),
							commoditySource: 2,
							orderLineId: i[1]?.id ?? 0,
							attribute: i[1].attribute ? i[1].attribute : i[1].commodityAttribute,
							priceType: 'add',
							id: null,
						}
						lists[i[1].key] = record
						records.push(record)
					}
				})
				setRecordRows({ records: records, lists: lists })
			})
			.finally(() => {
				if (!rowSelect.length || (rowSelect.length && productLineValue == productType)) {
					setProductType(productLineValue)
					setQuerySelect({ showQuery: false, rowList: [], reset: true })
					form?.setFieldsValue(lists)
					getCurtailList(deepCopy(rowSelect).concat(records)).finally(() => setOrderCommodityModal({ visible: false, id: 0 }))
				} else {
					setModalData({ visible: true, operateType: ModalTypeEnum.SELECT })
				}
				setLoading(false)
			})
		return new Promise(reslove => {
			reslove('')
		})
	})
	const { runAsync } = useRequest(questOnChange, {
		debounceWait: 300,
		manual: true
	});
	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<span>已选择{current ? commoditySelectedRowKey.length : selectedRowKey.length}项</span>
			{current === 0 ? (
				<Space>
					<Button type="primary" ghost onClick={() => setOrderCommodityModal({ visible: false, id: 0 })}>
						取消
					</Button>
					<Button
						type="primary"
						disabled={selectedRowKey.length ? false : true}
						onClick={() => {
							if (tableData.size !== commodityTableData.size) {
								setCommodityTableData({ size: tableData.size })
							}
							if (selectedRowKey.length) {
								const param = commodityRef.current?.getValues()
								getPageOrderItem({ page: 1, size: customePageSize ?? 10, ...param })
								setCurrent(1)
							} else {
								message.error('请选择订单')
							}
						}}
					>
						下一步
					</Button>
				</Space>
			) : (
				<Space>
					<Button type="primary" ghost onClick={() => setOrderCommodityModal({ visible: false, id: 0 })}>
						取消
					</Button>
					<Button type="primary" onClick={() => {
						if (tableData.size !== commodityTableData.size) {
							setTableData({ size: commodityTableData.size })
						}
						setCurrent(0)
					}
					}>
						上一步
					</Button>
					<Button
						type="primary"
						loading={loading}
						disabled={commoditySelectedRowKey.length ? false : true}
						onClick={() => {
							setLoading(true)
							runAsync()
						}}
					>
						确定
					</Button>
				</Space>
			)}
		</div>
	)
	const AddProduct = useMemoizedFn(async() => {
		setModalData({ loading: true })
		await form?.setFieldsValue(recordRows.lists)
		setRowSelect(recordRows.records)
		setQuerySelect({ showQuery: false, rowList: [], reset: true })
		setProductType(productLineValue)
		setOrderCommodityModal({ visible: false, id: 0 })
		setModalData({ visible: false, operateType: '', loading: false })
	})
	// 查询订单
	const getPageByCondition = useMemoizedFn((params: any) => {
		setTableData({ loading: true })
		const getParams = {
			supplier: state?.type !== 'edit' ? supplier : summary.receiverCompanyId, // 顶级组织ID / 受理方ID
			channelOutletsId: state?.type !== 'edit' ? user.outletsId : summary.applicantId, // 账号渠道 / 申请方ID
			productLineList: params.productLineList ? [params.productLineList] : null,
			projectId: orderCommodityModal.id ? orderCommodityModal.id : null,
			page: params.page,
			size: params.size,
			codeLike: params.codeLike ?? null,
			orderTypeList: params.orderType?.length > 0 ? params.orderType : [1, 2, 3]
		}
		// 驳回编辑-项目价-没有关联预估单
		if ((state?.type !== 'edit' && 2 === sceneType) || (summary?.sceneType === 2 && summary?.naturePriceApplicationId == 0)) {
			pageOrderInfoPriceApplication(getParams).then(res => {
				setTableData({
					data: res.data.records,
					page: res.data.current,
					size: res.data.size,
					total: res.data.total,
					param: params
				})
			}).finally(() => {
				setTableData({ loading: false })
			})
		} else {
			pageByCondition(getParams)
				.then(res => {
					setTableData({
						data: res.data.records,
						page: res.data.current,
						size: res.data.size,
						total: res.data.total,
						param: params
					})
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		}
	})
	// 查询订单商品
	const getPageOrderItem = useMemoizedFn((params: any) => {
		setCommodityTableData({ loading: true })
		const getParams = {
			channelOutletsId: state?.type !== 'edit' ? user.outletsId : summary.applicantId,
			supplier: state?.type !== 'edit' ? supplier : summary.receiverCompanyId,
			orderInfoIdList: selectedRowKey,
			orderTypeList: [1, 2, 3],
			projectId: orderCommodityModal.id ? orderCommodityModal.id : null,
			page: params.page,
			size: params.size,
			commodityModelAllLike: params.commodityType ?? null,
			commodityCodeAllLike: params.commodityCode ?? null
		}
		const fn = async (data: any) => {
			const list: any = {}
			const datalist = data.records?.map((i: any) => {
				const propertyList = i.commoditySpecifications ? JSON.parse(i.commoditySpecifications)?.map((e: Record<string, string>) => { return { propertyName: e.name, propertyValue: e.value } }) : []
				const record = {
					...i,
					key: `${i.productionCodeId ? i.productionCodeId : i.commodityId}-${i.orderInfoCode}-${i.id}`,
					propertyList: propertyList,
					attribute: i.attribute ? i.attribute : i.commodityAttribute
				}
				list[`${i.productionCodeId ? i.productionCodeId : i.commodityId}-${i.orderInfoCode}-${i.id}`] = record
				return record
			})
			setCommodityTableData({
				data: datalist,
				page: data.current,
				size: data.size,
				total: data.total,
				param: params
			})
			setAllList({
				...allList,
				...list
			})
		}
		// 驳回编辑-项目价-没有关联预估单
		if ((state?.type !== 'edit' && 2 === sceneType) || (summary?.sceneType === 2 && summary?.naturePriceApplicationId == 0)) {
			pageOderLineInfoPriceApplication(getParams)
				.then(({ data }) => {
					fn(data)
				})
				.finally(() => {
					setCommodityTableData({ loading: false })
				})
		} else {
			pageOrderItem(getParams)
				.then(({ data }) => {
					fn(data)
				})
				.finally(() => {
					setCommodityTableData({ loading: false })
				})
		}
	})
	const init = useMemoizedFn(() => {
		if (orderCommodityModal.visible) {
			setProductLineValue(productType)
			orderRef.current?.setValues({
				productLineValue: productType ? productType.toString() : undefined,
				orderCode: undefined,
				orderType: undefined
			})
			const getFormElement = () => {
				if (orderRef.current) {
					orderRef.current?.setValues({
						productLineValue: productType ? productType.toString() : undefined,
						orderCode: undefined,
						orderType: undefined
					})
				} else {
					setTimeout(() => {
						getFormElement()
					}, 50)
				}
			}
			state?.type !== 'edit' && getFormElement()
			const getOrderProductLine = async () => {
				const params: Record<string, string | number[] | number> = {
					supplier: state?.type !== 'edit' ? supplier : summary.receiverCompanyId, // 顶级组织ID / 受理方ID 
					channelOutletsId: state?.type !== 'edit' ? user.outletsId : summary.applicantId, // 账号渠道 / 申请方ID
					// orderTypeList: [1, 2, 3]
				}
				// orderCommodityModal.id ? params.projectId = orderCommodityModal.id : null
				await listOrderProductLine(params).then(ress => {
					const list = dict.map?.commodity_product_line_value.filter((i: { value: string }) =>
						ress.data.includes(Number(i.value))
					)
					setProductTypeList(list)
				})
			}
			// 产品线
			getOrderProductLine()
			// 查询订单
			if (productType || summary.productLineValue) {
				getPageByCondition({
					page: 1,
					size: customePageSize ?? 10,
					productLineList: productType ? productType : summary.productLineValue
				})
			}
		} else {
			setTableData({ page: 1, size: 10 })
			setCommoditySelectedRowKey([])
			setSelectedRowKey([])
			setCurrent(0)
			orderRef.current?.resetFields()
			// commodityRef.current?.resetFields()
			commodityRef.current?.setValues({
				commodityType: undefined,
				commodityCode: undefined
			})
			// ({
			//     orderCode: undefined,
			//     orderType: undefined,
			// })
		}
	})

	useEffect(init, [orderCommodityModal.visible])

	return (
		<>
			<Modal
				title="选择订单商品"
				open={orderCommodityModal.visible}
				width={'calc(100vw - 240px)'}
				style={{ top: 60 }}
				onCancel={() => setOrderCommodityModal({ visible: false, id: 0 })}
				footer={<Footer />}
			>
				<div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
					<Steps
						style={{ marginTop: '10px', width: '1000px' }}
						items={steps}
						current={current}
						labelPlacement="vertical"
					></Steps>
				</div>
				<div style={{ width: '100%' }}>
					<div>{steps[current].content}</div>
				</div>
			</Modal>
			<OperateModal
				{...modalData}
				AddProduct={AddProduct}
				onClose={() => setModalData({ visible: false, operateType: '', num: undefined })}
			/>
		</>
	)
}
