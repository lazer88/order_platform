import React, { useMemo, useRef } from '@shared/deps/react'
import { Form, Button, Dropdown, message, Space, Typography, Checkbox, TableRowSelection } from '@shared/deps/antd'
import { CloudDownloadOutlined } from '@ant-design/icons'
import { ACTION, Columns, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { columns, EXPORT_TYPE, EXPORT_TYPE_MAP, properties } from './config'
import { useCountDown } from '@/hooks'
import { getApplicationPage, getInvoiceExport, getTableInfo } from '@/api/finance/invoicing'
import Download from './view/download/modal'
import dayjs from '@shared/deps/dayjs'
import Template from '@/components/template'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'
import _ from '@shared/deps/lodash'
import { getBtnJurisdiction } from '@/utils'

const Index: React.FC = () => {
	const manageFormRef = useRef<TableRefProps>(null)
	const applicationFormRef = useRef<TableRefProps>(null)
	const { pathname } = useLocation()
	const navigate = useNavigate()
	const [state, setState] = useSetState<Partial<State>>({
		manage: { loading: false, total: 0 }
	})

	const setManageState = useMemoizedFn((value: State['manage']) => {
		setState({ manage: { ...state.manage, ...value } })
	})

	const setApplicationState = useMemoizedFn((value: State['application']) => {
		setState({ application: { ...state.application, ...value } })
	})

	const onManageRowSelect = useMemoizedFn((selectedRowKeys: React.Key[]) => {
		setManageState({ selectedRowKeys })
	})

	const onApplicationRowSelect = useMemoizedFn((selectedRowKeys: React.Key[]) => {
		setApplicationState({ selectedRowKeys })
	})

	const rowManageSelection: TableRowSelection = useMemo(() => {
		return {
			type: 'checkbox',
			selectedRowKeys: state.manage?.selectedRowKeys,
			onChange: onManageRowSelect
		}
	}, [state.manage?.selectedRowKeys])

	const rowApplicationSelection: TableRowSelection = useMemo(() => {
		return {
			type: 'checkbox',
			selectedRowKeys: state.application?.selectedRowKeys,
			onChange: onApplicationRowSelect
		}
	}, [state.application?.selectedRowKeys])

	const onManageExport = useMemoizedFn((exportType: 1 | 2, invoiceApplicationIds?: React.Key[]) => {
		return new Promise<void>((resolve, reject) => {
			if (state.manage?.total) {
				const formData = manageFormRef.current?.getParams()
				const { invoiceDate, isMyApproval, ...values } = formData ?? {}
				const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
				const params = _.assign(values, {
					exportType,
					invoiceApplicationIds,
					invoiceDateStart,
					invoiceDateEnd
				})
				getInvoiceExport(params).then(res => {
					try {
						const { data, headers } = res
						const blob = new Blob([data])
						const url = window.URL.createObjectURL(blob)
						const a = document.createElement('a')

						a.href = url
						a.download = `开票管理-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
							'YYYY-MM-DD-HHmm'
						)}.xlsx`
						document.body.appendChild(a)
						a.click()
						a.remove()
						resolve()
					} catch (err) {
						message.error(`导出发生错误、请联系管理员`)
					}
				})
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	})

	const onApplicationExport = useMemoizedFn((exportType: 1 | 2, invoiceApplicationIds?: React.Key[]) => {
		return new Promise<void>((resolve, reject) => {
			if (state.manage?.total) {
				const formData = manageFormRef.current?.getParams()
				const { invoiceDate, isMyApproval, ...values } = formData ?? {}
				const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
				const params = _.assign(values, {
					exportType,
					invoiceApplicationIds,
					invoiceDateStart,
					invoiceDateEnd
				})
				getInvoiceExport(params).then(res => {
					try {
						const { data, headers } = res
						const blob = new Blob([data])
						const url = window.URL.createObjectURL(blob)
						const a = document.createElement('a')

						a.href = url
						a.download = `开票管理-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
							'YYYY-MM-DD-HHmm'
						)}.xlsx`
						document.body.appendChild(a)
						a.click()
						a.remove()
						resolve()
					} catch (err) {
						message.error(`导出发生错误、请联系管理员`)
					}
				})
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	})

	const {
		timeRemain: manageTimeRemain,
		loading: manageLoading,
		disabled: manageDisabled,
		onStart: onManageStart
	} = useCountDown({ onRequest: onManageExport })

	const {
		timeRemain: applicationTimeRemain,
		loading: applicationLoading,
		disabled: applicationDisabled,
		onStart: onApplicationStart
	} = useCountDown({ onRequest: onApplicationExport })

	const currentPath = useMemo(() => {
		return pathname.replace(/\/admin/, '')
	}, [pathname])

	const MANAGE_EXPORT_CONTENT = useMemo(() => {
		return (
			<Dropdown
				disabled={manageDisabled}
				menu={{
					items: [
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL],
							onClick: () => onManageStart(EXPORT_TYPE.APPROVAL),
							key: 0
						},
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							disabled: (state.manage?.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => onManageStart(EXPORT_TYPE.PART, state.manage?.selectedRowKeys),
							key: 1
						},
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL],
							onClick: () => onManageStart(EXPORT_TYPE.ALL),
							key: 2
						}
					]
				}}
			>
				<Button
					type="primary"
					icon={<CloudDownloadOutlined />}
					loading={manageLoading || state.manage?.loading}
				>
					导出
					{manageTimeRemain}
				</Button>
			</Dropdown>
		)
	}, [state.manage?.selectedRowKeys, manageTimeRemain, manageLoading, manageDisabled, state.manage?.loading])

	const APPLICATION_EXPORT_CONTENT = useMemo(() => {
		return (
			<Dropdown
				disabled={applicationDisabled}
				menu={{
					items: [
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL],
							onClick: () => onApplicationStart(EXPORT_TYPE.APPROVAL),
							key: 0
						},
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							disabled: (state.application?.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => onApplicationStart(EXPORT_TYPE.PART, state.application?.selectedRowKeys),
							key: 1
						},
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL],
							onClick: () => onApplicationStart(EXPORT_TYPE.ALL),
							key: 2
						}
					]
				}}
			>
				<Button
					type="primary"
					icon={<CloudDownloadOutlined />}
					loading={applicationLoading || state.application?.loading}
				>
					导出
					{applicationTimeRemain}
				</Button>
			</Dropdown>
		)
	}, [
		state.application?.selectedRowKeys,
		applicationTimeRemain,
		applicationLoading,
		applicationDisabled,
		state.application?.loading
	])

	const manageActions = useMemo(() => {
		return [
			{
				type: 'html',
				src: currentPath + '/invoice-management/export',
				children: MANAGE_EXPORT_CONTENT
			}
		]
	}, [MANAGE_EXPORT_CONTENT])

	const applicationActions = useMemo(() => {
		return [
			{
				type: 'html',
				src: currentPath + '/invoice-application/export',
				children: APPLICATION_EXPORT_CONTENT
			},
			{
				type: 'primary',
				src: currentPath + '/invoice-application/create',
				children: '新增',
				onClick() {
					navigate(pathname + '/invoice-application/create')
				}
			}
		]
	}, [APPLICATION_EXPORT_CONTENT])

	const manageDependencies = useMemo(() => {
		return (
			<Space>
				<Template open={!!state.manage?.selectedRowKeys?.length}>
					已选择 <Typography.Link>{state.manage?.selectedRowKeys?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看{EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL]}</Checkbox>
				</Form.Item>
			</Space>
		)
	}, [state.manage?.selectedRowKeys])

	const applicationDependencies = useMemo(() => {
		return (
			<Space>
				<Template open={!!state.manage?.selectedRowKeys?.length}>
					已选择 <Typography.Link>{state.manage?.selectedRowKeys?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看{EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL]}</Checkbox>
				</Form.Item>
			</Space>
		)
	}, [state.application?.selectedRowKeys])

	// 操作按钮
	const tableActions = [
		{
			title: ACTION.VIEW,
			key: currentPath + '/invoice-management/view',
			onClick: (value: Partial<Columns>) => {
				navigate(pathname + '/invoice-management/view', {
					state: { ...value, linkStatus: 'view' }
				})
			}
		},
		{
			title: ACTION.APPROVE,
			key: currentPath + '/invoice-management/approval',
			onClick: (value: Partial<Columns>) => {
				navigate(pathname + '/invoice-management/approval', {
					state: { ...value, linkStatus: 'approval' }
				})
			}
		},
		{
			title: ACTION.DOWNLOAD,
			key: currentPath + '/invoice-management/download',
			onClick: (value: Partial<Columns>) => {
				const { id } = value
				setState({ download: { id, open: true } })
			}
		},
		{
			title: ACTION.PROGRESS,
			key: currentPath + '/invoice-management/progress',
			onClick: (record: Partial<Columns>) => {
				setState({ progress: { open: true, id: record.processInstanceId } })
			}
		}
	] as const

	const onManageQueryChange = useMemoizedFn(() => {
		setManageState({ selectedRowKeys: [] })
	})

	const onApplicationQueryChange = useMemoizedFn(() => {
		setManageState({ selectedRowKeys: [] })
	})

	const onManageRequest = useMemoizedFn((formData?: Partial<{ invoiceDate: number[] }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { invoiceDate, ...values } = formData ?? {}
			const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
			const params = _.assign(values, {
				invoiceDateStart,
				invoiceDateEnd
			})
			setManageState({ loading: true })
			getTableInfo(params)
				.then(({ data }) => {
					setManageState({ total: data.total })
					resolve(data)
				})
				.catch(reject)
				.finally(() => {
					setManageState({ loading: false })
				})
		})
	})

	const onApplicationRequest = useMemoizedFn((formData?: Partial<{ invoiceDate: number[] }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { invoiceDate, ...values } = formData ?? {}
			const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
			const params = _.assign(values, {
				invoiceDateStart,
				invoiceDateEnd
			})
			setManageState({ loading: true })
			getApplicationPage(params)
				.then(({ data }) => {
					setManageState({ total: data.total })
					resolve(data)
				})
				.catch(reject)
				.finally(() => {
					setManageState({ loading: false })
				})
		})
	})

	const tabs: Partial<TabsProps> = useMemo(() => {
		return {
			items: [
				{
					ref: manageFormRef,
					label: '开票管理',
					query: {
						properties
					},
					actions: manageActions,
					dependencies: manageDependencies,
					rowSelection: rowManageSelection,
					columns: columns({ actions: tableActions }),
					onRequest: onManageRequest,
					onQueryChange: onManageQueryChange,
					scroll: {
						x: 3500
					},
					key: currentPath + '/invoice-management'
				},
				{
					ref: applicationFormRef,
					label: '开票申请',
					query: {
						properties
					},
					actions: applicationActions,
					dependencies: applicationDependencies,
					rowSelection: rowApplicationSelection,
					columns: columns({ actions: tableActions }),
					onRequest: onApplicationRequest,
					onQueryChange: onApplicationQueryChange,
					scroll: {
						x: 3500
					},
					key: currentPath + '/invoice-application'
				}
			].filter(item => getBtnJurisdiction(item.key))
		}
	}, [manageActions])

	return (
		<>
			<TableRender tabs={tabs} />
			<Download
				id={state.download?.id}
				open={state.download?.open}
				onCancel={() => setState({ download: void 0 })}
			/>
			<Progress
				open={state.progress?.open}
				processInstanceId={state.progress?.id}
				onClose={() => setState({ progress: void 0 })}
			/>
		</>
	)
}

export default Index
