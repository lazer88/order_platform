import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import React, { useRef, useState } from '@shared/deps/react'
import { Pagination, State, TFormData, HistoryState, ProduceTaskColumns } from './interface'
import { getColumns, getSchema, pagination } from './config'
import { ReactBus } from '@/utils/common'
import { Button, Divider, Drawer, Form, Space, Table } from '@shared/deps/antd'
import { getConsultOrderDeliveryPage } from '@/api/consult/order'

import { ASSIGNBASE_PERMISSION, PRODUCE_TASK_PERMISSION } from '../config'
import RejectDrawer from '../components/reject-drawer'
import AssignBaseDrawer from '../components/assign-base-drawer'
import IssueProduceLine from '../components/issue-produce-line'
import TableConfig from '@/components/table-config'
import { getAssignBaseList, getProductionTaskList } from '@/api/produce-center/produce-plan'
import BatchIssueProduce from '../components/batch-issue-produce'
import BatchAssignBase from '../components/batch-assign-base'

type Props = {
	tabKeyName: string
}
export default function index(props: Props) {
	let { tabKeyName } = props
	console.log('tabKeyName', tabKeyName);

	let form = useRef<FormInstance>(null)
	const navigate = useNavigate()
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<ProduceTaskColumns[]>([])
	let [state, setState] = useSetState<Partial<State>>({
		loading: false,
		data: [],
		total: 0,
		pagination
	})
	const [issueOpen, setIssueOpen] = useSetState({
		open: false,
		id: 0
	})
	const [rejectOpen, setRejectOpen] = useSetState({
		open: false,
		id: 0
	})
	const [assignOpen, setAssignOpenOpen] = useSetState({
		open: false,
		id: 0
	})
	const [batchIssueOpen, setBatchIssueOpen] = useSetState<{ open: boolean, rows: ProduceTaskColumns[] }>({
		open: false,
		rows: []
	})
	const [batchAssignBaseOpen, setBatchAssignBaseOpen] = useSetState<{ open: boolean, rows: ProduceTaskColumns[] }>({
		open: false,
		rows: []
	})
	const searchBtnPage: React.FC<WidgetProps> = () => {
		const onReset = () => {
			form.current?.resetFields()
			setSelectedRowKeys([])
			setSelectedRows([])
			ReactBus.$emit('update-sub-menu', {
				tabKey: HistoryState?.tabKey,
				pagination,
				tab: {
					...HistoryState?.tab,
					[tabKeyName]: null
				}
			})
			getDataSource({ data: { pagination } })
		}
		const onSearch = (e: React.MouseEvent) => {
			e.preventDefault()
			form.current?.validateFields().then(formData => {
				ReactBus.$emit('update-sub-menu', {
					tabKey: HistoryState?.tabKey,
					pagination,
					tab: {
						...HistoryState?.tab,
						[tabKeyName]: {
							params: {
								...formData,
								...pagination,
							},
							formData,
						}
					}
				})
				getDataSource({
					params: {
						...formData,
						...pagination
					},
					data: { pagination }
				})
			})
		}
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}
	const getDataSource = useMemoizedFn((value?: Partial<{ params: object; data: object }>) => {
		const { params, data } = value ?? {}
		setState({ loading: true, ...data })
		let apiFn = tabKeyName == 'productTask' ? getProductionTaskList : getAssignBaseList
		apiFn(params ?? pagination)
			.then(({ data }) => {
				const { records, total } = data ?? {}
				// records[0].statusActionList = ['查看', '审批']
				setState({
					data: records,
					total
				})
			})
			.finally(() => {
				setState({ loading: false })
			})
	})
	const getParams = useMemoizedFn((info: Partial<{ formData: Partial<TFormData>; pagination: Pagination }>) => {
		const { formData, pagination } = info ?? {}

		const params = {
			...formData,
			...pagination
		}
		const history = {
			pagination,
			tabKey: HistoryState?.tabKey,
			tab: {
				...HistoryState?.tab,
				[tabKeyName]: {
					formData,
					pagination,
					params,
				}
			}
		}
		ReactBus.$emit('update-sub-menu', history)
		return params
	})
	const init = () => {
		ReactBus.$emit('update-sub-menu', {
			...HistoryState,
			tabKey: tabKeyName
		})
		getPageList()
	}
	// 获取数据
	const getPageList = useMemoizedFn(() => {
		const { tab } = HistoryState ?? {}
		let { formData, pagination: hisPagination, params } = tab?.[tabKeyName] ?? {}
		form.current?.setValues(formData)
		setSelectedRowKeys([])
		setSelectedRows([])
		getDataSource({ params, data: { pagination: hisPagination ?? pagination } })
	})
	const watch = {
		'#': (formData: object) => {
			const { tab } = HistoryState ?? {}
			let { pagination: hisPagination, params } = tab?.[tabKeyName] ?? {}
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				tab: {
					...tab,
					[tabKeyName]: {
						formData,
						pagination: hisPagination ?? pagination,
						params: { ...params, ...formData },
					}
				}
			})
		}
	}
	const handleMap = {
		查看: {
			key: 'check',
			permissionId: tabKeyName == 'assignbase' ? ASSIGNBASE_PERMISSION.DETAIL : PRODUCE_TASK_PERMISSION.DETAIL,
			fn: (e: ProduceTaskColumns) => see(e)
		},
		下达产线: {
			key: 'approval',
			permissionId: PRODUCE_TASK_PERMISSION.BATCH_ISSUE,
			fn: (e: ProduceTaskColumns) => {
				setIssueOpen({
					open: true,
					id: e?.id
				})
			}
		},
		指派基地: {
			key: 'approval',
			permissionId: tabKeyName == 'assignbase' ? ASSIGNBASE_PERMISSION.ASSIGNBASE : PRODUCE_TASK_PERMISSION.ASSIGN_BASE,
			fn: (e: ProduceTaskColumns) => {
				setAssignOpenOpen({
					open: true,
					id: e.id
				})
			}
		},
		驳回: {
			key: 'approval',
			permissionId: tabKeyName == 'assignbase' ? ASSIGNBASE_PERMISSION.REJECT : PRODUCE_TASK_PERMISSION.REJECT,
			fn: (e: ProduceTaskColumns) => {
				setRejectOpen({
					open: true,
					id: e.id
				})
			}
		}
	}
	const see = (e: ProduceTaskColumns) => {
		navigate('/produce-center/produce-plan/detail', {
			state: { id: e.id, orderType: e.orderType }
		})
	}
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		setSelectedRowKeys([])
		setSelectedRows([])
		const { tab } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination?.size ? page : 1, size }
		const params = getParams({ formData: tab?.[tabKeyName]?.formData, pagination })
		getDataSource({ params, data: { pagination } })
	})
	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], newSelectedRows: ProduceTaskColumns[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setSelectedRows(newSelectedRows)
	})
	// 批量下达
	const batchIssueFn = useMemoizedFn(() => {
		console.log('批量下达');
		setBatchIssueOpen({
			open: true,
			rows: selectedRows?.filter(v => v.actionList.includes('下达产线'))?.map((v, index) => ({ ...v, planTimeRequire: index === 0 }))
		})
	})
	// 批量指派基地
	const batchAssignBase = useMemoizedFn(() => {
		console.log('批量指派');
		setBatchAssignBaseOpen({
			open: true,
			rows: selectedRows?.filter(v => v.actionList.includes('指派基地'))
		})
	})
	const rowSelection = {
		selectedRowKeys,
		onChange: onSelectChange
	}
	return (
		<div>
			<FormRender
				ref={form}
				disabled={state.loading}
				schema={getSchema()}
				widgets={{ searchBtnPage }}
				watch={watch}
				onMount={init}
			/>
			<Divider style={{ marginTop: '8px', marginBottom: '16px' }} />
			<Space>
				{selectedRowKeys?.length && selectedRows?.findIndex(v => v.actionList.includes('下达产线')) > -1 ? (
					<Button type="primary" onClick={e => batchIssueFn()} style={{ marginBottom: '16px' }}>
						批量下达
					</Button>
				) : (
					<></>
				)}
				{selectedRowKeys?.length && selectedRows?.findIndex(v => v.actionList.includes('指派基地')) > -1 ? (
					<Button type="primary" onClick={e => batchAssignBase()} style={{ marginBottom: '16px' }}>
						批量指派基地
					</Button>
				) : (
					<></>
				)}
			</Space>
			<TableConfig
				columns={getColumns(handleMap, selectedRowKeys)}
				dataSource={state?.data}
				rowSelection={rowSelection}
				rowKey={record => record?.id}
				loading={state?.loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					current: state.pagination?.page,
					pageSize: state.pagination?.size,
					total: state.total,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ x: 1920 }}
			></TableConfig>
			<RejectDrawer updataPage={getPageList} rejectOpen={rejectOpen} setRejectOpen={setRejectOpen}></RejectDrawer>
			<AssignBaseDrawer
				updataPage={getPageList}
				assignOpen={assignOpen}
				setAssignOpenOpen={setAssignOpenOpen}
			></AssignBaseDrawer>
			<IssueProduceLine
				updataPage={getPageList}
				issueOpen={issueOpen}
				setIssueOpen={setIssueOpen}
			></IssueProduceLine>
			<BatchIssueProduce
				updataPage={getPageList}
				openData={batchIssueOpen}
				setOpenData={setBatchIssueOpen}
			></BatchIssueProduce>
			<BatchAssignBase
				updataPage={getPageList}
				openData={batchAssignBaseOpen}
				setOpenData={setBatchAssignBaseOpen}></BatchAssignBase>
		</div>
	)
}
