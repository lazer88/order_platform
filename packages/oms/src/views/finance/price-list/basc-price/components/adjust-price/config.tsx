import { Form, InputNumber, Popover, Select, Switch, Typography } from '@shared/deps/antd'
import { IBasicAdjustTableItem } from '../../interface'
import { ICustomerData } from '../../add/components/customer-scope/interface'
import PriceInput from './components/commodity-price/price-input'
import PurchasePriceInput from './components/commodity-price/purchase-price-input'

export const getColumns = (
	delFn: (index: number) => void,
	businessClassification: number,
	page: { page: number; size: number }
) => {
	const { page: currentPage, size } = page
	const columns = [
		{
			title: '操作',
			width: 70,
			render: (value: string, record: IBasicAdjustTableItem, index: number) => (
				<Typography.Link type="danger" onClick={() => delFn((currentPage - 1) * size + index)}>
					删除
				</Typography.Link>
			)
		},
		{
			title: '调整类型',
			width: 150,
			dataIndex: 'type',
			render: (value: string, record: IBasicAdjustTableItem, index: number) => {
				const options = [
					{ label: '新增', value: 10 },
					{ label: '修改', value: 11 },
					{ label: '删除', value: 2 }
				]
				const rowIndex = (currentPage - 1) * size + index
				return (
					<Form.Item name={[rowIndex, 'type']} rules={[{ required: true, message: '请选择调整类型' }]}>
						<Select options={options} disabled={true} />
					</Form.Item>
				)
			}
		},
		{
			title: '商品类目',
			dataIndex: 'category',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (value: string) => (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		},
		{
			title: '型号',
			dataIndex: 'model',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (value: string) => (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (value: string) => (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (value: string) => (
				<>
					{value ? (
						<Popover content={value} placement="topLeft">
							{value}
						</Popover>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			title: '单位',
			dataIndex: 'unit',
			width: 70,
			render: (value: string) => <>{value ? value : '--'}</>
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					商品单价（元）
				</>
			),
			dataIndex: 'price',
			width: 150,
			render: (value: string, record: IBasicAdjustTableItem, index: number) => {
				return <PriceInput index={index} currentPage={currentPage} initPrice={record?.initPrice} size={size} />
			}
		},
		...(businessClassification === 2
			? [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								采购单价（元）
							</>
						),
						dataIndex: 'purchasePrice',
						width: 150,
						render: (value: string, record: IBasicAdjustTableItem, index: number) => {
							return (
								<PurchasePriceInput
									index={index}
									currentPage={currentPage}
									initPurchasePrice={record?.initPurchasePrice}
									size={size}
								/>
							)
						}
					}
			  ]
			: [])
	]
	return columns
}
