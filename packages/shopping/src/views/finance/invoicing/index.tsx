import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo, useRef } from '@shared/deps/react'
import { Button, Descriptions, Dropdown, Modal, Space, Spin, Table, Typography, message } from '@shared/deps/antd'
import { ACTION, Columns, State } from './interface'
import { PlusOutlined } from '@/assets/images/icons'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { pagination, BASE_PATH, toPath, stripPath } from '@/const'

import { columns, dict, EXPORT_TYPE, properties } from './config'
import { getSubmitInvoiceInfo, getTableInfo, onSubmitInvoice, setDeleteInvoice } from '@/api/finance/invoicing'
import { CloudDownloadOutlined, ExclamationCircleTwoTone } from '@ant-design/icons'
import { toPrice } from '@/utils/common'
import { failColumns } from './create/config'
import { FailCommodityColumns } from './create/interface'
import { exportInvoicableDetailHandler, tableExportHandler } from './utils'
import InvoiceDownload from './view/download/modal'
import useCountDown from '@/hooks/use-count-down'
import TableRender, { TableRefProps, Actions } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'
import Template from '@/components/template'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const form = useRef<TableRefProps>(null)
	const { pathname } = useLocation()
	const navigate = useNavigate()
	const currentPath = useMemo(() => pathname, [pathname])
	const [state, setState] = useSetState<Partial<State>>({ loading: false })

	const onExport = (exportType: 1 | 2, invoiceApplicationIds?: React.Key[]) => {
		const formData = form.current?.getParams()
		const { invoiceDate, ...values } = formData ?? {}
		const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
		const params = _.assign(values, {
			exportType,
			invoiceApplicationIds,
			invoiceDateStart,
			invoiceDateEnd
		})
		if (!state.total) {
			message.error('暂无数据导出')
			return Promise.reject()
		}
		return tableExportHandler(params)
	}

	const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

	const onExportInvoicableDetail = useMemoizedFn(() => {
		const formData = form.current?.getParams()
		const { invoiceDate, ...values } = formData ?? {}
		const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
		const params = _.assign(values, {
			invoiceDateStart,
			invoiceDateEnd
		})
		return exportInvoicableDetailHandler(params)
	})

	const exportInvoicableDetail = useCountDown({ key: 'exportInvoicableDetail', onRequest: onExportInvoicableDetail })

	const actions: Actions = [
		{
			type: 'html',
			children: (
				<Dropdown
					disabled={disabled}
					menu={{
						items: [
							{
								label: '已选择',
								disabled: (state.selectedRowKeys?.length ?? 0) === 0,
								onClick: () => onStart(EXPORT_TYPE.PART, state.selectedRowKeys),
								key: 1
							},
							{ label: '全部', onClick: () => onStart(EXPORT_TYPE.ALL), key: 2 }
						]
					}}
				>
					<Button type="primary" icon={<CloudDownloadOutlined />} loading={loading || state.loading}>
						导出
						{timeRemain}
					</Button>
				</Dropdown>
			),
			src: currentPath + '/export'
		},
		{
			type: 'primary',
			loading: state.loading,
			icon: <PlusOutlined />,
			text: '新增',
			src: currentPath + '/create',
			onClick: () => navigate(pathname + '/create')
		},
		{
			type: 'primary',
			loading: state.loading || exportInvoicableDetail.loading,
			disabled: exportInvoicableDetail.disabled,
			icon: <CloudDownloadOutlined />,
			text: <>导出可开票明细{exportInvoicableDetail.timeRemain}</>,
			src: currentPath + '/export-invoicable-details',
			onClick: exportInvoicableDetail.onStart
		}
	]

	const dependencies = useMemo(() => {
		return (
			<Template open={!!state.selectedRowKeys?.length}>
				已选择 <Typography.Link>{state.selectedRowKeys?.length} </Typography.Link>项
			</Template>
		)
	}, [state.selectedRowKeys])

	// 操作按钮
	const tableActions = [
		{
			title: ACTION.VIEW,
			key: '/finance/invoicing/view',
			onClick: (values: Partial<Columns>) => {
				navigate('/finance/invoicing/view', { state: values })
			}
		},
		{
			title: ACTION.APPROVE,
			key: '/finance/invoicing/approval',
			onClick: (values: Partial<Columns>) => {
				const { id } = values
				navigate('/finance/invoicing/approval', {
					state: { ...values, businessKey: id, path: toPath('/finance/invoicing') }
				})
			}
		},
		{
			title: ACTION.DOWNLOAD,
			key: '/finance/invoicing/download',
			onClick: (values: Partial<Columns>) => {
				const { id } = values
				setState({ download: { id, open: true } })
			}
		},
		{
			title: ACTION.UPDATE,
			key: '/finance/invoicing/update',
			onClick: (value: Partial<Columns>) => {
				navigate('/finance/invoicing/update', {
					state: { ...value, 0: { selectedRows: [{ supplierOutletsId: value?.sellerSubject }] } }
				})
			}
		},
		{
			title: ACTION.SUBMIT,
			key: '/finance/invoicing/submit',
			onClick: (values: Partial<Columns>) => {
				setState({ submitConfirm: { open: true, loading: true } })
				getSubmitInvoiceInfo(values.id ?? 0)
					.then(({ data }) => {
						setState({ submitConfirm: { open: true, loading: false, data } })
					})
					.catch(() => {
						setState({ submitConfirm: { open: true, loading: false } })
					})
			}
		},
		{
			title: ACTION.DELETE,
			type: 'danger',
			key: '/finance/invoicing/delete',
			onClick: (values: Partial<Columns>) => {
				setState({ deleteConfirm: { open: true, id: values.id } })
			}
		},
		{
			title: ACTION.PROGRESS,
			key: currentPath + '/progress',
			onClick: (record: Partial<Columns>) => {
				setState({ progress: { open: true, id: record.processInstanceId } })
			}
		}
	] as const

	const onSubmitInvoiceHandler = useMemoizedFn(() => {
		setState({ submitConfirm: { ...state.submitConfirm, submit: true } })
		onSubmitInvoice(state.submitConfirm?.data?.id ?? 0)
			.then(({ data }) => {
				const { failCommodityList, msg, result } = data
				if (result) {
					message.success(`提交开票申请单成功`)
					form.current?.tableInit()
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
			.catch(() => {
				setState({ submitConfirm: { ...state.submitConfirm, submit: false } })
			})
	})

	const onDeleteInvoiceHandler = useMemoizedFn(() => {
		setState({ deleteConfirm: { ...state.deleteConfirm, loading: true } })
		setDeleteInvoice(state.deleteConfirm?.id ?? 0)
			.then(({ data }) => {
				const { failCommodityList, msg, result } = data
				if (result) {
					message.success(`删除开票申请单成功`)
					form.current?.tableInit()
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

	const onQueryChange = useMemoizedFn(() => {
		setState({ selectedRowKeys: [] })
	})

	const onRequest = useMemoizedFn(formData => {
		return new Promise<Partial<{ records: Partial<Columns>[]; total: number }>>((resolve, reject) => {
			const { invoiceDate, ...values } = formData
			const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
			const params = _.assign(values, {
				invoiceDateStart,
				invoiceDateEnd
			})
			setState({ loading: true })
			getTableInfo(params ?? pagination)
				.then(({ data }) => {
					const { total } = data
					setState({ total })
					resolve(data)
				})
				.catch(reject)
				.finally(() => {
					setState({ loading: false })
				})
		})
	})

	const onRowSelect = useMemoizedFn((selectedRowKeys: React.Key[]) => {
		setState({ selectedRowKeys })
	})

	return (
		<>
			<TableRender
				ref={form}
				query={{ properties }}
				actions={actions}
				dependencies={dependencies}
				rowKey={'id'}
				rowSelection={{ type: 'checkbox', selectedRowKeys: state.selectedRowKeys, onChange: onRowSelect }}
				columns={columns({ actions: tableActions, data: state.data })}
				scroll={{ x: 2900 }}
				onQueryChange={onQueryChange}
				onRequest={onRequest}
			/>
			<Modal
				title="提交确认"
				open={state.submitConfirm?.open}
				width={460}
				onCancel={() => setState({ submitConfirm: { open: false } })}
				okButtonProps={{ loading: state.submitConfirm?.loading || state.submitConfirm?.submit }}
				onOk={onSubmitInvoiceHandler}
			>
				<Spin spinning={state.submitConfirm?.loading}>
					<Space direction="vertical" style={{ rowGap: 24 }}>
						<Space direction="vertical" style={{ rowGap: 8 }}>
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
				onOk={onDeleteInvoiceHandler}
				okButtonProps={{ ghost: true, danger: true, loading: state.deleteConfirm?.submit }}
			>
				<Space direction="vertical" style={{ rowGap: 8 }}>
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
			<InvoiceDownload
				id={state.download?.id}
				open={state.download?.open}
				onCancel={() => setState({ download: { open: false } })}
			/>
			<Progress
				open={state.progress?.open}
				processInstanceId={state.progress?.id}
				onClose={() => setState({ progress: { open: false } })}
			/>
		</>
	)
}

export default Index
