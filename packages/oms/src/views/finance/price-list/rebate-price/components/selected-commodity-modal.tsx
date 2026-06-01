import useLocation from '@/hooks/use-location'
import HeaderForm from '@/components/header-form'
import { Button, Modal, Space, Table, message } from '@shared/deps/antd'
import { useContext, useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { Schema, FormInstance } from '@/components/form-render'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import OperateModal from './operate-modal'
import { getCommodityList, getProductLineAuthorizationCategoryTree } from '@/api/finance/price-list'
import store from '@/store'
import { ModalTypeEnum } from '../../modal-type.enum'

import { getCurrentOrgProductLine } from '@/api/system/monthly-plan'
import { CommodityItem, ISspecificationItem } from '../../interface'
import { ColumnsType } from '@shared/deps/antd'
import { showStringByLength } from '@/utils/common'
import OverLine from '@/components/overLine'
import modules from './styles.module.scss'
import { MainContext } from '@/components/layouts'

type props = {
	setCateOptions: Function
	setCommodityVisible: Function
	commodityVisible: boolean
	productType: number
	setProductType: Function
	commodityTable: { data: CommodityItem[]; total: number }
	setCommodityTable: Function
	commoditySelectTable: any
	setCommoditySelectTable: Function
	setCommodityRowKey: Function
	dict: any
	form: any
	selectedIds: { ids: number[]; idsChild: number[] }
}
export default (props: props) => {
	const {
		dict,
		form,
		setCommodityVisible,
		commodityVisible,
		productType,
		setProductType,
		commodityTable,
		setCommodityTable,
		commoditySelectTable,
		setCommoditySelectTable,
		setCateOptions,
		setCommodityRowKey,
		selectedIds
	} = props
	const formRef = useRef<FormInstance>(null)
	const { user } = store.getState().counter
	const { state } = useLocation()
	const { scrollSize } = useContext(MainContext)
	const [productTypeList, setProductTypeList] = useState([])
	const [tableData, setTableData] = useSetState<{
		data: CommodityItem[]
		loading: boolean
		total: number
		page: number
		size: number
	}>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: 10
	})
	const [selectedRowKeyChild, setSelectedRowKeyChild] = useState<React.Key[]>([])
	// const onClose = () => setCommodityVisible(false)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<any[]>([])
	const [allList, setAllList] = useState<CommodityItem[]>([])
	const [rowSelectId, setRowSelectId] = useState<React.Key[]>([])
	const [selectCateOptions, setSelectCateOptions] = useState([])
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRowKey(selectedRowKeys)
			setSelectedRows(selectedRows)
		},
		onSelect: (record: CommodityItem, selected: Boolean, selectedRows: CommodityItem[]) => {
			if (selected) {
				const idsChild = (record.specificationList || [])
					.map(i => i.productionCodeId)
					.filter(j => !selectedIds.idsChild.includes(j))
				setSelectedRowKeyChild([...selectedRowKeyChild, ...idsChild]) //  父列表勾选时，全选子列表
			} else {
				const idsChild = (record.specificationList || []).map(i => i.productionCodeId)
				setSelectedRowKeyChild(selectedRowKeyChild.filter(i => !idsChild.includes(i as number)))
			}
		},
		onSelectAll: (selected: Boolean, selectedRows: CommodityItem[], changeRows: CommodityItem[]) => {
			let keys = selectedRowKey
			let keysChild = selectedRowKeyChild
			let ids: number[] = []
			let idsChild: number[] = []
			changeRows.map(v => {
				ids.push(v.id),
					(v?.specificationList || []).map(i => {
						idsChild.push(i.productionCodeId)
					})
			})
			if (selected) {
				keys.push(...ids)
				keysChild.push(...idsChild.filter(i => !selectedIds.idsChild.includes(i))) //  父列表全选时，全选父列表+子列表
			} else {
				ids.map(v => {
					let i = keys.findIndex((val: React.Key) => val === v)
					if (i > -1) {
						keys.splice(i, 1)
					}
				})
				idsChild.map(i => {
					let i3 = keysChild.findIndex((val: React.Key) => val === i)
					if (i3 > -1) {
						keysChild.splice(i3, 1)
					}
				})
			}
			setSelectedRowKey([...new Set(keys)])
			setSelectedRowKeyChild([...new Set(keysChild)])
		},
		getCheckboxProps: (record: CommodityItem) => {
			const productionCodeIdArr = record?.specificationList?.map(i => i.productionCodeId) || []
			const disabled =
				selectedIds &&
				(record.applicationDimension === 1
					? productionCodeIdArr.every((i: number) => selectedIds?.idsChild?.includes(i)) //  指定生产用编码时，按生产用编码维度禁选
					: selectedIds?.ids?.includes(record.id)) //  没有指定生产用编码时，用商品编码维度禁选
			return {
				disabled: disabled
			}
		}
	}
	const [modalData, setModalData] = useSetState<{
		visible: boolean
		operateType: string
		num?: number
		id: number
		failData?: any
		delOperate?: Function
	}>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '', table: undefined }
	})

	const pageChangeHandler = (page: number, pageSize: number) => {
		getPageCommoditiesForUniversal(formRef.current?.getValues(), page, pageSize)
	}
	const columns = [
		Table.SELECTION_COLUMN,
		Table.EXPAND_COLUMN,
		{
			title: '序号',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '商品类目',
			dataIndex: 'category'
		},

		{
			title: '品牌',
			dataIndex: 'brand'
		},
		{ title: '商品型号', dataIndex: 'model' },
		{ title: '商品编码', dataIndex: 'code' },
		{ title: '单位', dataIndex: 'unit' }
	]

	const closeModal = () => {
		setCommodityVisible(false)
		setSelectedRowKey([])
		setSelectedRowKeyChild([])
		setExpandedRowKeys([])
		formRef.current?.resetFields()
	}

	const getProcessData = () => {
		let processData: CommodityItem[] = []
		Object.entries(allList).map(val => {
			if (selectedRowKey.includes(val[0] ? Number(val[0]) : 0)) {
				const ids = (val[1]?.specificationList || [])
					.map(j => j.productionCodeId)
					.filter(k => selectedRowKeyChild.includes(k))
				if (ids?.length > 0) {
					const productData: CommodityItem[] = ids.map(l => {
						return {
							...val[1],
							productionCodeId: l,
							productionCode: val[1].specificationList.find(m => m.productionCodeId === l)
								?.productionCode,
							standardPrice:
								val[1].applicationDimension === 2
									? val[1].standardPrice
									: val[1].specificationList.find(m => m.productionCodeId === l)
										?.standardPrice,
							key: `${val[1].specificationList.find(m => m.productionCodeId === l)
								?.commodityId
								}+${l}` //  因为生产用编码可能没有，所以商品id+生产用id作唯一值
						}
					})
					processData = processData.concat(productData)
				} else {
					const obj = { ...val[1], key: val[1].id.toString() }
					processData = processData.concat([obj])
				}
			}
		})
		return processData
	}

	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<span style={{ color: '#666666' }}>
				已选择<span style={{ color: '#503FA6', padding: '0px 2px' }}>{selectedRowKey.length}</span>项
			</span>
			<Space size={16}>
				<Button type="primary" ghost onClick={closeModal}>
					取消
				</Button>
				<Button
					type="primary"
					disabled={selectedRowKey.length ? false : true}
					onClick={() => {
						const processData = getProcessData()
						if (
							!commodityTable.data.length ||
							(commodityTable.data.length &&
								formRef.current?.getValueByPath('productLineValue') == productType)
						) {
							const lineValue = Number(formRef.current?.getValueByPath('productLineValue'))
							setProductType(lineValue)
							setCommodityTable({
								data: commodityTable.data.concat(processData),
								total: commodityTable.data.concat(processData)?.length
							})
							// setCommodityVisible(false)
							setCateOptions(selectCateOptions)
							closeModal()
						} else {
							setModalData({
								visible: true,
								operateType: ModalTypeEnum.COVER_PRODUCTS
							})
						}
					}}
				>
					确定
				</Button>
			</Space>
		</div>
	)
	const getTitleBarOne = () => (
		<TitleBar style={{ margin: '0' }} label={<span style={{ fontWeight: 'bold' }}>选择产品线</span>} />
	)
	const getTitleBarTwo = () => (
		<TitleBar style={{ margin: '0', marginTop: 48 }} label={<span style={{ fontWeight: 'bold' }}>选择商品</span>} />
	)
	const FormFooter = () => (
		<div style={{ width: '100%' }}>
			<Space
				style={{
					display: 'flex',
					justifyContent: 'end',
					alignItems: 'center'
				}}
				size={16}
			>
				<Button
					type="primary"
					ghost
					onClick={() => {
						formRef.current?.setValues({
							categoryIdList: undefined,
							model: undefined,
							code: undefined,
							brand: undefined
						})
						setSelectedRowKey([])
						setSelectedRowKeyChild([])
						getPageCommoditiesForUniversal(formRef.current?.getValues(), 1, 10)
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						setSelectedRowKey([])
						setSelectedRowKeyChild([])
						formRef.current?.validateFields().then(e => {
							getPageCommoditiesForUniversal(e, 1, 10)
						})
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	)

	const rowSelectionChild = {
		selectedRowKeys: selectedRowKeyChild,
		hideSelectAll: true,
		getCheckboxProps: (record: ISspecificationItem) => ({
			disabled: selectedIds && selectedIds.idsChild.includes(record.productionCodeId)
		}),
		onChange: (selectedRowKeys: React.Key[], selectedRows: ISspecificationItem[]) => {
			setSelectedRowKeyChild(selectedRowKeys)
		},
		onSelect: (record: ISspecificationItem, selected: Boolean, selectedRows: ISspecificationItem[]) => {
			const ids = selectedRows.filter(j => typeof j !== 'undefined').map(i => i?.productionCodeId)
			if (ids.length) {
				setSelectedRowKey(Array.from(new Set([...selectedRowKey, ...[record.commodityId]]))) //  子列表选择后勾选父列表
			} else {
				setSelectedRowKey(Array.from(new Set([...selectedRowKey.filter(i => i !== record.commodityId)]))) //  子列表全部勾选取消后，取消勾选父列表
			}
			//  勾选
			setSelectedRowKeyChild(
				Array.from(
					new Set(
						selected
							? [...selectedRowKeyChild, ...[record.productionCodeId]]
							: [...selectedRowKeyChild.filter(i => i !== record.productionCodeId)]
					)
				)
			)
		},
	}

	const expandedRowRender = (props: CommodityItem) => {
		const codeColumns: ColumnsType<ISspecificationItem> = [
			{
				title: '生产用编码',
				dataIndex: 'productionCode',
				width: '15%'
			},
			{
				title: '属性规格',
				dataIndex: 'commodityPropertyPairList',
				render: (text: { name: string; value: string }[], record: ISspecificationItem) => {
					const specifications = text.map(({ name, value }) => {
						return `${name}：${value}`
					})
					return (
						<div style={{ display: 'flex' }}>
							<span style={{ marginRight: 16 }}>{showStringByLength(record.displayName, 12)}</span>
							<OverLine overLine={1}>{specifications.join(',')}</OverLine>
						</div>
					)
				}
			}
		]

		return (
			<div style={{ borderTop: '1px solid #f0f0f0' }}>
				<Table
					columns={codeColumns}
					dataSource={props?.specificationList}
					rowKey="productionCodeId"
					rowSelection={{
						type: 'checkbox',
						...rowSelectionChild
					}}
					pagination={false}
				></Table>
			</div>
		)
	}
	const FormTable = () => (
		<div style={{ width: '100%' }}>
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="id"
				rowSelection={rowSelection}
				expandable={{
					expandedRowRender,
					expandedRowKeys,
					onExpandedRowsChange: (expandedRows: any) => {
						setExpandedRowKeys(expandedRows)
					},
					rowExpandable: record => record.applicationDimension === 1
				}}
				scroll={{ y: (scrollSize?.height ?? 0) - 448 }}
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
					onChange: pageChangeHandler
				}}
			></Table>
		</div>
	)
	const formList: Schema = {
		type: 'object',
		column: 4,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			title_one: {
				type: 'string',
				cellSpan: 4,
				widget: 'getTitleBarOne'
			},
			productLineValue: {
				type: 'string',
				title: '产品线',
				widget: 'select',
				placeholder: '请选择产品线',
				props: {
					disabled: state?.id ? true : false,
					options: productTypeList
				}
			},
			title_two: {
				type: 'string',
				cellSpan: 4,
				hidden: '{{!formData.productLineValue}}',
				widget: 'getTitleBarTwo'
			},
			categoryIdList: {
				title: '商品类目',
				type: 'array',
				widget: 'cascader',
				cellSpan: 1,
				hidden: '{{!formData.productLineValue}}',
				placeholder: '请选择商品类目',
				props: {
					multiple: true,
					fieldNames: {
						label: 'name',
						value: 'id',
						children: 'children'
					},
					showSearch: true,
					options: selectCateOptions,
					style: { width: '100%' },
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 'responsive',
					displayRender: (label: string[]) => label.join('/'),

				}
			},
			model: {
				title: '商品型号',
				type: 'string',
				placeholder: '请输入型号',
				hidden: '{{!formData.productLineValue}}',
				props: {
					maxLength: 100
				}
			},
			code: {
				title: '商品编码',
				type: 'string',
				placeholder: '请输入商品编码',
				hidden: '{{!formData.productLineValue}}',
				props: {
					maxLength: 100
				}
			},
			brand: {
				title: '品牌',
				type: 'string',
				placeholder: '请输入品牌',
				hidden: '{{!formData.productLineValue}}',
				props: {
					maxLength: 20
				}
			},
			Footer: {
				cellSpan: 4,
				type: 'string',
				hidden: '{{!formData.productLineValue}}',
				widget: 'FormFooter'
			},
			FormTable: {
				type: 'string',
				cellSpan: 4,
				hidden: '{{!formData.productLineValue}}',
				widget: 'FormTable'
			}
		}
	}
	const watch = {
		productLineValue: (value: number) => {
			setSelectedRowKey([])
			getPageCommoditiesForUniversal(formRef.current?.getValues(), 1, 10)
			if (value) {
				getProductLineAuthorizationCategoryTree(value).then(res => {
					setSelectCateOptions(res.data)
				})
			}
		}
	}
	const getPageCommoditiesForUniversal = (val: any, page: number, size: number) => {
		const params = {
			...val,
			categoryIdList: val?.categoryIdList?.map((item: number[]) => {
				return item[item.length - 1]
			}),
			page: page,
			size: size,
			// type: -1,
			productLineValue: val.productLineValue,

			usageScenario: 4,
			businessClassification: 1,
		}
		setTableData({ loading: true })
		getCommodityList(params)
			.then(async (res: any) => {
				// tableData
				const list: any = {}
				res.data.records?.map((i: any) => {
					list[i.id] = i
				})
				setAllList({
					...allList,
					...list
				})
				setTableData({
					loading: false,
					data: res.data.records,
					total: res.data.total,
					page: page,
					size: size
				})
			})
			.finally(() => setTableData({ loading: false }))
	}
	const onConfirm = () => {
		const processData = getProcessData()
		setCommoditySelectTable({ data: processData })
		setCommodityTable({ data: processData, total: processData.length })
		setModalData({ visible: false, operateType: '' })
		setProductType(Number(formRef.current?.getValueByPath('productLineValue')))
		setCommodityRowKey([])
		setCommodityVisible(false)
		setCateOptions(selectCateOptions)
		form.resetFields()
	}
	useEffect(() => {
		if (!commodityVisible) {
			rowSelection.onChange([], [])
		} else {
			productType && formRef.current?.setValues({ productLineValue: productType.toString() })
			if (user.currentOrgId == user.rootOrgId) {
				// 当前用户所属组织为顶级组织
				setProductTypeList(dict.map.commodity_product_line_value ?? [])
			} else {
				getCurrentOrgProductLine({ orgId: user.currentOrgId ?? 0 }).then(res => {
					let list: any = []
					if (res.data.productLineValueList) {
						if (res.data.productLineValueList.length == 1 && !productType) {
							const lineValue = Number(res.data.productLineValueList[0])
							if (lineValue) {
								setProductType(lineValue)
							}
							getProductLineAuthorizationCategoryTree(res.data.productLineValueList[0]).then(res => {
								setSelectCateOptions(res.data)
							})
						}
						list = dict.map?.commodity_product_line_value.filter((i: { value: string }) =>
							res.data.productLineValueList.includes(Number(i.value))
						)
					} else {
						list = dict.map?.commodity_product_line_value.filter((i: { value: string }) =>
							res.data.parentsProductLineValueList.includes(Number(i.value))
						)
					}
					setProductTypeList(list)
					formRef.current?.setValues({
						productLineValue: productType
							? productType.toString()
							: list?.length == 1
								? list[0]?.value?.toString()
								: undefined
					})
					if (list.length == 1) {
						const lineValue = Number(list[0]?.value)
						if (lineValue && !productType) {
							setProductType(lineValue)
						}
						getPageCommoditiesForUniversal({ productLineValue: list[0]?.value.toString() }, 1, 10)
					}
				})
			}
			if (productType) {
				getProductLineAuthorizationCategoryTree(productType).then(res => {
					setSelectCateOptions(res.data)
				})
			}
			setRowSelectId(
				commodityTable?.data?.map((i: { id: number }) => {
					return i.id
				})
			)
			productType && getPageCommoditiesForUniversal({ productLineValue: productType }, 1, 10)
		}
	}, [commodityVisible])
	return (
		<>
			<Modal
				style={{ top: 20 }}
				title={<span style={{ fontWeight: 600 }}>选择商品</span>}
				open={commodityVisible}
				width={1200}
				onCancel={closeModal}
				footer={<Footer />}
			>
				<div className={modules['selected-commodity-modal']}>
					<FormRender
						style={{ width: '100%' }}
						ref={formRef}
						colon={false}
						schema={formList}
						watch={watch}
						widgets={{ getTitleBarOne, getTitleBarTwo, FormFooter, FormTable }}
					/>
				</div>
			</Modal>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				onConfirm={onConfirm}
			/>
		</>
	)
}
