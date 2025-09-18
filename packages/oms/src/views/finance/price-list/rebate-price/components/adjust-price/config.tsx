import { Form, InputNumber, Popover, Select, Switch, Typography } from '@shared/deps/antd'
import { IBasicAdjustTableItem } from '../../interface'
import RebateUnitPrice from './components/commodity-price/rebate-unit-price'
import RebateNum from './components/commodity-price/rebate-num'

export const getColumns = (
	delFn: (index: number) => void,
	numConfig: number,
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
			title: '基准价(元)',
			width: 120,
			dataIndex: 'standardPrice',
			render: (value: string, record: IBasicAdjustTableItem, index: number) => {
				return <span>{record?.standardPrice || record?.price}</span>
			}
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					返利单价(元)
				</>
			),
			width: 140,
			dataIndex: 'rebateUnitPrice',
			render: (value: string, record: IBasicAdjustTableItem, index: number) => {
				return <RebateUnitPrice index={index} currentPage={currentPage} initPrice={record?.rebateUnitPrice} size={size} />
			}
		},
		{
			title: (
				<>
					{
						Number(numConfig) === 2 &&
						<span style={{ color: '#FF5F67' }}> * </span>
					}
					返利数量
				</>
			),
			width: 110,
			dataIndex: 'rebateNum',
			render: (value: string, record: IBasicAdjustTableItem, index: number) => {
				return Number(numConfig) === 2 ?
					<RebateNum index={index} currentPage={currentPage} initNum={record?.rebateNum} size={size} /> : <span>不限制</span>
			}
		}
	]
	return columns
}
