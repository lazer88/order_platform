import { Form, FormInstance, InputNumber, Space, Typography } from '@shared/deps/antd'
import { IPriceCoefficient } from './interface'
import AreaSelect from './components/area-select'

export const getPriceCoefficientColumns = (
	remove: (index: number | number[]) => void,
	viewCoefficient: (index: number) => void
) => {
	const columns = [
		{
			title: '操作',
			width: '15%',
			render: (value: string, record: IPriceCoefficient, index: number) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const regionPriceCoeffList = getFieldValue('regionPriceCoeffList')
							const currentCoefficient = regionPriceCoeffList?.find(
								(i: IPriceCoefficient, itemIndex: number) => index === itemIndex
							)?.coefficient
							return (
								<Space>
									<Typography.Link type="danger" onClick={() => remove(index)}>
										删除
									</Typography.Link>
									{currentCoefficient && (
										<Typography.Link onClick={() => viewCoefficient(index)}>
											查看价格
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
			title: '地区',
			dataIndex: 'regionCodeList',
			width: '70%',
			render: (value: string, record: IPriceCoefficient, index: number) => {
				return <AreaSelect currentIndex={index} />
			}
		},
		{
			title: '价格系数',
			dataIndex: 'coefficient',
			render: (value: string, record: IPriceCoefficient, index: number) => {
				return (
					<Form.Item name={[index, 'coefficient']} rules={[{ required: true, message: '请输入价格系数' }]}>
						<InputNumber min={1.0} max={99.99} precision={2} />
					</Form.Item>
				)
			}
		}
	]
	return columns
}
