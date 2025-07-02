import { ColumnsType } from 'antd/lib/table'
import { ICommodityTable } from './interface'
import { Form, InputNumber, Typography } from 'antd'

export const getCommodityColumns = () => {
	const columns: ColumnsType<ICommodityTable> = [
		{
			title: '序号',
			width: 80,
			fixed: 'left',
			render: (value: string, record: ICommodityTable, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 80,
			fixed: 'left',
			render: () => <Typography.Link type="danger">移除</Typography.Link>
		},
		{
			title: '发货单号',
			dataIndex: 'a',
			width: 180
		},
		{
			title: '发货计划明细行号',
			dataIndex: 'b',
			width: 180
		},
		{
			title: '明细行状态',
			dataIndex: 'c',
			width: 150
		},
		{
			title: '发货基地',
			dataIndex: 'd',
			width: 180
		},
		{
			title: '型号',
			dataIndex: 'e',
			width: 180
		},
		{
			title: '商品编码',
			dataIndex: 'f',
			width: 180
		},
		{
			title: '商品数量',
			dataIndex: 'g',
			width: 150
		},
		{
			title: '销售单号',
			dataIndex: 'h',
			width: 180
		},
		{
			title: '已下达数量',
			dataIndex: 'i',
			width: 150
		},
		{
			title: '已排车数量',
			dataIndex: 'j',
			width: 150
		},
		{
			title: '已发货数量',
			dataIndex: 'k',
			width: 150
		},
		{
			title: '已取消数量',
			dataIndex: 'l',
			width: 150
		},
		{
			title: '可取消数量',
			dataIndex: 'm',
			width: 150
		},
		{
			title: (
				<div>
					<span style={{ color: 'red' }}>*</span>本次申请数量
				</div>
			),
			fixed: 'right',
			dataIndex: 'n',
			width: 180,
			render: (value, record, index) => {
				return (
					<Form.Item
						name={['commodityList', index, 'n']}
						rules={[
							{
								required: true,
								message: '请输入本次申请数量'
							},
							{
								validator: async (rule, value, callback) => {
									if (value > record.m) {
										throw new Error('不能超过可取消数量')
									}
								}
							}
						]}
						initialValue={value}
					>
						<InputNumber precision={0} min={1} placeholder="请输入"></InputNumber>
					</Form.Item>
				)
			}
		}
	]
	return columns
}
