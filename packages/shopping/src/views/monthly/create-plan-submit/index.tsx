import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Button, Space, Table, Typography } from '@shared/deps/antd'

import { ColumnsType } from '@shared/deps/antd'
import { getDictDetails } from '@/utils/common'
import { showStringByLength } from '@/utils/common'
import { getPlanStatusColor } from '../const'
import Icon1 from '@/views/order-center/order/submit/images/icon1.png'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await getDictDetails(
	'commodity_product_line_value,order_month_plan_status,order_month_plan_submit_type',
	false,
	ObjectMapStructure
)

export default function index() {
	const navigate: any = useNavigate()
	const { state }: any = useLocation()
	const [tableData, setTableData] = useState<any>([])

	useEffect(() => {
		setTableData(state?.result)
	}, [])

	const goDetail = (id: number) => {
		navigate('/monthly/plan/detail', {
			state: { id }
		})
	}
	const orderColumns: ColumnsType<any> = [
		{
			width: 100,
			title: '序号',
			dataIndex: 'key',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			width: 120,
			title: '操作',
			dataIndex: 'operations',
			render: (text: string, record: any, index: number) => (
				<Space size="middle">
					<Typography.Link onClick={() => goDetail(record.id)}>查看</Typography.Link>
				</Space>
			)
		},
		{
			width: 170,
			title: '月计划单号',
			dataIndex: 'code',
			render: (text: string, record: any, index: number) => <a onClick={() => goDetail(record.id)}>{text}</a>
		},
		{
			width: 120,
			title: '计划状态',
			dataIndex: 'planStatus',
			render: (text: string | number, record: any) => (
				<span style={{ color: getPlanStatusColor(+text), fontWeight: 'bold' }}>
					{dict?.order_month_plan_status[text]}
				</span>
			)
		},
		{
			width: 120,
			title: '计划月份',
			dataIndex: 'planMonthStr'
		},
		{
			width: 120,
			title: '计划版次',
			dataIndex: 'planEditionStr'
		},
		{
			width: 120,
			title: '提交类型',
			dataIndex: 'planSubmitType',
			render: (text: string | number, record: any) => <span>{dict?.order_month_plan_submit_type[text]}</span>
		},
		{
			width: 120,
			title: '产品线',
			dataIndex: 'productLine',
			render: (text: string, record: any) => <>{dict?.commodity_product_line_value[text]}</>
		},
		{
			width: 270,
			title: '客户名称',
			dataIndex: 'customerName',
			render: (text: string, record: any) => showStringByLength(text, 12)
		}
	]

	return (
		<div>
			<div>
				<Space direction="vertical" style={{ width: '100%', marginTop: '100px' }} align="center">
					<img style={{ width: '80px', height: '80px' }} src={Icon1} alt="" />
					<div style={{ fontSize: '16px', color: '#333', fontWeight: 'bold' }}>月计划提交成功</div>
					<Table
						columns={orderColumns}
						dataSource={tableData}
						rowKey={record => record?.id}
						pagination={false}
					></Table>
					<Button type="primary" style={{ marginTop: '28px' }} onClick={() => navigate('/')}>
						返回商城
					</Button>
				</Space>
			</div>
		</div>
	)
}
