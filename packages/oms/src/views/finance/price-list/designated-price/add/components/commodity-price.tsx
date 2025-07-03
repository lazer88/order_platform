import {
	Button,
	Col,
	Descriptions,
	Form,
	Input,
	Radio,
	RadioChangeEvent,
	Row,
	Select,
	Space,
	Table,
	Typography
} from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'
import { useEffect, useRef, useState } from '@shared/deps/react'
import ChooseCommodity from './choose-commodity'
import { useLocation } from 'react-router-dom'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Decimal } from "@shared/deps"
import { ModalTypeEnum } from '../../../modal-type.enum'
import { CommodityItem, IConfirmModalData } from '../../../interface'
import OperateModal from '../../../components/operate-modal'
import HeaderForm from '@/components/header-form'
import { getAuthorizationCategoryTree, getProductLineAuthorizationCategoryTree } from '@/api/finance/price-list'
import { dict, returnFloat } from '../../../config'
import lodash from '@shared/deps/lodash'

interface Props extends Omit<WidgetProps, 'value'> {
	value?: any
	saveDelIds: (ids: number[]) => void
	echoProductLine: string
}

interface state {
	categoryIdList?: number[][]
	model?: string
	code?: string
	size: number
	page: number
}

const CommodityPrice = (props: Props) => {
	const { value, saveDelIds, echoProductLine } = props
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [stateData, setStateData, resetStateData] = useResetState<state>({ size: 10, page: 1 })
	const [specifyType, setSpecifyType] = useState()
	const formRef = useRef<any>(null)
	const [chooseVisible, setChooseVisible] = useState(false)
	//  因为需要前端筛选，所以tableData是当前筛选后的数据，value是全部数据
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[] }>({
		data: []
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const { state } = useLocation()
	// const [productLine, setProductLine] = useState(0)

	//  已选商品列表搜索表单
	const headerSchema = {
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
				options: [],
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
			placeholder: '请输入商品编码'
		}
	}

	const getKey = (key: string) => {
		const tabIndex = props.value.findIndex((i: CommodityItem) => i.key === key)
		return tabIndex
	}

	const columns: ColumnsType<CommodityItem> = [
		{
			title: '操作',
			width: '10%',
			render: (text: string, record: CommodityItem, index: number) => (
				<Typography.Link style={{ color: 'red' }} onClick={() => delCommodity(record)}>
					删除
				</Typography.Link>
			)
		},
		{
			title: '商品类目',
			dataIndex: 'category'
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
			dataIndex: 'productionCode',
			render: (text: string) => <>{text ?? '--'}</>
		},
		{
			title: '基准价(元)',
			dataIndex: 'standardPrice'
		},
		{
			title: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<span style={{ color: 'red' }}>*</span>
					<span>{specifyType === '1' ? '指定点位' : '点位'}</span>
					<span>(基于基准价)</span>
				</div>
			),
			dataIndex: 'specifiedPoint',
			width: 250,
			render: (text: string, record: CommodityItem, index: number) => (
				<Form.Item
					name={[getKey(record.key), 'specifiedPoint']}
					rules={[
						{ required: true, message: '请输入点位' },
						{
							validator: async (rule, value) => {
								if (value && !/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)) {
									throw new Error('请输入两位小数')
								}
								if (value && (value >= 100 || value < 0)) {
									throw new Error('请输入0.00-99.99的数')
								}
							}
						}
					]}
				>
					<Input
						addonBefore={
							<Form.Item name={[getKey(record.key), 'sign']} initialValue={2} style={{ height: 30 }}>
								<Select
									style={{ width: 55 }}
									options={[
										{ label: '+', value: 1 },
										{ label: '-', value: 2 }
									]}
									onChange={value => {
										const tabData = JSON.parse(JSON.stringify(props.value))
										const key = getKey(record.key)
										tabData[key].sign = value
										if (
											record.specifiedPoint &&
											record.standardPrice &&
											!(record.specifiedPoint > 100 || record.specifiedPoint < 0) &&
											/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(
												record.specifiedPoint.toString()
											)
										) {
											const curNum = new Decimal(record.standardPrice)
											const newPrice = returnFloat(
												lodash.round(
													Number(
														value === 1
															? curNum.mul(new Decimal(1 + record.specifiedPoint / 100))
															: curNum.mul(new Decimal(1 - record.specifiedPoint / 100))
													),
													2
												)
											)
											tabData[key].specifiedUnitPrice = newPrice
										}
										props.addons.setValues({ [props.addons.dataPath]: tabData })
									}}
								></Select>
							</Form.Item>
						}
						addonAfter="%"
						onBlur={(e: any) => {
							if (e.target.value) {
								const val = e.target.value
								if (val && !/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(val)) return
								if (val && (Number(val) >= 100 || Number(val) < 0)) return
								const tabData = JSON.parse(JSON.stringify(props.value))
								const key = getKey(record.key)
								tabData[key].specifiedPoint = returnFloat(lodash.round(val, 2))
								if (record.standardPrice) {
									const curNum = new Decimal(record.standardPrice)
									const newPrice = returnFloat(
										lodash.round(
											Number(
												tabData[key].sign === 1
													? curNum.mul(new Decimal(1 + e.target.value / 100))
													: curNum.mul(new Decimal(1 - e.target.value / 100))
											),
											2
										)
									)
									tabData[key].specifiedUnitPrice = newPrice
								}
								props.addons.setValues({ [props.addons.dataPath]: tabData })
							}
						}}
					></Input>
				</Form.Item>
			)
		},
		{
			title: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<span style={{ color: 'red' }}>*</span>
					<span>{specifyType === '1' ? '单价(元)' : '指定单价(元)'}</span>
				</div>
			),
			dataIndex: 'specifiedUnitPrice',
			width: 200,
			render: (text: string, record: CommodityItem, index: number) => (
				<Form.Item
					name={[getKey(record.key), 'specifiedUnitPrice']}
					rules={[
						{ required: true, message: '请输入单价' },
						{
							validator: async (rule, value) => {
								if (value && !/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)) {
									throw new Error('请输入两位小数')
								}
								if (value && (value > 99999999.99 || value < 0)) {
									throw new Error('请输入0.00-99999999.99的数')
								}
							}
						}
					]}
				>
					<Input
						onBlur={(e: any) => {
							if (e.target.value) {
								const val = returnFloat(lodash.round(e.target.value, 2))
								const tabData = JSON.parse(JSON.stringify(props.value))
								const key = getKey(record.key)
								tabData[key].specifiedUnitPrice = val
								if (record.standardPrice) {
									const curNum = new Decimal(record.standardPrice)
									const pointNum = lodash.round(
										Number(new Decimal(val).div(curNum).sub(new Decimal(1)).mul(new Decimal(100))),
										2
									)
									tabData[key].specifiedPoint = Math.abs(Number(pointNum))
									tabData[key].sign = Number(pointNum) > 0 ? 1 : 2
								}
								props.addons.setValues({ [props.addons.dataPath]: tabData })
							}
						}}
					></Input>
				</Form.Item>
			)
		}
	]

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: CommodityItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}

	//  删除商品
	const delCommodity = (record: CommodityItem) => {
		const tabData = JSON.parse(JSON.stringify(props.value))
		const newData = tabData.filter((i: CommodityItem) => i.key !== record.key)
		props.addons.setValues({ [props.addons.dataPath]: newData })
		if (state?.id && record.relationId) saveDelIds([record.relationId])
	}

	//  批量删除商品
	const batchDel = () => {
		setModalData({ visible: false })
		setSelectedRowKey([])
		const tabData = JSON.parse(JSON.stringify(props.value))
		const newData = tabData.filter((i: CommodityItem) => !selectedRowKey.includes(i.key))
		props.addons.setValues({ [props.addons.dataPath]: newData })
		if (state?.id) {
			const selectedRelationId = props.value //  筛选出relationId
				.filter((i: CommodityItem) => selectedRowKey.includes(i.key))
				.map((j: { relationId: number }) => j.relationId)
			saveDelIds(selectedRelationId)
		}
	}

	//  批量调整点位
	const batchAdjustPoint = (obj: { point: number; sign: number }) => {
		console.log(obj)
		console.log(props.value)
		let tabData = JSON.parse(JSON.stringify(props.value))
		console.log(tabData)
		selectedRowKey.forEach((i: React.Key) => {
			const key = getKey(i.toString())
			console.log(key)
			const curNum = new Decimal(tabData[key].standardPrice)
			const newPrice = returnFloat(
				lodash.round(
					Number(
						obj.sign === 1
							? curNum.mul(new Decimal(1 + obj.point / 100))
							: curNum.mul(new Decimal(1 - obj.point / 100))
					),
					2
				)
			)
			tabData[key].sign = obj.sign
			tabData[key].specifiedPoint = obj.point
			tabData[key].specifiedUnitPrice = Number(newPrice)
		})
		console.log(tabData)
		props.addons.setValues({ [props.addons.dataPath]: tabData })
	}

	//  分页获取数据
	useEffect(() => {
		getSelectedData()
	}, [stateData])

	useEffect(() => {
		getCateData()
	}, [])

	//  新建和编辑的分页需前端手动筛选
	const getSelectedData = () => {
		if (props.value) {
			let filterData = JSON.parse(JSON.stringify(props.value))
			if (stateData.categoryIdList && stateData.categoryIdList?.length > 0) {
				const filterIds = stateData.categoryIdList.map(i => {
					return i[i.length - 1]
				})
				filterData = filterData.filter((i: CommodityItem) => filterIds.includes(i.categoryId))
			}
			if (stateData.code) {
				filterData = filterData.filter((i: CommodityItem) => i.code.indexOf(stateData.code || '') > -1)
			}
			if (stateData.model) {
				filterData = filterData.filter((i: CommodityItem) => i.model.indexOf(stateData.model || '') > -1)
			}
			setTableData({ data: filterData })
		}
	}

	//  打开批量删除弹窗
	const openBatchDel = () => {
		setModalData({
			num: selectedRowKey.length,
			visible: true,
			operateType: ModalTypeEnum.BATCH_DEL,
			onConfirm: () => batchDel()
		})
	}

	//  打开批量调点位弹窗
	const openBatchPoint = () => {
		setModalData({
			num: selectedRowKey.length,
			visible: true,
			operateType: ModalTypeEnum.BATCH_ADJUST_POINT,
			onConfirm: (obj: { point: number; sign: number }) => batchAdjustPoint(obj)
		})
	}

	const reset = () => {
		resetStateData()
	}

	const submit = (e: state) => {
		setStateData(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	const sizeChangeHandle = (page: number, size: number) => {
		setStateData((state: state) => ({
			...state,
			page,
			size
		}))
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setStateData((state: state) => ({
			...state,
			page
		}))
	}

	//  确认选择商品
	const confirmCommodity = (data: CommodityItem[], productLine: number) => {
		const oldData = value || []
		let newData = []
		const addData = data.map(i => {
			return { ...i, sign: 2 }
		})
		console.log(oldData)
		console.log(addData)
		//  新增时产品线不同，覆盖商品
		if (props.addons.getValues().productLineValue !== productLine) {
			newData = addData
		} else {
			newData = [...addData, ...oldData]
		}
		console.log(newData)
		props.addons.setValues({
			commodityPrice: newData,
			productLineValue: productLine
		})
		// setProductLine(productLine)
	}

	useEffect(() => {
		setSpecifyType(props.addons.getValues().specifiedTypeConfig)
	}, [props.addons.getValues().specifiedTypeConfig])

	//  获取商品类目数据
	const getCateData = async () => {
		// const res = await getProductLineAuthorizationCategoryTree(value)
		const res = await getAuthorizationCategoryTree()
		formRef.current?.current?.setSchemaByPath('categoryIdList', {
			props: {
				options: res.data
			}
		})
	}

	useEffect(() => {
		setTableData({ data: value })
	}, [value])

	return (
		<>
			<div>
				<div style={{ borderBottom: '1px solid #E7EAEC', marginBottom: '16px' }}>
					<HeaderForm
						schema={headerSchema}
						submit={(e: state) => submit(e)}
						reset={reset}
						ref={formRef}
					/>
				</div>
				<div
					style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}
				>
					<Space>
						<Button type="primary" onClick={() => setChooseVisible(true)}>
							选择商品
						</Button>
						{selectedRowKey.length > 0 && (
							<Button danger onClick={openBatchDel}>
								批量删除
							</Button>
						)}
						{selectedRowKey.length > 0 && (
							<Button type="primary" onClick={openBatchPoint}>
								批量调点位
							</Button>
						)}
					</Space>
					<span>已选择{selectedRowKey.length}项</span>
				</div>
				<Row>
					<Col span={6}>
						<Form.Item
							name="specifiedTypeConfig"
							rules={[{ required: true, message: '请输入指定类型' }]}
							initialValue={'2'}
							label="指定类型"
							style={{ width: 250 }}
						>
							<Radio.Group
								options={dict.map.commodity_price_specified_type_config}
								onChange={(e: RadioChangeEvent) => {
									setSpecifyType(e.target.value)
								}}
							/>
						</Form.Item>
					</Col>
					<Col span={6}>
						<Form.Item name="productLineValue" label="产品线">
							<span>
								{dict.commodity_product_line_value[Number(props.addons.getValues().productLineValue)] ||
									'--'}
							</span>
						</Form.Item>
					</Col>
				</Row>
				<div>
					<Form.List name={props.addons.dataPath}>
						{() => {
							return (
								<Table
									columns={columns}
									dataSource={tableData.data}
									pagination={{
										showQuickJumper: true,
										showSizeChanger: true,
										pageSize: stateData.size,
										current: stateData.page,
										total: props.value?.length,
										showTotal: () => `共 ${props.value?.length || 0} 条记录`,
										pageSizeOptions: [10, 20, 30, 50, 100],
										onShowSizeChange: sizeChangeHandle,
										onChange: pageChangeHandler
									}}
									rowKey={record => record.key}
									rowSelection={{
										type: 'checkbox',
										...rowSelection
									}}
								></Table>
							)
						}}
					</Form.List>
				</div>
			</div>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={3}
			/>
			<ChooseCommodity
				visible={chooseVisible}
				onClose={() => setChooseVisible(false)}
				onConfirm={confirmCommodity}
				selectedIds={{
					ids: props.value?.map((i: CommodityItem) => {
						return i.id
					}),
					idsChild: props.value?.map((i: CommodityItem) => {
						return i.productionCodeId
					})
				}}
				// selectedProductLine={state?.id ? productLine : selectedProdect}
				selectedProductLine={props.addons.getValues().productLineValue}
			/>
		</>
	)
}

export default CommodityPrice
