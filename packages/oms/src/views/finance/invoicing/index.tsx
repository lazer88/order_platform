import React, { useMemo, useRef } from '@shared/deps/react'
import {
	Form,
	Button,
	Dropdown,
	message,
	Space,
	Typography,
	Checkbox,
	TableRowSelection,
	Modal,
	Table,
	Descriptions,
	Spin
} from '@shared/deps/antd'
import { CloudDownloadOutlined, ExclamationCircleTwoTone } from '@ant-design/icons'
import { ACTION, Columns, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { columns, dict, EXPORT_TYPE, EXPORT_TYPE_MAP, properties } from './config'
import { useCountDown } from '@/hooks'
import {
	getApplicationInvoiceExport,
	getApplicationPage,
	getInvoiceExport,
	getSubmitInfoById,
	getTableInfo,
	setDeleteInvoiceById,
	setSubmitInvoiceById
} from '@/api/finance/invoicing'
import Download from './view/download/modal'
import dayjs from '@shared/deps/dayjs'
import Template from '@/components/template'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'
import _ from '@shared/deps/lodash'
import { getBtnJurisdiction, toPrice } from '@/utils/common'
import { failColumns } from './invoice-application/create/config'
import { FailCommodityColumns } from './invoice-application/create/interface'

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
				getApplicationInvoiceExport(params).then(res => {
					try {
						const { data, headers } = res
						const blob = new Blob([data])
						const url = window.URL.createObjectURL(blob)
						const a = document.createElement('a')

						a.href = url
						a.download = `开票申请-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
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
						// {
						// 	label: EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL],
						// 	onClick: () => onApplicationStart(EXPORT_TYPE.APPROVAL),
						// 	key: 0
						// },
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							disabled: !state.application?.selectedRowKeys?.length,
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
		state.application?.selectedRowKeys?.length,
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
	const manageTableActions = [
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
					state: { ...value, path: currentPath, linkStatus: 'approval' }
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

	const applicationTableActions = [
		{
			title: ACTION.VIEW,
			key: currentPath + '/invoice-application/view',
			onClick: (record: Partial<Columns>) => {
				navigate(pathname + '/invoice-application/view', {
					state: { ...record, linkStatus: 'view' }
				})
			}
		},
		{
			title: ACTION.UPDATE,
			key: currentPath + '/invoice-application/update',
			onClick: (record: Partial<Columns>) => {
				navigate(pathname + '/invoice-application/update', {
					state: { ...record, status: 2 }
				})
			}
		},
		{
			title: ACTION.SUBMIT,
			key: currentPath + '/invoice-application/submit',
			onClick: (record: Partial<Columns>) => {
				const { id = 0 } = record
				getSubmitInfoById(id).then(({ data }) => {
					setState({ submitConfirm: { open: true, loading: false, data } })
				})
			}
		},
		{
			title: ACTION.APPROVE,
			key: currentPath + '/invoice-application/approval',
			onClick: (record: Partial<Columns>) => {
				navigate(pathname + '/invoice-application/approval', {
					state: { ...record, path: currentPath, linkStatus: 'approval' }
				})
			}
		},
		{
			title: ACTION.DOWNLOAD,
			key: currentPath + '/invoice-application/download',
			onClick: (record: Partial<Columns>) => {
				const { id } = record
				setState({ download: { id, open: true } })
			}
		},
		{
			title: ACTION.PROGRESS,
			key: currentPath + '/invoice-application/progress',
			onClick: (record: Partial<Columns>) => {
				setState({ progress: { open: true, id: record.processInstanceId } })
			}
		},
		{
			title: ACTION.DELETE,
			type: 'danger',
			key: currentPath + '/invoice-application/delete',
			onClick: (record: Partial<Columns>) => {
				setState({ deleteConfirm: { open: true, id: record.id } })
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

	const onSubmitInvoiceHandler = useMemoizedFn(() => {
		setState({ submitConfirm: { ...state.submitConfirm, submit: true } })
		setSubmitInvoiceById(state.submitConfirm?.data?.id ?? 0)
			.then(({ data }) => {
				const { failCommodityList, msg, result } = data
				if (result) {
					message.success(`提交开票申请单成功`)
					applicationFormRef.current?.tableInit()
				} else {
					const commodityList = failCommodityList?.map(
						(item: Partial<FailCommodityColumns>, index: number) => {
							return {
								...item,
								key: index
							}
						}
					)
					setState({ fail: { open: true, msg, commodityList } })
				}
				setState({ submitConfirm: { open: false } })
			})
			.catch(err => {
				const { msg, popupType } = err
				if (popupType === 2) {
					setState({
						submitConfirm: { ...state.submitConfirm, open: false, submit: false },
						fail: { open: true, msg }
					})
				} else {
					setState({ submitConfirm: { ...state.submitConfirm, submit: false } })
				}
			})
	})

	const onDeleteInvoiceHandler = useMemoizedFn(() => {
		setState({ deleteConfirm: { ...state.deleteConfirm, loading: true } })
		setDeleteInvoiceById(state.deleteConfirm?.id ?? 0)
			.then(({ data }) => {
				const { failCommodityList, msg, result } = data
				if (result) {
					message.success(`删除开票申请单成功`)
					applicationFormRef.current?.tableInit()
				} else {
					const commodityList = failCommodityList?.map(
						(item: Partial<FailCommodityColumns>, index: number) => {
							return {
								...item,
								key: index
							}
						}
					)
					setState({ fail: { open: true, msg, commodityList } })
				}
				setState({ deleteConfirm: { open: false } })
			})
			.catch(() => {
				setState({ deleteConfirm: { ...state.deleteConfirm, loading: false } })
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
					columns: columns({ actions: manageTableActions }),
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
					columns: columns({ actions: applicationTableActions }),
					onRequest: onApplicationRequest,
					onQueryChange: onApplicationQueryChange,
					scroll: {
						x: 3500
					},
					key: currentPath + '/invoice-application'
				}
			].filter(item => getBtnJurisdiction(item.key))
		}
	}, [
		manageActions,
		applicationActions,
		manageDependencies,
		applicationDependencies,
		rowManageSelection,
		rowApplicationSelection
	])

	return (
		<>
			<TableRender tabs={tabs} />
			<Modal
				title="提交确认"
				open={state.submitConfirm?.open}
				width={460}
				onCancel={() => setState({ submitConfirm: { open: false } })}
				okButtonProps={{
					loading: state.submitConfirm?.loading || state.submitConfirm?.submit,
					style: { marginLeft: 16 }
				}}
				onOk={onSubmitInvoiceHandler}
			>
				<Spin spinning={state.submitConfirm?.loading}>
					<Space direction="vertical" size={24}>
						<Space direction="vertical" size={8}>
							<Typography.Text strong style={{ paddingLeft: 22 }}>
								开票申请
							</Typography.Text>
							<Typography.Text type="secondary" style={{ paddingLeft: 22 }}>
								提交后不可修改
							</Typography.Text>
							<Space>
								<ExclamationCircleTwoTone twoToneColor={'red'} />
								<Typography.Text type="danger">请确认，是否继续？</Typography.Text>
							</Space>
						</Space>
						<Descriptions
							column={1}
							labelStyle={{ width: 170, justifyContent: 'flex-end', fontWeight: 'bold', color: '#999' }}
						>
							<Descriptions.Item label="发票类型">
								{dict.finance_invoice_type?.[state.submitConfirm?.data?.type ?? '']}
							</Descriptions.Item>
							<Descriptions.Item label="发票抬头">
								{state.submitConfirm?.data?.invoiceTitle}
							</Descriptions.Item>
							<Descriptions.Item label="纳税人识别号">
								{state.submitConfirm?.data?.taxpayerCode}
							</Descriptions.Item>
							<Descriptions.Item label="开户银行">
								{dict.global_bank?.[state.submitConfirm?.data?.depositBank ?? '']}
							</Descriptions.Item>
							<Descriptions.Item label="所属支行">
								{state.submitConfirm?.data?.branchBank}
							</Descriptions.Item>
							<Descriptions.Item label="银行账号">
								{state.submitConfirm?.data?.bankAccount}
							</Descriptions.Item>
							<Descriptions.Item label="开票金额">
								<Typography.Text type="warning" strong>
									¥{toPrice(state.submitConfirm?.data?.amount ?? 0)}
								</Typography.Text>
							</Descriptions.Item>
						</Descriptions>
					</Space>
				</Spin>
			</Modal>
			<Modal
				title="操作失败"
				open={state.fail?.open}
				width={(state.fail?.commodityList?.length ?? 0) !== 0 ? 1000 : void 0}
				onCancel={() => setState({ fail: { open: false } })}
				onOk={() => setState({ fail: { open: false } })}
			>
				<Space direction="vertical" size={16} style={{ width: '100%' }}>
					<Space direction="vertical">
						<Typography.Text strong style={{ paddingLeft: 22 }}>
							提交开票申请
						</Typography.Text>
						<Typography.Text type="secondary" style={{ paddingLeft: 22 }}>
							{state.fail?.msg}
						</Typography.Text>
						<Space>
							<ExclamationCircleTwoTone twoToneColor={'red'} />
							<Typography.Text type="danger">操作失败、请检查！</Typography.Text>
						</Space>
					</Space>
					<Template open={(state.fail?.commodityList?.length ?? 0) !== 0}>
						<Table columns={failColumns} dataSource={state.fail?.commodityList} pagination={false} />
					</Template>
				</Space>
			</Modal>
			<Modal
				title="删除确认"
				open={state.deleteConfirm?.open}
				width={360}
				onCancel={() => setState({ deleteConfirm: { open: false } })}
				okButtonProps={{
					ghost: true,
					danger: true,
					loading: state.deleteConfirm?.submit,
					style: { marginLeft: 16 }
				}}
				onOk={onDeleteInvoiceHandler}
			>
				<Space direction="vertical" size={8}>
					<Typography.Text strong style={{ paddingLeft: 22 }}>
						开票申请
					</Typography.Text>
					<Typography.Text type="secondary" style={{ paddingLeft: 22 }}>
						删除后，数据不可恢复，
					</Typography.Text>
					<Space>
						<ExclamationCircleTwoTone twoToneColor={'red'} />
						<Typography.Text type="danger">请确认，是否继续？</Typography.Text>
					</Space>
				</Space>
			</Modal>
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
