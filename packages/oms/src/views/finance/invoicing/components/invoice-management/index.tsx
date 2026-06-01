import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useMemo, useRef } from '@shared/deps/react'
import { Form, Button, Dropdown, message, Space, Typography, Checkbox } from '@shared/deps/antd'
import { CloudDownloadOutlined } from '@ant-design/icons'
import { ACTION, Columns, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import { stripAdminPath } from '@/const'
import { columns, EXPORT_TYPE, EXPORT_TYPE_MAP, properties } from './config'
import { useCountDown } from '@/hooks'
import { getInvoiceExport, getTableInfo } from '@/api/finance/invoicing'
import Download from '../../view/download/modal'
import dayjs from '@shared/deps/dayjs'
import Template from '@/components/template'
import TableRender, { TableRefProps } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const form = useRef<TableRefProps>(null)
	const { pathname } = useLocation()
	const navigate = useNavigate()
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})

	const onExport = useMemoizedFn((exportType: 1 | 2, invoiceApplicationIds?: React.Key[]) => {
		return new Promise<void>((resolve, reject) => {
			if (state.total) {
				const formData = form.current?.getParams()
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

	const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

	const currentPath = useMemo(() => pathname, [pathname])

	const EXPORT_CONTENT = useMemo(() => {
		return (
			<Dropdown
				disabled={disabled}
				menu={{
					items: [
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL],
							onClick: () => onStart(EXPORT_TYPE.APPROVAL),
							key: 0
						},
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							disabled: (state.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => onStart(EXPORT_TYPE.PART, state.selectedRowKeys),
							key: 1
						},
						{ label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL], onClick: () => onStart(EXPORT_TYPE.ALL), key: 2 }
					]
				}}
			>
				<Button type="primary" icon={<CloudDownloadOutlined />} loading={loading || state.loading}>
					导出
					{timeRemain}
				</Button>
			</Dropdown>
		)
	}, [state.selectedRowKeys, timeRemain, loading, disabled, state.loading])

	const actions = useMemo(() => {
		return [
			{
				type: 'html',
				src: currentPath + '/export',
				children: EXPORT_CONTENT
			},
			{
				type: 'primary',
				src: currentPath + '/create',
				children: '新增',
				onClick() {
					navigate(pathname + '/create')
				}
			}
		]
	}, [EXPORT_CONTENT])

	const dependencies = useMemo(() => {
		return (
			<Space>
				<Template open={!!state.selectedRowKeys?.length}>
					已选择 <Typography.Link>{state.selectedRowKeys?.length} </Typography.Link>项
				</Template>
				<Form.Item name={'isMyApproval'} valuePropName="checked" initialValue={true}>
					<Checkbox>仅看{EXPORT_TYPE_MAP[EXPORT_TYPE.APPROVAL]}</Checkbox>
				</Form.Item>
			</Space>
		)
	}, [state.selectedRowKeys])

	// 操作按钮
	const tableActions = [
		{
			title: ACTION.VIEW,
			key: currentPath + '/view',
			onClick: (value: Partial<Columns>) => {
				navigate(pathname + '/view', {
					state: { ...value, linkStatus: 'view' }
				})
			}
		},
		{
			title: ACTION.APPROVE,
			key: currentPath + '/approval',
			onClick: (value: Partial<Columns>) => {
				navigate(pathname + '/approval', {
					state: { ...value, linkStatus: 'approval' }
				})
			}
		},
		{
			title: ACTION.DOWNLOAD,
			key: currentPath + '/download',
			onClick: (value: Partial<Columns>) => {
				const { id } = value
				setState({ download: { id, open: true } })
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

	const onQueryChange = useMemoizedFn(() => {
		setState({ selectedRowKeys: [] })
	})

	const onRequest = useMemoizedFn((formData?: Partial<{ invoiceDate: number[] }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { invoiceDate, ...values } = formData ?? {}
			const [invoiceDateStart, invoiceDateEnd] = invoiceDate ?? []
			const params = _.assign(values, {
				invoiceDateStart,
				invoiceDateEnd
			})
			setState({ loading: true })
			getTableInfo(params)
				.then(({ data }) => {
					setState({ total: data.total })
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
				columns={columns({ actions: tableActions })}
				scroll={{ x: 2950 }}
				onQueryChange={onQueryChange}
				onRequest={onRequest}
			/>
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
