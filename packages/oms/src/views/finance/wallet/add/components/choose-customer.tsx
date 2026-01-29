import React, { useEffect, useState, useImperativeHandle } from '@shared/deps/react'
import { Typography, Button, Table, Form, Space } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import ChooseCustomerModal from './choose-customer-modal'
import modules from './choose-customer.module.scss'
import { showStringByLength } from '@/utils/common'
import reactBus from '@/utils/react-bus'

type state = {
	size: number
	page: number
}

export interface Item {
	name: string
	id: number
	customerCode: string
	type: string
}

interface Props {
	formRef: any
	chooseData: any
}

const ChooseCustomer = (props: Props) => {
	const { formRef, chooseData } = props
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [tableData, setTableData] = useSetState<{ data: Item[]; total: number; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const [openCustomer, setOpenCustomer] = useState<boolean>(false)

	const columns = [
		{
			title: '序号',
			render: (text: string, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (text: string, record: Item) => (
				<Typography.Link style={{ color: 'red' }} onClick={() => onDelete(record)}>
					删除
				</Typography.Link>
			)
		},
		{
			title: '客户编码/网点代码',
			dataIndex: 'code',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '客户名称',
			dataIndex: 'name',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		}
	]

	useEffect(() => {
		if (chooseData.length > 0) {
			setTableData({ data: chooseData, total: chooseData.length })
		}
	}, [chooseData])

	const sizeChangeHandle = (page: number, size: number) => {
		setState((state: state) => ({
			...state,
			page,
			size
		}))
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setState((state: state) => ({
			...state,
			page
		}))
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: Item[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}

	//  删除
	const onDelete = (record: Item) => {
		const newData = tableData.data.filter((i: Item) => i.type != record.type)
		setTableData({ data: newData, total: newData.length })
	}

	//  批量删除
	const batchDel = () => {
		const newData = tableData.data.filter((i: Item) => !selectedRowKey.includes(i.type))
		setTableData({ data: newData, total: newData.length })
		setSelectedRowKey([])
	}

	const getCustomerData = (data: Item[]) => {
		const oldData = tableData.data
		const keyArr = oldData.map(i => i.type)
		const newData = data.filter(i => !keyArr.includes(i.type))
		setTableData({ data: [...newData, ...oldData], total: data.length })
	}

	useImperativeHandle(formRef, () => tableData)

	return (
		<>
			<Form name="step1" ref={formRef}>
				<div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
					<Space>
						<Button type="primary" onClick={() => setOpenCustomer(true)}>
							选择客户
						</Button>
						{selectedRowKey.length > 0 && (
							<Button style={{ borderColor: 'red', color: 'red' }} onClick={batchDel}>
								批量删除
							</Button>
						)}
					</Space>
					<span>已选择{selectedRowKey.length}项</span>
				</div>
				<Table
					columns={columns}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey={record => record.type}
					pagination={{
						disabled: tableData.loading,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: state.size,
						current: state.page,
						total: tableData.data.length,
						showTotal: () => `共 ${tableData.data.length} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
				></Table>
				<div className={modules['bottom-bth']}>
					<Space>
						<Button onClick={() => reactBus.$emit('closeCurrentPage', { to: '/finance/wallet' })} type="primary" ghost>
							取消
						</Button>
						<Button type="primary" htmlType="submit" disabled={tableData.data.length == 0}>
							下一步
						</Button>
					</Space>
				</div>
			</Form>
			<ChooseCustomerModal
				open={openCustomer}
				getCustomerData={getCustomerData}
				onClose={() => setOpenCustomer(false)}
				selectIds={tableData.data.map((i: Item) => i.type)}
			/>
		</>
	)
}

export default ChooseCustomer
