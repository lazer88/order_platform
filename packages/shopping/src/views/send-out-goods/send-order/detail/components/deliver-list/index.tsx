import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Table, Typography } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'

import TitleBar from '@/components/title-bar'
// import { roleList } from '@/api/system/product-line'
import dayjs from '@shared/deps/dayjs'

type Data = {
	loading: boolean
	data: any
	total: number
}
export default function index() {
	const navigate = useNavigate()

	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})
	useEffect(() => {
		init()
	}, [params])
	const init = () => {
		setTableData({ loading: true })
		// roleList(params)
		// 	.then((res: any) => {
		// 		const { code, data, total } = res
		// 		if (code === '00000') {
		// 			setTableData({
		// 				loading: false,
		// 				data: data,
		// 				total: total
		// 			})
		// 		}
		// 	})
		// 	.finally(() => {
		// 		setTableData({ loading: false })
		// 	})
	}
	const addDeliver = () => {
		navigate('/my-order/my-delivery/add')
	}

	const goAction = (type: number, id: number) => {}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setParams((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'id',
			render: (text: string, record: any) => (
				// <AuthWrapper permissionId="/basics/role/look">
				<a onClick={() => goAction(2, record.id)}>查看</a>
				// </AuthWrapper>
			)
		},
		{
			title: '发货单号',
			dataIndex: 'id'
		},
		{
			title: '发货单状态',
			dataIndex: 'status'
		},
		{
			title: '商品数量',
			dataIndex: 'tenantId'
		},
		{
			title: '货款金额',
			dataIndex: 'status'
		},
		{
			title: '计划发货时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD') : '-'}</>
			)
		},

		{
			title: '实际发货时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD') : '-'}</>
			)
		},
		{
			title: '已发数量',
			dataIndex: 'status'
		},
		{
			title: '已签收数量',
			dataIndex: 'status'
		},
		{
			title: '未发数量',
			dataIndex: 'status'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			)
		}
	]
	return (
		<>
			<TitleBar
				label="发货单"
				style={{ justifyContent: 'flex-start', alignItems: 'center' }}
				extra={
					<Typography.Link style={{ marginLeft: 8 }} onClick={() => addDeliver()}>
						新建发货单
					</Typography.Link>
				}
			/>
			<Table
				scroll={{ x: 1300 }}
				columns={columns}
				rowKey={record => record.id}
				dataSource={tableData.data}
				loading={tableData.loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: params.size,
					current: params.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onShowSizeChange: sizeChangeHandle,
					onChange: pageChangeHandler
				}}
			/>
		</>
	)
}
