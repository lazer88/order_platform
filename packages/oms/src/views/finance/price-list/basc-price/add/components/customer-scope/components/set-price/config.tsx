import { Form, Input, InputNumber, Popover, Switch } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
import { ISetPriceData } from '../../interface'

export const getSetPriceColumns = (setPriceData: ISetPriceData[]) => {
	const columns: ColumnsType<ISetPriceData> = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: ISetPriceData, index: number) => <>{index + 1}</>
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					价格可见
				</>
			),
			width: 100,
			dataIndex: 'isPriceVisible',
			render: (value: boolean, record: ISetPriceData, index: number) => {
				const currentIndex = (setPriceData ?? [])?.findIndex((i: ISetPriceData) => i.key === record.key)
				return (
					<Form.Item
						name={[currentIndex, 'isPriceVisible']}
						valuePropName="checked"
						getValueFromEvent={checked => (checked ? 1 : 0)}
						rules={[{ required: true, message: '请选择是否价格可见' }]}
					>
						<Switch checkedChildren="是" unCheckedChildren="否" />
					</Form.Item>
				)
			}
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					可用于直接下单
				</>
			),
			width: 150,
			dataIndex: 'directOrder',
			render: (value: boolean, record: ISetPriceData, index: number) => {
				const currentIndex = (setPriceData ?? [])?.findIndex((i: ISetPriceData) => i.key === record.key)
				return (
					<Form.Item
						shouldUpdate={(prev, current) =>
							prev.setPrice?.[currentIndex]?.isPriceVisible !==
							current.setPrice?.[currentIndex]?.isPriceVisible
						}
					>
						{({ getFieldValue, setFieldValue }) => {
							const isPriceVisible = getFieldValue('setPrice')?.[currentIndex]?.isPriceVisible
							if (isPriceVisible === 0) {
								setFieldValue(['setPrice', currentIndex, 'directOrder'], 0)
							}
							return (
								<Form.Item
									name={[currentIndex, 'directOrder']}
									valuePropName="checked"
									getValueFromEvent={checked => (checked ? 1 : 0)}
									rules={[{ required: true, message: '请选择是否可用于直接下单' }]}
								>
									<Switch
										checkedChildren="是"
										unCheckedChildren="否"
										disabled={isPriceVisible === 0}
									/>
								</Form.Item>
							)
						}}
					</Form.Item>
				)
			}
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					价格系数
				</>
			),
			width: 150,
			dataIndex: 'coefficient',
			render: (value: number, record: ISetPriceData, index: number) => {
				const currentIndex = (setPriceData ?? [])?.findIndex((i: ISetPriceData) => i.key === record.key)
				return (
					<Form.Item
						name={[currentIndex, 'coefficient']}
						rules={[{ required: true, message: '请输入价格系数' }]}
					>
						<InputNumber min={1.0} max={99.99} precision={2} style={{ width: '120px' }} />
					</Form.Item>
				)
			}
		},
		{
			title: '商品类目',
			dataIndex: 'category',
			width: 300,
			ellipsis: {
				showTitle: true
			},
			render: (value: string) => {
				return <Popover content={value}>{value}</Popover>
			}
		},
		{
			title: '型号',
			dataIndex: 'model',
			width: 200,
			ellipsis: {
				showTitle: true
			},
			render: (value: string) => {
				return <Popover content={value}>{value}</Popover>
			}
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 200,
			ellipsis: {
				showTitle: true
			},
			render: (value: string) => {
				return <Popover content={value}>{value}</Popover>
			}
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 150,
			ellipsis: {
				showTitle: true
			},
			render: (value: string) => <>{value ? <Popover content={value}>{value}</Popover> : '--'}</>
		},
		{
			title: '商品单价（元）',
			dataIndex: 'price',
			align: 'right',
			width: 150,
			render: (value: number, record: ISetPriceData, index: number) => {
				const currentIndex = (setPriceData ?? [])?.findIndex((i: ISetPriceData) => i.key === record.key)
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const coefficient = getFieldValue('setPrice')?.[currentIndex]?.coefficient
							const price = Number(getFieldValue('setPrice')?.[currentIndex]?.price)
							return (
								<span>
									{coefficient && price
										? coefficient > 1
											? _.ceil(Number(price) * coefficient, -1).toFixed(2)
											: price?.toFixed(2)
										: '--'}
								</span>
							)
						}}
					</Form.Item>
				)
			}
		}
	]
	return columns
}
