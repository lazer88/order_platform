import { ColumnsType, Form, InputNumber, Popconfirm, Typography } from '@shared/deps/antd'
export interface IPackingMaterialItem {
	consultOrderDeliveryId: any
	financeQuotationPriceListId: any
	consultOrderDeliveryItemId: any
	deliveryItemId: any
	id: string | number
	materialName?: string
	materialCode?: string
	materialUnit?: string
	packingQuantity?: number
	availablePackQuantity?: number
	appliedPackQuantity?: number
	materialTotalQty?: number
}
export const getColumns = (
	handleRemove: (index: number) => void,
	// handleFieldChange: (index: number, field: keyof IPackingMaterialItem, value: number | null) => void,
	idx: number,
	disabled?: boolean
) => {
	return [
		{
			title: '序号',
			width: 60,
			render: (_, __, index) => index + 1
		},
		...(disabled
			? []
			: ([
					{
						title: '操作',
						width: 80,
						render: (_, __, index) =>
							disabled ? null : (
								<Popconfirm title="确认移除?" onConfirm={() => handleRemove(index)}>
									<Typography.Link type="danger">移除</Typography.Link>
								</Popconfirm>
							)
					}
			  ] as ColumnsType<IPackingMaterialItem & { index: number }>)),
		{
			title: '物料名称',
			width: 150,
			dataIndex: 'materialName'
		},
		{
			title: '物料编码',
			width: 120,
			dataIndex: 'materialCode'
		},
		{
			title: '单位',
			width: 80,
			dataIndex: 'materialUnit'
		},
		{
			title: '打包数量',
			width: 120,
			render: (_, record, index) => {
				return disabled ? (
					record.packingQuantity ?? '--'
				) : (
					<Form.Item
						style={{ margin: 0 }}
						name={[idx, 'packingMaterialList', index, 'packingQuantity']}
						rules={[
							{ required: true, message: '请输入打包数量' },
							{
								validator: (_, value) => {
									if (
										(record?.availablePackQuantity || record?.availablePackQuantity === 0) &&
										value > record?.availablePackQuantity
									) {
										return Promise.reject('打包数量不能大于可打包数量')
									}
									return Promise.resolve()
								}
							}
						]}
					>
						<InputNumber
							min={1}
							// value={record.packingQuantity}
							// onChange={val => handleFieldChange(index, 'packingQuantity', val)}
							style={{ width: '100%' }}
						/>
					</Form.Item>
				)
			}
		},
		{
			title: '可打包数量',
			width: 120,
			dataIndex: 'availablePackQuantity'
		}
	] as ColumnsType<IPackingMaterialItem & { index: number }>
}

export const getPackingMaterialColumns = () => {
	return [
		{
			title: '序号',
			width: 60,
			render: (_, __, index) => index + 1
		},
		{
			title: '物料名称',
			width: 150,
			dataIndex: 'materialName'
		},
		{
			title: '物料编码',
			width: 120,
			dataIndex: 'materialCode'
		},
		{
			title: '单位',
			width: 80,
			dataIndex: 'materialUnit'
		},
		{
			title: '可打包数量',
			width: 120,
			dataIndex: 'availablePackQuantity'
		},
		{
			title: '已申请打包数量',
			width: 120,
			dataIndex: 'appliedPackQuantity'
		},
		{
			title: '物料总数',
			width: 120,
			dataIndex: 'materialTotalQty'
		}
	] as ColumnsType<IPackingMaterialItem>
}
