import React, { useEffect } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Schema } from '@/components/form-render'
import { Typography, Button, Table, Space, Popover } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import HeaderForm from '@/components/header-form'
import View from './components/view-drawer'
import ConfigModal from './components/config-drawer'
import { getDictInfo, showStringByLength } from '@/utils/common'
import { getWalletList } from '@/api/finance/customer-wallet'
import dayjs from '@shared/deps/dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import type { ColumnsType } from '@shared/deps/antd'
import { STRUCTURE } from '@/utils/dict.handler'

type state = {
	customerName?: string
	availableAccountTypeList?: number[]
	size: number
	page: number
}

interface Item {
	id: number
	customerName: string
	availableAccountTypeList: string[]
	openedAccountTypeList: number[]
	createdByName: string
	updatedByName: string
	updatedTime: number
}

const dict = await getDictInfo('finance_wallet_account_type,finance_wallet_terminal_type', false, STRUCTURE.OBJECT_MAP)

const Index = () => {
	const navigate = useNavigate()
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const [viewModal, setViewModal] = useSetState<{ open: boolean; id: number }>({ open: false, id: 0 })
	const [configModal, setConfigModal] = useSetState<{
		open: boolean
		customerName: string
		availableAccountTypeList: string[]
		openedAccountTypeList: number[]
		id: number
	}>({
		open: false,
		customerName: '',
		availableAccountTypeList: [],
		openedAccountTypeList: [],
		id: 0
	})
	const [tableData, setTableData] = useSetState<{ data: Item[]; total: number; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})

	const walletSchema: Schema = {
		customerName: {
			title: '客户名称',
			type: 'string',
			max: 100,
			placeholder: '请输入客户名称'
		},
		availableAccountTypeList: {
			title: '可开账户',
			type: 'array',
			widget: 'select',
			placeholder: '请选择可开账户',
			props: {
				mode: 'multiple',
				options: dict.map.finance_wallet_account_type
			}
		}
	}

	const tabColumns: ColumnsType<Item> = [
		{
			title: '序号',
			fixed: 'left',
			width: 80,
			render: (text: string, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			fixed: 'left',
			width: 150,
			render: (text: string, record: Item) => (
				<Space>
					<AuthWrapper permissionId={'/finance/wallet/view'}>
						<Typography.Link
							onClick={() => setViewModal({ open: true, id: record.id })}
							style={{ paddingRight: '8px' }}
						>
							查看
						</Typography.Link>
					</AuthWrapper>
					<AuthWrapper permissionId={'/finance/wallet/config'}>
						<Typography.Link
							onClick={() => {
								console.log('record', record)

								setConfigModal({
									open: true,
									customerName: record.customerName,
									availableAccountTypeList: record.availableAccountTypeList.map(v => v.toString()),
									openedAccountTypeList: record.openedAccountTypeList,
									id: record.id
								})
							}}
						>
							配置
						</Typography.Link>
					</AuthWrapper>
				</Space>
			)
		},
		{
			title: '客户编码/网点代码',
			dataIndex: 'customerCode',
			ellipsis: {
				showTitle: false
			},
			// render: (text: string) => <>{showStringByLength(text, 12)}</>
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			ellipsis: {
				showTitle: false
			},
			// render: (text: string) => <>{showStringByLength(text, 12)}</>
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '可开账户',
			dataIndex: 'availableAccountTypeList',
			ellipsis: {
				showTitle: false
			},
			render: (text: string[]) => {
				const context = text.map((i: string) => {
					return dict.finance_wallet_account_type[i]
				})
				return (
					<Popover content={context.join(',')} placement="topLeft">
						{context.join(',')}
					</Popover>
				)
			}
		},
		{
			title: '已开账户',
			dataIndex: 'openedAccountTypeList',
			ellipsis: {
				showTitle: false
			},
			render: (text: string[]) => {
				const context = text.map((i: string) => {
					return dict.finance_wallet_account_type[i]
				})
				return (
					<Popover content={context.join(',')} placement="topLeft">
						{context.join(',')}
					</Popover>
				)
			}
		},
		{
			title: '创建人',
			dataIndex: 'createdByName',
			ellipsis: {
				showTitle: false
			},
			// render: (text: string) => <>{showStringByLength(text, 5)}</>
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '更新人',
			dataIndex: 'updatedByName',
			// render: (text: string) => <>{showStringByLength(text, 5)}</>
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '更新时间',
			dataIndex: 'updatedTime',
			render: (text: string) => <>{dayjs(text).format('YYYY-MM-DD HH:mm:ss')}</>
		}
	]

	useEffect(() => {
		getData()
	}, [state])

	const getData = () => {
		setTableData({ loading: true })
		getWalletList({ ...state })
			.then((res: any) => {
				if (res.code == '00000') {
					setTableData({ data: res.data.records, total: res.data.total, loading: false })
				}
			})
			.catch(() => {
				setTableData({ loading: false })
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

	const reset = () => {
		resetState()
	}

	const submit = (e: state) => {
		setState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	const add = () => {
		navigate(toAdminPath('/finance/wallet/add'))
	}

	return (
		<>
			<HeaderForm schema={walletSchema} submit={(e: state) => submit(e)} reset={reset}></HeaderForm>
			<AuthWrapper permissionId={'/finance/wallet/add'}>
				<div style={{ marginBottom: 16 }}>
					<Button type="primary" onClick={add}>
						<PlusOutlined />
						新增
					</Button>
				</div>
			</AuthWrapper>
			<Table
				columns={tabColumns}
				scroll={{ x: 1600 }}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey={record => record.id}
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
			></Table>
			<View {...viewModal} getData={getData} onClose={() => setViewModal({ open: false, id: 0 })} dict={dict} />
			<ConfigModal
				{...configModal}
				onClose={() => setConfigModal({ open: false })}
				dict={dict}
				getList={getData}
			/>
		</>
	)
}

export default Index
