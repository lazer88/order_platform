import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Schema } from '@/components/form-render'
import { Button, Table, Space, Modal } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import HeaderForm from '@/components/header-form'
import { showStringByLength } from '@/utils/common'
import { getChannelList, getCustomerList, getExitCustomer } from '@/api/finance/customer-wallet'
import { Item } from './choose-customer'

type state = {
	nameAllLike?: string
	customerType?: number
	codeAllLike?: string
	size: number
	page: number
}

interface Props {
	open: boolean
	getCustomerData: Function
	onClose: Function
	selectIds: string[]
}

const ChooseCustomerModal = (props: Props) => {
	const { open, getCustomerData, onClose, selectIds } = props
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1, customerType: 1 })
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [disabledIds, setDisabledIds] = useState<string[]>([]) //  禁选客户id集合
	const [tableData, setTableData] = useSetState<{
		data: Item[]
		total: 0
		loading: boolean
	}>({
		data: [],
		total: 0,
		loading: false
	})
	const formRef = useRef<any>(null)
	const [tableColumns, setTableColumns] = useState([
		{
			title: '序号',
			render: (text: string, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '网点代码',
			dataIndex: 'code',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '客户名称',
			dataIndex: 'name',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		}
	])
	const customerSchema: Schema = {
		customerType: {
			title: '客户类型',
			type: 'number',
			widget: 'select',
			placeholder: '请选择客户类型',
			default: 1,
			props: {
				options: [
					{ label: '渠道客户', value: 1 },
					{ label: '甲方客户', value: 2 }
				]
			}
		},
		codeAllLike: {
			title: '{{ formData.customerType === 1 ?"网点代码":"客户编码"  }}',
			type: 'string',
			placeholder: '{{ formData.customerType === 1 ?"请输入网点代码":"请输入客户编码"  }}',
			max: 20
		},
		nameAllLike: {
			title: '客户名称',
			type: 'string',
			placeholder: '请输入客户名称',
			max: 100
		}
	}

	useEffect(() => {
		if (open) {
			getData()
			setSelectedRowKey(selectIds)
		}
	}, [state, open])

	const getData = () => {
		console.log(state)
		const customerType = state.customerType
		if (customerType === 1) {
			const params = {
				...state
			}
			setTableData({ loading: true })
			getChannelList(params)
				.then((res: any) => {
					if (res.code == '00000') {
						setTableData({
							loading: false,
							data: res.data.records.map((i: { id: number }) => {
								return { ...i, type: i.id + '-channel' }
							}),
							total: res.data.total
						})
						const ids = res.data.records.map((i: any) => i.id)
						getDisabledIds(ids, 1)
					}
				})
				.catch(() => {
					setTableData({ loading: false })
				})
		} else if (customerType === 2) {
			const params = {
				...state
			}
			setTableData({ loading: true })
			getCustomerList(params)
				.then((res: any) => {
					if (res.code == '00000') {
						setTableData({
							loading: false,
							data: res.data.records.map((i: { id: number }) => {
								return { ...i, type: i.id + '-customer' }
							}),
							total: res.data.total
						})
						const ids = res.data.records.map((i: any) => i.id)
						getDisabledIds(ids, 2)
					}
				})
				.catch(() => {
					setTableData({ loading: false })
				})
		}
	}

	//  获取已被添加的客户id集合
	const getDisabledIds = (ids: number[], businessType: number) => {
		getExitCustomer({ businessType: businessType, businessIdList: ids }).then((res: any) => {
			if (res.code == '00000') {
				setDisabledIds([
					...res.data.map((i: number) => i + (businessType === 1 ? '-channel' : '-customer')),
					...selectIds
				])
			}
		})
	}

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

	const submit = (e: state) => {
		setState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	const reset = () => {
		resetState()
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRowKey(selectedRowKeys)
		},
		getCheckboxProps: (record: Item) => ({
			disabled: disabledIds && disabledIds.includes(record.type)
		})
	}

	const Footer = () => (
		<div style={{ display: 'flex', justifyContent: 'space-between' }}>
			<span>已选择{selectedRowKey.length}项</span>
			<Space>
				<Button type="primary" ghost onClick={() => closeModal()}>
					取消
				</Button>
				<Button type="primary" onClick={() => onConfirm()}>
					确定
				</Button>
			</Space>
		</div>
	)

	const onConfirm = () => {
		const data = tableData.data.filter((i: any) => selectedRowKey.includes(i.type))
		console.log(data)
		getCustomerData(data)
		closeModal()
	}

	const closeModal = () => {
		formRef?.current?.current?.setValues({ customerType: 1 })
		const columns = [
			{
				title: '序号',
				render: (text: string, record: Item, index: number) => <>{index + 1}</>
			},
			{
				title: '网点代码',
				dataIndex: 'code',
				render: (text: string) => <>{showStringByLength(text, 12)}</>
			},
			{
				title: '客户名称',
				dataIndex: 'name',
				render: (text: string) => <>{showStringByLength(text, 12)}</>
			}
		]
		setTableColumns(columns)
		setSelectedRowKey([])
		reset()
		onClose()
	}

	const formWatch = {
		customerType: (value: number) => {
			console.log(value)
			setState((state: state) => ({
				...state,
				customerType: value
			}))
			const columns = [
				{
					title: '序号',
					render: (text: string, record: Item, index: number) => <>{index + 1}</>
				},
				{
					title: value === 1 ? '网点代码' : '客户编码',
					dataIndex: 'code',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				},
				{
					title: '客户名称',
					dataIndex: 'name',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				}
			]
			setTableColumns(columns)
		}
	}

	return (
		<>
			<Modal open={open} title="选择客户" width={1200} footer={<Footer />} onCancel={() => closeModal()}>
				<HeaderForm
					schema={customerSchema}
					submit={(e: state) => submit(e)}
					reset={reset}
					watch={formWatch}
					ref={formRef}
				></HeaderForm>
				<Table
					columns={tableColumns}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey={record => record.type}
					pagination={{
						disabled: tableData.loading,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: state.size,
						current: state.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
				></Table>
			</Modal>
		</>
	)
}

export default ChooseCustomerModal
