import React, { useState, useEffect, useRef, useContext } from '@shared/deps/react'
import { Modal, Button, Table, Space, Popover, message } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import OperateModal from '../../components/operate-modal'
import { IConfirmModalData, ISspecificationItem } from '../../interface'
import { getCommodityList, getProductLineAuthorizationCategoryTree } from '@/api/finance/price-list'
import store from '@/store'
import { FilterByName, getDictInfo, showStringByLength } from '@/utils/common'
import { getCurrentOrgProductLine } from '@/api/system/monthly-plan'
import { ModalTypeEnum } from '../../modal-type.enum'
import TitleBar from '@/components/title-bar'
import { ColumnsType } from '@shared/deps/antd'
import OverLine from '@/components/overLine'
import { dict, PRICE_TYPE_ENUM } from '../../config'
import { IBasicCommodityItem } from '../interface'
import { MainContext } from '@/components/layouts'
import priceModules from '../../style.module.scss'

interface Props {
	visible: boolean
	onClose: Function
	onConfirm: Function
	selectedIds: { ids: number[]; idsChild: number[] }
	selectedProductLine: number
	businessClassification: number
	productLineDisabled: boolean //  是否禁选产品线
	type: number
}

type state = {
	brand?: string
	categoryIdList?: number[][]
	code?: string
	model?: string
	size: number
	page: number
}

const defaultPage = { size: 10, page: 1 }

const ChooseCommodity = (props: Props) => {
	const {
		visible,
		onClose,
		onConfirm,
		selectedIds,
		selectedProductLine,
		businessClassification,
		productLineDisabled,
		type
	} = props
	const { scrollSize } = useContext(MainContext)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedRowKeyChild, setSelectedRowKeyChild] = useState<React.Key[]>([])
	const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
	const { user } = store.getState().counter
	const [selectedData, setSelectedData] = useState<IBasicCommodityItem[]>([])
	const [tableState, setTableState] = useState<state>({ ...defaultPage })
	const formRef = useRef<any>(null)
	const productRef = useRef<FormInstance>(null)
	const [tableData, setTableData] = useSetState<{ data: IBasicCommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [cateOptions, setCateOptions] = useState([]) //  类目数据
	const [productOptions, setProductOptions] = useState<{ label: string; value: number }[]>([]) //  产品线数据
	const columns = [
		Table.SELECTION_COLUMN,
		Table.EXPAND_COLUMN,
		{
			title: '序号',
			width: 60,
			render: (text: string, record: IBasicCommodityItem, index: number) => <>{index + 1}</>
		},
		{
			title: '类目',
			dataIndex: 'category',
			width: 200,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="top">
					{text}
				</Popover>
			)
		},
		{ title: '品牌', dataIndex: 'brand', width: 100 },
		{
			title: '型号',
			dataIndex: 'model',
			width: 200,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="top">
					{text}
				</Popover>
			)
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 200,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="top">
					{text}
				</Popover>
			)
		},
		{ title: '单位', dataIndex: 'unit', width: 80 }
	]

	useEffect(() => {
		if (visible) {
			getProductLine()
			//  初始化产品线默认值和商品类目数据
			if (selectedProductLine) {
				productRef.current?.setValues({ productLineValue: selectedProductLine })
				getCateData(selectedProductLine)
				const formData = formRef.current?.current?.getValues()
				getListData({ ...formData, size: tableState?.size, page: tableState?.page }, selectedProductLine)
			}
		}
	}, [visible])

	const schemaProduct: Schema = {
		type: 'object',
		column: 1,
		displayType: 'row',
		properties: {
			title1: {
				title: '',
				type: 'html',
				widget: 'titleBar',
				props: {
					label: '选择产品线'
				}
			},
			productLineValue: {
				title: '产品线',
				type: 'number',
				widget: 'select',
				labelWidth: 100,
				span: 6,
				required: true,
				props: {
					options: productOptions,
					disabled: productLineDisabled
				}
			}
		}
	}

	//  新增页面选择商品搜索表单
	const schema: Schema = {
		categoryIdList: {
			title: '类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请输入类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				showSearch: true,
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		brand: {
			title: '品牌',
			type: 'string',
			max: 20,
			placeholder: '请输入品牌'
		},
		model: {
			title: '型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		}
	}

	//  获取商品类目数据
	const getCateData = useMemoizedFn(async (value: number) => {
		const res = await getProductLineAuthorizationCategoryTree(value)
		formRef.current?.current?.setSchemaByPath('categoryIdList', {
			props: {
				options: res.data
			}
		})
		setCateOptions(res.data)
	})

	//  获取产品线
	const getProductLine = useMemoizedFn(async () => {
		let options: { label: string; value: number }[] = []
		if (user.currentOrgId) {
			if (user.currentOrgId === user.rootOrgId) {
				options = dict.map.commodity_product_line_value.map((i: { value: string }) => {
					return { ...i, value: Number(i.value) }
				})
			} else {
				await getCurrentOrgProductLine({ orgId: user.currentOrgId }).then(({ data }) => {
					const { productLineValueList } = data
					const arr = productLineValueList || []
					options = dict.map.commodity_product_line_value
						.map((i: { value: string }) => {
							return { ...i, value: Number(i.value) }
						})
						.filter((i: { value: number }) => arr.includes(i.value))
				})
			}
		}
		setProductOptions(options)
		if (options.length === 1) {
			productRef.current?.setValues({
				productLineValue: options[0].value
			})
			getCateData(options[0].value)
			const formData = formRef.current?.current?.getValues()
			getListData({ ...formData, size: tableState?.size, page: tableState?.page })
		}
	})

	//  获取商品数据
	const getListData = useMemoizedFn((obj?: state, product?: number) => {
		const productLineValue = product ?? productRef.current?.getValues().productLineValue
		if (!productLineValue) return message.error('请选择产品线')
		const { categoryIdList } = obj ?? {}
		const ids = categoryIdList?.map((item: number[]) => {
			return item[item.length - 1]
		})
		const params = {
			productLineValue,
			...obj,
			usageScenario: type, //  价格类型
			categoryIdList: ids,
			businessClassification: type === 4 ? 1 : businessClassification === 2 ? 2 : 1
		}
		setTableData({ loading: true })
		getCommodityList(params)
			.then((res: any) => {
				setTableData({ data: res.data.records, total: res.data.total, loading: false })
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	})

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		getCheckboxProps: (record: IBasicCommodityItem) => {
			const productionCodeIdArr = record?.specificationList?.map(i => i.productionCodeId) || []
			const disabled =
				selectedIds &&
				(record.applicationDimension === 1
					? productionCodeIdArr.every((i: number) => selectedIds?.idsChild?.includes(i)) //  指定生产用编码时，按生产用编码维度禁选
					: selectedIds?.ids?.includes(record.id)) //  没有指定生产用编码时，用商品编码维度禁选
			return {
				disabled: disabled
			}
		},
		onSelect: (record: IBasicCommodityItem, selected: Boolean, selectedRows: IBasicCommodityItem[]) => {
			let keys = selectedRowKey
			let Items = selectedData
			if (selected) {
				keys.push(record.id)
				Items.push(record)
				const idsChild = (record.specificationList || [])
					.map(i => i.productionCodeId)
					.filter(j => !selectedIds?.idsChild?.includes(j))
				setSelectedRowKeyChild(Array.from(new Set([...selectedRowKeyChild, ...idsChild]))) //  父列表勾选时，全选子列表
			} else {
				let key = keys.findIndex(v => v == record.id)
				keys.splice(key, 1)
				Items.splice(key, 1)
				const idsChild = (record.specificationList || []).map(i => i.productionCodeId)
				setSelectedRowKeyChild(
					Array.from(new Set(selectedRowKeyChild.filter(i => !idsChild.includes(i as number))))
				)
			}
			Items = FilterByName(Items, 'id')
			setSelectedData(Items) //  需要分页后保存勾选，额外设置变量存储数据
			setSelectedRowKey([...new Set(keys)])
		},
		onSelectAll: (selected: Boolean, selectedRows: IBasicCommodityItem[], changeRows: IBasicCommodityItem[]) => {
			let keys = selectedRowKey
			let Items = selectedData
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
				Items.push(...changeRows)
				keys.push(...ids)
				keysChild.push(...idsChild.filter(i => !selectedIds.idsChild.includes(i))) //  父列表全选时，全选父列表+子列表
			} else {
				ids.map(v => {
					let i = keys.findIndex((val: React.Key) => val === v)
					let i2 = Items.findIndex((val: any) => val.id === v)
					if (i > -1) {
						keys.splice(i, 1)
					}
					if (i2 > -1) {
						Items.splice(i2, 1)
					}
				})
				idsChild.map(i => {
					let i3 = keysChild.findIndex((val: React.Key) => val === i)
					if (i3 > -1) {
						keysChild.splice(i3, 1)
					}
				})
			}

			Items = FilterByName(Items, 'id')
			setSelectedData(Items)
			setSelectedRowKey([...new Set(keys)])
			setSelectedRowKeyChild([...new Set(keysChild)])
		}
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
				<Button type="primary" ghost onClick={() => closeModal()}>
					取消
				</Button>
				<Button type="primary" onClick={onOk} disabled={selectedRowKey.length === 0}>
					确定
				</Button>
			</Space>
		</div>
	)

	const onOk = useMemoizedFn(() => {
		const productLine = productRef.current?.getValues().productLineValue
		//  产品线不同，覆盖商品
		if (selectedProductLine && productLine !== selectedProductLine) {
			setModalData({
				visible: true,
				operateType: ModalTypeEnum.COVER_PRODUCTS,
				onConfirm: () => {
					chooseData()
					setModalData({ visible: false })
				}
			})
		} else {
			chooseData()
		}
	})

	//  确定选择商品
	const chooseData = useMemoizedFn(() => {
		let processData: IBasicCommodityItem[] = []
		//  判断是否选择生产用编码进行维护商品，若选择则进行数据处理
		selectedData.forEach((i: IBasicCommodityItem) => {
			const ids = i?.specificationList?.map(j => j.productionCodeId).filter(k => selectedRowKeyChild.includes(k))
			if (ids?.length > 0) {
				const productData: IBasicCommodityItem[] = ids.map(l => {
					return {
						...i,
						productionCodeId: l,
						productionCode: i.specificationList.find(m => m.productionCodeId === l)?.productionCode,
						key: `${i.specificationList.find(m => m.productionCodeId === l)?.commodityId}+${l}` //  因为生产用编码可能没有，所以商品id+生产用id作唯一值
					}
				})
				processData = processData.concat(productData)
			} else {
				const obj = { ...i, key: i.id.toString() }
				processData = processData.concat([obj])
			}
		})
		const productLine = productRef.current?.getValues().productLineValue
		onConfirm(processData, productLine)
		closeModal()
	})

	//  关闭弹窗
	const closeModal = useMemoizedFn(() => {
		formRef.current?.current?.resetFields()
		productRef.current?.resetFields()
		setSelectedRowKey([])
		setSelectedRowKeyChild([])
		setExpandedRowKeys([])
		setSelectedData([])
		setTableState(defaultPage)
		setTableData({ data: [], total: 0 })
		onClose()
	})

	//  重置
	const reset = useMemoizedFn(() => {
		setSelectedRowKey([])
		setSelectedRowKeyChild([])
		formRef.current?.current?.resetFields()
		setTableState(defaultPage)
		getListData(defaultPage)
	})

	//  提交
	const submit = useMemoizedFn((e: state) => {
		setSelectedRowKey([])
		setSelectedRowKeyChild([])
		setTableState({ ...e, ...defaultPage })
		getListData({ ...e, ...defaultPage })
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		setTableState({ ...tableState, size, page })
		getListData({ ...tableState, size, page })
	})

	const watch = {
		productLineValue: (value: number) => {
			if (value) {
				setSelectedData([])
				setSelectedRowKey([])
				const formData = formRef.current?.current?.getValues()
				getListData({ ...formData, size: tableState?.size, page: tableState?.page }, value)
				getCateData(value)
			}
		}
	}

	const rowSelectionChild = {
		selectedRowKeys: selectedRowKeyChild,
		hideSelectAll: true,
		getCheckboxProps: (record: ISspecificationItem) => ({
			disabled: selectedIds && selectedIds?.idsChild?.includes(record.productionCodeId)
		}),
		onSelect: (record: ISspecificationItem, selected: Boolean, selectedRows: ISspecificationItem[]) => {
			const ids = selectedRows.filter(j => typeof j !== 'undefined').map(i => i?.productionCodeId)
			if (ids.length) {
				setSelectedData(
					FilterByName([...selectedData, ...tableData.data.filter(i => i.id === record.commodityId)], 'id')
				)
				setSelectedRowKey(Array.from(new Set([...selectedRowKey, ...[record.commodityId]]))) //  子列表选择后勾选父列表
			} else {
				setSelectedData(
					FilterByName(
						selectedData.filter(i => i.id !== record.commodityId),
						'id'
					)
				)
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
		}
	}

	const expandedRowRender = (props: IBasicCommodityItem) => {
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

	return (
		<>
			<Modal
				title={<span style={{ fontWeight: 600 }}>选择商品</span>}
				open={visible}
				width={1200}
				style={{ top: 20 }}
				onCancel={() => closeModal()}
				className={priceModules['price-list-config']}
				footer={<Footer />}
			>
				<FormRender schema={schemaProduct} ref={productRef} watch={watch} colon={false} />
				<TitleBar label="选择商品" style={{ marginTop: 48 }} />
				<HeaderForm
					ref={formRef}
					schema={schema}
					submit={(e: state) => submit(e)}
					reset={reset}
					colon={false}
					hasDivider={false}
				/>
				<Table
					columns={columns}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey="id"
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
					scroll={{ y: (scrollSize?.height ?? 0) - 450 }}
					expandable={{
						expandedRowRender,
						expandedRowKeys,
						onExpandedRowsChange: (expandedRows: any) => {
							setExpandedRowKeys(expandedRows)
						},
						rowExpandable: record => record.applicationDimension === 1
					}}
					pagination={{
						disabled: tableData.loading,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: tableState.size,
						current: tableState.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onChange: onPaginationChange
					}}
				></Table>
			</Modal>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
		</>
	)
}

export default ChooseCommodity
