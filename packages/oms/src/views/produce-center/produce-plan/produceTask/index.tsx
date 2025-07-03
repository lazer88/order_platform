import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import React, { useRef, useState } from '@shared/deps/react'
import { Pagination, State, TFormData, HistoryState, Columns } from './interface'
import { getColumns, getSchema, pagination } from './config'
import { ReactBus } from '@/utils'
import { Button, Divider, Drawer, Form, Table } from '@shared/deps/antd'
import { getConsultOrderDeliveryPage } from '@/api/consult/order'
import { useLocation, useNavigate } from 'react-router-dom'
import { PRODUCE_TASK_PERMISSION } from '../config'
import RejectDrawer from '../components/reject-drawer'
import AssignBaseDrawer from '../components/assign-base-drawer'
import IssueProduceLine from '../components/issue-produce-line'
import TableConfig from '@/components/table-config'
import { getProductionTaskList } from '@/api/produce-center/produce-plan'
export default function index() {
	let form = useRef<FormInstance>(null)
	const navigate = useNavigate()
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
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

	const searchBtnPage: React.FC<WidgetProps> = () => {
		const onReset = () => {
			form.current?.resetFields()
			ReactBus.$emit('update-sub-menu', {
				tabKey: HistoryState?.tabKey,
				pagination,
				tab: {
					...HistoryState?.tab,
					productTask: null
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
						productTask: {
							params: {
								...formData,
								...pagination
							},
							formData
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
		getProductionTaskList(params ?? pagination)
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
				productTask: {
					formData,
					pagination,
					params
				}
			}
		}
		ReactBus.$emit('update-sub-menu', history)
		return params
	})
	const init = () => {
		ReactBus.$emit('update-sub-menu', {
			...HistoryState,
			tabKey: 'productTask'
		})
		getPageList()
	}
	// 获取数据
	const getPageList = useMemoizedFn(() => {
		const { tab } = HistoryState ?? {}
		let { formData, pagination: hisPagination, params } = tab?.productTask ?? {}
		form.current?.setValues(formData)
		setSelectedRowKeys([])
		setSelectedRows([])
		getDataSource({ params, data: { pagination: hisPagination ?? pagination } })
	})
	const watch = {
		'#': (formData: object) => {
			const { tab } = HistoryState ?? {}
			let { pagination: hisPagination, params } = tab?.productTask ?? {}
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				tab: {
					...tab,
					productTask: {
						formData,
						pagination: hisPagination ?? pagination,
						params: { ...params, ...formData }
					}
				}
			})
		}
	}
	const handleMap = {
		查看: {
			key: 'check',
			permissionId: PRODUCE_TASK_PERMISSION.DETAIL,
			fn: (e: Columns) => see(e)
		},
		下达产线: {
			key: 'approval',
			permissionId: PRODUCE_TASK_PERMISSION.BATCH_ISSUE,
			fn: (e: Columns) => {
				setIssueOpen({
					open: true,
					id: e?.id
				})
			}
		},
		指派基地: {
			key: 'approval',
			permissionId: PRODUCE_TASK_PERMISSION.ASSIGN_BASE,
			fn: (e: Columns) => {
				setAssignOpenOpen({
					open: true,
					id: e.id
				})
			}
		},
		驳回: {
			key: 'approval',
			permissionId: PRODUCE_TASK_PERMISSION.REJECT,
			fn: (e: Columns) => {
				setRejectOpen({
					open: true,
					id: e.id
				})
			}
		}
	}
	const see = (e: Columns) => {
		navigate(`/admin/produce-center/produce-plan/detail`, {
			state: { id: e.id, orderType: e.orderType }
		})
	}
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		setSelectedRowKeys([])
		setSelectedRows([])
		const { tab } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination?.size ? page : 1, size }
		const params = getParams({ formData: tab?.productTask?.formData, pagination })
		getDataSource({ params, data: { pagination } })
	})
	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], newSelectedRows: Columns[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setSelectedRows(newSelectedRows)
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
			{/* {selectedRowKeys?.length ? (
				<Button type="primary" style={{ marginBottom: '16px' }}>
					批量下达
				</Button>
			) : (
				<></>
			)} */}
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
		</div>
	)
}
