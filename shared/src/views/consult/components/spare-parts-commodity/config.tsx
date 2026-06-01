import { REG_EXP } from '@/const'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { DeleteOutlined, DownOutlined, UpOutlined } from '@ant-design/icons'
import {
	Button,
	Checkbox,
	Form,
	Input,
	InputNumber,
	Popconfirm,
	Select,
	Space,
	ColumnType,
	Typography
} from '@shared/deps/antd'

export interface CommodityItem {
	id?: number
	quantity?: any
	hasMaterial?: boolean
	isMaterialLink?: number
	key: string
	commodityModel?: string
	code?: string
	unit?: string
	qty?: number
	materials: AllMaterialItem[]
	replyMaterialVOList?: AllMaterialItem[]
}
// export interface AllMaterialItem {
// 	key: string
// 	id: number
// 	materialName?: string
// 	materialCode?: string
// 	hangingQty?: number | null
// }
export interface AllMaterialItem {
	key: string
	hangingQty: number
	id?: number // 咨询单物料id
	consultOrderDeliveryMaterialId?: number // 物料id
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	financeQuotationItemId: number
	financeQuotationPriceListId: number
	materialName?: string
	materialCode?: string
	quantity: number //打包数量（客户端提交时填写的打包数量）
	packQty: number // 当前打包数量
	availableQty: number // 剩余可用数量
	unit?: string
}
const keys = `consult_commodity_unit,`
const dict = await DictHandler(keys, {
	structure: STRUCTURE.OBJECT_MAP
})
const getOutMaterialColumns = ({
	expandedRowKeys,
	del,
	toggleExpand,
	checkDuplicateModel,
	hasMaterial,
	isDesc
}: {
	expandedRowKeys: React.Key[]
	del: (outRecord: CommodityItem) => void
	toggleExpand: (record: CommodityItem) => void
	checkDuplicateModel: (commodityModel: string, commodityKey: string) => boolean
	hasMaterial: boolean
	isDesc?: boolean
}) => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 60,
			align: 'center',
			render: (_: any, record: any, index: number) => (
				<div>
					{index + 1}
					<Form.Item noStyle name={['sparePartsCommodityList',index, 'hasMaterial']} >
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
				</div>
			)
		},
		...(!hasMaterial && isDesc
			? []
			: [
					{
						title: '操作',
						dataIndex: 'operation',
						width: 160,
						align: 'center',
						render: (_: any, record: CommodityItem) => {
							const isExpanded = expandedRowKeys.includes(record.key)
							return (
								<Space size={'small'}>
									{hasMaterial && (
										<Typography.Link onClick={() => toggleExpand(record)}>
											{isExpanded ? '收起物料明细' : '展开物料明细'}
										</Typography.Link>
									)}
									{!isDesc && (
										<Popconfirm title="确认删除?" onConfirm={() => del(record)}>
											<Typography.Link type="danger">删除</Typography.Link>
										</Popconfirm>
									)}
								</Space>
							)
						}
					}
			  ]),
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>商品型号
				</>
			),
			dataIndex: 'commodityModel',
			width: 200,
			align: 'center',
			render: (text: string, record: CommodityItem, index: number) =>
				isDesc ? (
					<>{text || '--'}</>
				) : (
					<Form.Item
						name={['sparePartsCommodityList', index, 'commodityModel']}
						rules={[
							{ required: true, message: '请输入商品型号' },
							// { validator: modelValidator },
							{
								validator: async (_: any, val: string) => {
									console.log(val)

									if (val && checkDuplicateModel(val, record.key)) {
										return Promise.reject('不能有相同名称的商品型号')
									} else if (!REG_EXP[7].test(val)) {
										return Promise.reject('商品型号格式不正确')
									} else {
										return Promise.resolve()
									}
								}
							}
						]}
						style={{ marginBottom: 0 }}
					>
						<Input
							// onBlur={e => handleValueChange(e.target.value, index)}
							placeholder="请输入商品型号"
							maxLength={64}
						/>
					</Form.Item>
				)
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			width: 150,
			align: 'center',
			render: (text: string, record: CommodityItem) => text || '--'
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>单位
				</>
			),
			dataIndex: 'unit',
			width: 120,
			align: 'center',
			render: (text: string, record: CommodityItem, index: number) =>
				isDesc ? (
					<>{text ? text : '--'}</>
				) : (
					<Form.Item
						name={['sparePartsCommodityList', index, 'unit']}
						rules={[{ required: true, message: '请选择单位' }]}
						style={{ marginBottom: 0 }}
					>
						<Select options={dict?.map?.consult_commodity_unit || []} placeholder="请选择" allowClear />
					</Form.Item>
				)
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>数量
				</>
			),
			dataIndex: 'qty',
			width: 120,
			align: 'center',
			render: (text: number, record: CommodityItem, index: number) =>
				isDesc ? (
					<>{text || '--'}</>
				) : (
					<Form.Item
						name={['sparePartsCommodityList', index, 'qty']}
						rules={[{ required: true, message: '请输入数量' }]}
						style={{ marginBottom: 0 }}
					>
						<InputNumber min={1} max={99999} placeholder="请输入" />
					</Form.Item>
				)
		}
	] as ColumnType<CommodityItem>[]
}
const getInMaterialColumns = (
	updateMaterial: (record: AllMaterialItem, index: number, idx: number) => void,
	idx: number,
	outRecord: CommodityItem,
	allMaterialList: AllMaterialItem[],
	deleteMaterial: (outRecord: CommodityItem, index: number, record: AllMaterialItem) => void,
	tabData: CommodityItem[]
) => {
	console.log('outRecord', outRecord)
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 60,
			align: 'center',
			render: (_: any, __: any, index: number) => index + 1
		},
		{
			title: '操作',
			dataIndex: 'operation',
			width: 80,
			align: 'center',
			render: (_: any, record: AllMaterialItem, index: number) => (
				<Button type="text" danger onClick={() => deleteMaterial(outRecord, index, record)}>
					移出打包
				</Button>
			)
		},
		{
			title: '物料名称',
			dataIndex: 'materialName',
			width: 180,
			align: 'center',
			render: (text: string) => text || '--'
		},
		{
			title: '物料编码',
			dataIndex: 'materialCode',
			width: 150,
			align: 'center',
			render: (text: string) => text || '--'
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>下挂数量
				</>
			),
			dataIndex: 'hangingQty',
			width: 120,
			align: 'center',
			render: (text: number, record: AllMaterialItem, index: number) => (
				<div style={{ display: 'flex', alignItems: 'flex-start' }}>
					<Form.Item
						style={{ marginBottom: 0 }}
						name={['sparePartsCommodityList', idx, 'materials', index, 'hangingQty']}
						rules={[
							{ required: true, message: '请输入下挂数量' },
							{
								validator: async (_: any, val: number) => {
									let ortherQty =
										tabData
											?.filter((item, index) => index !== idx)
											?.reduce(
												(pre, cur) =>
													pre +
													(cur.materials?.find(
														(item: AllMaterialItem) =>
															item?.consultOrderDeliveryMaterialId ===
															record?.consultOrderDeliveryMaterialId
													)?.hangingQty || 0) *
														(cur.qty || 0),
												0
											) ?? 0
									console.log(val, ortherQty, tabData)

									let allQty = Number(val) * (outRecord.qty || 0) + ortherQty

									let { availableQty, quantity, packQty } =
										allMaterialList?.find(
											(item: AllMaterialItem) =>
												item?.consultOrderDeliveryMaterialId ===
												record?.consultOrderDeliveryMaterialId
										) ?? {}

									console.log(allQty, availableQty, allMaterialList)
									if (quantity && allQty > quantity) {
										return Promise.reject('不可超过待打包数量')
									} else {
										return Promise.resolve()
									}
								}
							}
						]}
					>
						<InputNumber
							value={text}
							min={1}
							placeholder="请输入"
							onBlur={e => updateMaterial({ ...record, hangingQty: Number(e.target.value) }, index, idx)}
						/>
					</Form.Item>
					<span style={{ lineHeight: '32px', marginLeft: '4px' }}>x {outRecord.qty}</span>
				</div>
			)
		}
	] as ColumnType<AllMaterialItem>[]
}
const waitMaterialColumns: ColumnType<AllMaterialItem>[] = [
	{
		title: '序号',
		dataIndex: 'index',
		width: 70,
		align: 'center',
		render: (_: any, __: any, index: number) => index + 1
	},
	{
		title: '物料名称',
		dataIndex: 'materialName',
		width: 180,
		align: 'center',
		render: (text: string) => text || '--'
	},
	{
		title: '物料编码',
		dataIndex: 'materialCode',
		width: 150,
		align: 'center',
		render: (text: string) => text || '--'
	},
	{
		title: '单位',
		dataIndex: 'unit',
		width: 120,
		align: 'center',
		render: (text: string) => text || '--'
	},
	{
		title: '打包数量',
		dataIndex: 'packQty',
		width: 120,
		align: 'right',
		render: (text: number) => text || '0'
	},
	{
		title: '可用数量',
		dataIndex: 'availableQty',
		width: 120,
		align: 'right',
		render: (_: number, record: AllMaterialItem) => {
			const available = (record.quantity ?? 0) - (record.packQty ?? 0)
			return available || '0'
		}
	}
]
export { getOutMaterialColumns, getInMaterialColumns, waitMaterialColumns }
