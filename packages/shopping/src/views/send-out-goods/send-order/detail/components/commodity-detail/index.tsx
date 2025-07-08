import { useState, useEffect, useMemo } from '@shared/deps/react'
import { Typography, Table, Input, InputNumber, Form, Popconfirm } from '@shared/deps/antd'
import { useSetState, useResetState } from '@shared/deps/ahooks'

import TitleBar from '@/components/title-bar'
// import { roleList } from '@/api/system/product-line'
const { Text } = Typography

type Data = {
	loading: boolean
	data: any[]
	total: number
}
export default function index() {
	const [form] = Form.useForm()
	const [edit, setEdit] = useState(false)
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
		setEdit(false)
	}, [])
	const init = () => {
		setTableData({ loading: false })
		const obj = {
			page: 1,
			size: 10
		}
		// roleList(obj)
		// 	.then((res: any) => {
		// 		const { code, data, total } = res
		// 		if (code === '00000') {
		// 			setTableData({
		// 				loading: false,
		// 				data,
		// 				total
		// 			})
		// 		}
		// 	})
		// 	.finally(() => {
		// 		setTableData({ loading: false })
		// 	})
	}
	const goSave = () => {
		form.validateFields()
		form?.validateFields().then(obj => {
			form.resetFields()
			// const obj = form.getFieldsValue()
			let arr = []
			for (const [key, value] of Object.entries(obj)) {
				let val: any = value
				let item = {
					id: key,
					...val
				}
				arr.push(item)
			}
			console.log(arr, 'arr')
			setEdit(false)
			init()
		})
	}

	const handleDel = (record: any) => {
		console.log('goDel')
	}
	const columns = (edit: boolean) => [
		{
			title: '操作',
			dataIndex: 'operation',
			width: 100,
			render: (text: string, record: any, index: number) => (
				<Popconfirm title="请确认是否删除?" onConfirm={() => handleDel(record.key)}>
					<a>删除{record.id}</a>
				</Popconfirm>
			)
		},
		{
			title: '商品型号',
			dataIndex: 'name'
		},
		{
			title: '数量',
			dataIndex: 'tenantId',
			render: (text: string, record: any, index: number) => (
				<>
					{edit ? (
						<>
							<Form.Item
								key={+new Date()}
								name={[record.id, 'tenantId']}
								initialValue={text}
								rules={[
									{ required: true, message: '请输入数量' },
									{
										validator: async (_: any, value: string) => {
											if (/[^0-9]/.test(value)) {
												throw new Error('请输入数字')
											} else if (value && +value == 0) {
												throw new Error('最低数量不能小于1')
											}
										}
									}
								]}
							>
								<Input style={{ width: '80px' }}></Input>
							</Form.Item>
							<Form.Item shouldUpdate>
								{() => {
									return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
								}}
							</Form.Item>
						</>
					) : (
						text
					)}
				</>
			)
		},
		{
			title: '已申请发货数量',
			dataIndex: 'tenantId'
		},
		{
			title: '已发货数量',
			dataIndex: 'tenantId'
		},
		{
			title: '已签收数量',
			dataIndex: 'status'
		},
		{
			title: '未申请发货',
			dataIndex: 'status'
		}
	]
	const tabColumns = useMemo(
		() => (edit ? columns(edit) : columns(edit).filter(i => i.dataIndex !== 'operation')),
		[edit]
	)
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
	return (
		<>
			{/* <TitleBar label="商品明细" /> */}
			<TitleBar
				label="商品明细"
				style={{ justifyContent: 'flex-start', alignItems: 'center' }}
				extra={
					tableData.data?.length > 0 ? (
						!edit ? (
							<Typography.Link style={{ marginLeft: 8 }} onClick={() => setEdit(true)}>
								编辑
							</Typography.Link>
						) : (
							<Typography.Link style={{ marginLeft: 8 }} onClick={() => goSave()}>
								完成
							</Typography.Link>
						)
					) : undefined
				}
			/>

			<Form form={form} component={false}>
				<Table
					columns={tabColumns}
					rowKey={record => record.id}
					dataSource={tableData.data}
					loading={tableData.loading}
					pagination={{
						disabled: edit,
						showQuickJumper: true,
						pageSize: params.size,
						current: params.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
					summary={() => {
						let mount = 0
						let applyMount = 0
						let totalDealer = 0

						tableData.data.forEach((item: any) => {
							mount += +item.id
							applyMount += +item.status
							// totalDealer += +item.dealerTotalPickUpGoodPrice
						})
						return (
							<Table.Summary>
								<Table.Summary.Row>
									<Table.Summary.Cell index={0}>合计</Table.Summary.Cell>
									<Table.Summary.Cell index={1}>
										{tableData.data.length > 0 && <Text>{mount}</Text>}
									</Table.Summary.Cell>
									<Table.Summary.Cell index={2}>
										{tableData.data.length > 0 && <Text>{applyMount}</Text>}
									</Table.Summary.Cell>
									<Table.Summary.Cell index={3}>
										{tableData.data.length > 0 && <Text>{applyMount}</Text>}
									</Table.Summary.Cell>
									<Table.Summary.Cell index={4}>
										{tableData.data.length > 0 && <Text>{applyMount}</Text>}
									</Table.Summary.Cell>
									<Table.Summary.Cell index={5}>
										{tableData.data.length > 0 && <Text>{applyMount}</Text>}
									</Table.Summary.Cell>
								</Table.Summary.Row>
							</Table.Summary>
						)
					}}
				/>
			</Form>
		</>
	)
}
