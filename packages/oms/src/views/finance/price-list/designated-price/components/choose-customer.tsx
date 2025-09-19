import { getAddCustomer, getDelCustomer } from '@/api/finance/price-list'
import HeaderForm from '@/components/header-form'
import { CounterState } from '@/store'
import { FilterByName } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'

interface Props {
	type: 'add' | 'del'
	open: boolean
	id?: number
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

const defaultPage = { size: 10, page: 1 }

const ChooseCustomer: React.FC<Props> = props => {
	const { type, open, id, selectedIds, onClose, onConfirm } = props
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [tableData, setTableData] = useSetState({ data: [], loading: false, total: 0 })
	const [pagination, setPagination] = useState(defaultPage)
	const formRef = useRef<any>(null)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedData, setSelectedData] = useState<ITableItem[]>([])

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
			getData(defaultPage)
		}
	}, [open])

	const getData = useMemoizedFn((values: IHeaderState) => {
		type === 'add' ? getAddData(values) : getDelData(values)
	})

	//  获取新增客户范围
	const getAddData = useMemoizedFn((values: IHeaderState) => {
		const { channelOutletsNameAllLike } = values
		const params = {
			...values,
			nameAllLike: channelOutletsNameAllLike,
			outletsId: user.outletsId
		}
		delete params.channelOutletsNameAllLike
		setTableData({ loading: true })
		getAddCustomer(params)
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
	})

	//  获取删除客户范围
	const getDelData = useMemoizedFn((values: IHeaderState) => {
		setTableData({ loading: true })
		getDelCustomer({ ...values, priceId: id })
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
	})

	//  分页
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getData({ ...formData, size, page })
	})

	//  重置列表表单
	const reset = useMemoizedFn(() => {
		setSelectedRowKey([])
		setSelectedData([])
		formRef.current?.current?.resetFields()
		setPagination(defaultPage)
		getData(defaultPage)
	})

	//  提交列表表单
	const submit = useMemoizedFn((e: IHeaderState) => {
		setSelectedRowKey([])
		setSelectedData([])
		setPagination(defaultPage)
		getData({ ...e, ...defaultPage })
	})

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		// onChange: (selectedRowKeys: React.Key[], selectedRows: ITableItem[]) => {
		// 	setSelectedRowKey(selectedRowKeys)
		// },
		getCheckboxProps: (record: any) => ({
			disabled: selectedIds && selectedIds.includes(record.id)
		}),
		onSelect: (record: ITableItem, selected: Boolean, selectedRows: ITableItem[]) => {
			// console.log('单个变化', record, selected, selectedRows)
			let keys: React.Key[] = JSON.parse(JSON.stringify(selectedRowKey))
			let Items = JSON.parse(JSON.stringify(selectedData))
			console.log(selectedRowKey)
			console.log(selectedData)
			if (selected) {
				console.log(111)
				keys.push(record.id)
				Items.push(record)
			} else {
				let key = keys.findIndex((v: React.Key) => v == record.id)
				keys.splice(key, 1)
				Items.splice(key, 1)
			}
			console.log(Items)
			Items = FilterByName(Items, 'id')
			console.log(Items)
			setSelectedData(Items)
			console.log([...new Set(keys)])
			setSelectedRowKey([...new Set(keys)])
		},
		onSelectAll: (selected: Boolean, selectedRows: ITableItem[], changeRows: ITableItem[]) => {
			// console.log('全选变化', selected, selectedRows, changeRows)
			let keys = selectedRowKey
			let Items = selectedData

			if (selected) {
				let ids: number[] = []
				changeRows.map(v => {
					ids.push(v.id)
				})
				Items.push(...changeRows)
				keys.push(...ids)
			} else {
				let ids: number[] = []
				changeRows.map(v => ids.push(v.id))

				ids.map(v => {
					let i = keys.findIndex((val: React.Key) => val === v)
					let i2 = Items.findIndex((val: any) => val.id === v)
					if (i > -1) {
						keys.splice(i, 1)
					}
					if (i2 > -1) {
						Items.splice(i2, 1)
					}
				})
			}

			Items = FilterByName(Items, 'id')
			setSelectedData(Items)
			setSelectedRowKey([...new Set(keys)])
		}
	}

	const closeDrawer = useMemoizedFn(() => {
		onClose()
		setSelectedData([])
		setSelectedRowKey([])
		reset()
	})

	const onOk = useMemoizedFn(() => {
		// const data = tableData.data.filter((i: { id: number }) => selectedRowKey.includes(i.id))
		onConfirm(
			selectedData.map((i: any) => {
				return {
					...i,
					businessId: type === 'add' ? i.id : i.channelOutletsId,
					relationId: type === 'add' ? '' : i.id
				}
			})
		)
		closeDrawer()
	})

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
			<HeaderForm schema={schema} submit={(e: IHeaderState) => submit(e)} reset={reset} ref={formRef} />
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
					pageSize: pagination.size,
					current: pagination.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
			></Table>
		</Modal>
	)
}

export default ChooseCustomer
