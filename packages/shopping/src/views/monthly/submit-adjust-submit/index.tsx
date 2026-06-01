import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Button, Space, Table, Typography } from '@shared/deps/antd'

import { ColumnsType } from '@shared/deps/antd'
import { getDictDetails } from '@/utils/common'
import { showStringByLength } from '@/utils/common'
import { getAdjustStatusColor } from '../const'
import Icon1 from '@/views/order-center/order/submit/images/icon1.png'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await getDictDetails(
	'commodity_product_line_value,order_month_plan_adjust_status,order_month_plan_adjust_type',
	false,
	ObjectMapStructure
)

export default function index() {
	const navigate: any = useNavigate()
	const { state }: any = useLocation()
	const [tableData, setTableData] = useState<any>([])

	useEffect(() => {
		console.log(state, 'state')
		if (Array.isArray(state?.result)) {
			setTableData(state?.result)
		} else {
			setTableData([state?.result])
		}
	}, [])

	const goDetail = (id: number) => {
		navigate('/monthly/adjust/detail', {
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
			title: '调整单号',
			dataIndex: 'code',
			render: (text: string, record: any, index: number) => <a onClick={() => goDetail(record.id)}>{text}</a>
		},

		{
			title: '调整状态',
			dataIndex: 'adjustStatus',
			render: (text: string | number, record: any) => (
				<span style={{ color: getAdjustStatusColor(+text), fontWeight: 'bold' }}>
					{dict?.order_month_plan_adjust_status[text + '']}
				</span>
			)
		},
		{
			title: '调整类型',
			dataIndex: 'adjustType',
			render: (text: string | number, record: any) => <span>{dict?.order_month_plan_adjust_type[text + '']}</span>
		},
		{
			width: 120,
			title: '计划月份',
			dataIndex: 'planMonthStr'
		},
		{
			width: 120,
			title: '变动量',
			dataIndex: 'adjustChangeQty'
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
					<div style={{ fontSize: '16px', color: '#333', fontWeight: 'bold' }}>调整单提交成功</div>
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
