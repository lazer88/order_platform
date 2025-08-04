import { getAddCustomer, getDelCustomer } from '@/api/finance/price-list'
import HeaderForm from '@/components/header-form'
import { CounterState } from '@/store'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'

interface Props {
	type: 'add' | 'del'
	open: boolean
	id: number
	selectedIds: number[]
	onClose: () => void
	onConfirm: Function
}

interface IHeaderState {
	channelOutletsNameAllLike?: string
	size: number
	page: number
}

interface ITableItem {
	id: number
	channelOutletsName: string
}

const ChooseCustomer: React.FC<Props> = props => {
	const { type, open, id, selectedIds, onClose, onConfirm } = props
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [tableData, setTableData] = useSetState({ data: [], loading: false, total: 0 })
	const [headerState, setHeaderState, resetHeaderState] = useResetState<IHeaderState>({ size: 10, page: 1 })
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])

	const schema: Schema = {
		channelOutletsNameAllLike: {
			title: '客户名称',
			type: 'string',
			max: 100,
			cellSpan: 2
		}
	}

	const columns: ColumnsType<ITableItem> = [
		{
			title: '序号',
			render: (text: string, record: ITableItem, index: number) => <>{index + 1}</>
		},
		{
			title: '客户名称',
			dataIndex: 'name'
		}
	]

	useEffect(() => {
		if (open) {
			setSelectedRowKey([])
			getData()
		}
	}, [headerState, open])

	const getData = () => {
		type === 'add' ? getAddData() : getDelData()
	}

	//  获取新增客户范围
	const getAddData = () => {
		setTableData({ loading: true })
		console.log(user.outletsId)
		getAddCustomer({
			...headerState,
			nameAllLike: headerState.channelOutletsNameAllLike,
			outletsId: user.outletsId
		})
			.then((res: any) => {
				if (res.code === '00000') {
					console.log(res)
					setTableData({
						data: res.data.records.map((i: { type: number }) => {
							return { ...i, type: 6 }
						}),
						loading: false,
						total: res.data.total
					})
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	//  获取删除客户范围
	const getDelData = () => {
		setTableData({ loading: true })
		getDelCustomer({ ...headerState, priceId: id })
			.then((res: any) => {
				if (res.code === '00000') {
					console.log(res)
					setTableData({
						data: res.data.records.map((i: { type: number; channelOutletsName: string }) => {
							return { ...i, type: 7, name: i.channelOutletsName }
						}),
						loading: false,
						total: res.data.total
					})
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	//  分页
	const sizeChangeHandle = (page: number, size: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page,
			size
		}))
	}

	//  分页
	const pageChangeHandler = (page: number, pageSize: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page
		}))
	}

	//  重置列表表单
	const reset = () => {
		setSelectedRowKey([])
		resetHeaderState()
	}

	//  提交列表表单
	const submit = (e: IHeaderState) => {
		setHeaderState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: ITableItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		},
		getCheckboxProps: (record: any) => ({
			disabled: selectedIds && selectedIds.includes(record.id)
		})
	}

	const closeDrawer = () => {
		onClose()
	}

	const onOk = () => {
		const data = tableData.data.filter((i: { id: number }) => selectedRowKey.includes(i.id))
		onConfirm(
			data.map((i: any) => {
				return {
					...i,
					businessId: type === 'add' ? i.id : i.channelOutletsId,
					relationId: type === 'add' ? '' : i.id
				}
			})
		)
		closeDrawer()
	}

	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<span>已选择{selectedRowKey.length}项</span>
			<Space>
				<Button type="primary" ghost onClick={() => closeDrawer()}>
					取消
				</Button>
				<Button type="primary" onClick={onOk} disabled={selectedRowKey.length === 0}>
					确定
				</Button>
			</Space>
		</div>
	)

	return (
		<Modal open={open} onCancel={closeDrawer} title="选择客户" width={961} footer={<Footer />}>
			<HeaderForm schema={schema} submit={(e: IHeaderState) => submit(e)} reset={reset} />
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="id"
				rowSelection={{
					type: 'checkbox',
					...rowSelection
				}}
				pagination={{
					disabled: tableData.loading,
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: headerState.size,
					current: headerState.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onShowSizeChange: sizeChangeHandle,
					onChange: pageChangeHandler
				}}
			></Table>
		</Modal>
	)
}

export default ChooseCustomer
