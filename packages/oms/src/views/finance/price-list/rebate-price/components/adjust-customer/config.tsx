import { showStringByLength } from '@/utils/common'
import { Form, Popover, Select, Space, Typography } from '@shared/deps/antd'
import { COEFFICIENT_DISPLAY, COMMODITY_PRICE_DISPLAY, IAdjustCustomerData } from './interface'
import { IBasicAdjustTableItem } from '../../interface'

export const getAdjustCustomerColumns = (
	_removerData: (index: number | number[], id: number) => void,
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
							return (
								<Space>
									<Typography.Link type="danger" onClick={() => _removerData(index, record.id)}>
										删除
									</Typography.Link>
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
			render: (value: string, record: IAdjustCustomerData, index: number) =>{ 
				const name = record.name || record.channelOutletsName
				return <span>{showStringByLength(name, 12)}</span>
			}
		},
	]
	return columns
}

export const getColumns = (
	numConfig: number,
) => {
	const columns = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: IBasicAdjustTableItem, index: number) => <>{index + 1}</>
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
			title: '返利单价(元)',
			width: 140,
			dataIndex: 'rebateUnitPrice',
		},
		{
			title: '返利数量',
			width: 110,
			dataIndex: 'rebateNum',
			render: (value: string, record: IBasicAdjustTableItem, index: number) => {
				return numConfig === 1 ? '不限制' : value
			}
		}
	]
	return columns
}