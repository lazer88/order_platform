import { showStringByLength } from '@/utils/common'
import { Form, Select, Space, Typography } from '@shared/deps/antd'
import { COEFFICIENT_DISPLAY, COMMODITY_PRICE_DISPLAY, IAdjustCustomerData } from './interface'

export const getAdjustCustomerColumns = (
	_removerData: (index: number | number[], id: number) => void,
	openSetPriceDrawer: (record: IAdjustCustomerData) => void
) => {
	const columns = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: IAdjustCustomerData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 150,
			render: (value: string, record: IAdjustCustomerData, index: number) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const type = getFieldValue('customerScope')?.[index]?.type
							return (
								<Space>
									<Typography.Link type="danger" onClick={() => _removerData(index, record.id)}>
										删除
									</Typography.Link>
									{[6, 12].includes(type) && (
										<Typography.Link onClick={() => openSetPriceDrawer(record)}>
											设置价格
										</Typography.Link>
									)}
								</Space>
							)
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			width: 150,
			render: (value: string, record: IAdjustCustomerData, index: number) => {
				return (
					<Form.Item name={[index, 'type']}>
						<Select
							disabled={true}
							options={[
								{ label: '新增客户', value: 6 },
								{ label: '修改客户价格', value: 12 },
								{ label: '删除客户', value: 7 }
							]}
						/>
					</Form.Item>
				)
			}
		},
		{
			title: '客户名称',
			dataIndex: 'name',
			width: 210,
			render: (value: string, record: IAdjustCustomerData, index: number) => (
				<Form.Item
					name="name"
					rules={[
						({ getFieldValue }) => ({
							validator(_, value) {
								const customerScope = getFieldValue('customerScope')?.[index]
								const existNotSet =
									!customerScope?.directOrderStatus ||
									!customerScope?.coefficientStatus ||
									!customerScope?.priceVisibilityStatus
								if (existNotSet && [6, 12].includes(customerScope?.type)) {
									return Promise.reject('存在商品未设置价格')
								} else {
									return Promise.resolve()
								}
							}
						})
					]}
				>
					<span>{showStringByLength(value, 12)}</span>
				</Form.Item>
			)
		},
		{
			title: '价格可见',
			dataIndex: 'priceVisibilityStatus',
			width: 150,
			render: (value: number) => {
				let displayValue = <span>--</span>
				if (value === 1) {
					displayValue = <span>{COMMODITY_PRICE_DISPLAY.ALL_SET_TRUE}</span>
				} else if (value === 2) {
					displayValue = <span style={{ color: '#F1761C' }}>{COMMODITY_PRICE_DISPLAY.EXIST_IS_NO}</span>
				}
				return displayValue
			}
		},
		{
			title: '可用于直接下单',
			dataIndex: 'directOrderStatus',
			width: 150,
			render: (value: number) => {
				let displayValue = <span>--</span>
				if (value === 1) {
					displayValue = <span>{COMMODITY_PRICE_DISPLAY.ALL_SET_TRUE}</span>
				} else if (value === 2) {
					displayValue = <span style={{ color: '#F1761C' }}>{COMMODITY_PRICE_DISPLAY.EXIST_IS_NO}</span>
				}
				return displayValue
			}
		},
		{
			title: '价格系数',
			dataIndex: 'coefficientStatus',
			width: 150,
			render: (value: number) => {
				let displayValue = <span>--</span>
				if (value === 1) {
					displayValue = <span>{COEFFICIENT_DISPLAY.ALL_SET_TRUE}</span>
				} else if (value === 2) {
					displayValue = <span style={{ color: '#F1761C' }}>{COEFFICIENT_DISPLAY.EXIST_IS_NO}</span>
				}
				return displayValue
			}
		}
	]
	return columns
}
