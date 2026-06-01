import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo } from '@shared/deps/react'
import { StateContext, timer, columns, TABS_CODE, TABS_LIST, BusinessSectorList } from './config'
import { Badge, Tabs, Table, Radio, Form, Input, Button, RadioChangeEvent, message, Space } from '@shared/deps/antd'
import { useMemoizedFn, useRequest, useSetState } from '@shared/deps/ahooks'
import { Columns, List, Locations, State } from './interface'
import { CN_DEFAULT, pagination as paginationDefault, tenantId } from '@/const'

import { Tab } from 'rc-tabs/es/interface'
import { getApprovalList, getTodoTaskQty } from '@/api/approval'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import Progress from './components/progress'
import DrawerMap from './components/drawer-map'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const [form] = Form.useForm()
	const { state: HistoryState } = useLocation() as Locations
	const [firstBusiness] = BusinessSectorList ?? []
	const { formData = { tabs: TABS_CODE.CREATE, businessSector: firstBusiness?.value } } = HistoryState ?? {}
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		formData,
		pagination: paginationDefault
	})

	const { actionsWidth } = state
	const isCreateStatus = useMemo(() => state.formData?.tabs === TABS_CODE.CREATE, [state.formData?.tabs])

	// 顶级Tabs切换
	const onTabsChange = useMemoizedFn((key: string) => {
		const status = void 0
		const formData = {
			...state.formData,
			tabs: key as TABS_CODE,
			businessSector: firstBusiness?.value,
			status,
			keyword: ''
		}
		const params = { ...paginationDefault, ...formData }
		const history = { formData, pagination: paginationDefault, params }
		form.resetFields()
		getTableData(params, { formData, pagination: paginationDefault }, history)
	})

	// 业务对象切换
	const onBusnessChange = useMemoizedFn((key: string) => {
		const status = void 0
		const formData = { ...state.formData, businessSector: key, status, keyword: '' }
		const params = { ...paginationDefault, ...formData }
		const history = { formData, pagination: paginationDefault, params }
		form.resetFields()
		getTableData(params, { formData, pagination: paginationDefault }, history)
	})

	// 状态切换
	const onStatusChange = useMemoizedFn((e: RadioChangeEvent) => {
		const formData = {
			...state.formData,
			status: e.target.value,
			keyword: ''
		}
		const params = {
			...paginationDefault,
			...formData
		}
		const history = { formData, pagination: paginationDefault, params }
		form.resetFields()
		getTableData(params, { formData, pagination: paginationDefault }, history)
	})

	// 缓存表单信息
	const onFormChange = async (values: { keyword: string }) => {
		const formData = { ...HistoryState?.formData, ...values }
		const history = { ...HistoryState, formData }
		ReactBus.$emit('update-sub-menu', history)
	}
	const { run: onAsyncFormChange } = useRequest(onFormChange, { debounceWait: 100, manual: true })

	// 搜索框查询
	const onSearch = () => {
		form.validateFields().then(values => {
			const formData = { ...state.formData, ...values }
			const params = { ...paginationDefault, ...formData }
			const history = { formData, pagination: paginationDefault, params }
			getTableData(params, { formData, pagination: paginationDefault }, history)
		})
	}

	const onPaginationChange = (page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const params = { ...state.formData, ...pagination }
		const history = { ...HistoryState, pagination, params }
		getTableData(params, { pagination }, history)
	}

	// 默认参数
	const paramsDefault = { ...paginationDefault, myCreated: isCreateStatus, businessSector: firstBusiness?.value }
	// 获取数据
	const getTableData = (
		props: Record<string, any> = paramsDefault,
		data: object = {},
		history: object | null = {}
	) => {
		return new Promise<Partial<Columns>[] | undefined>(resolve => {
			const { tabs = TABS_CODE.CREATE, status, b, businessSector, ...values } = props
			const state = _.omitBy(data, _.isUndefined)
			const { id: businessSectorId } = BusinessSectorList.find(item => item.value === businessSector) ?? {}
			const params = {
				myCreated: tabs === TABS_CODE.CREATE,
				status: tabs === TABS_CODE.CREATE ? status : void 0,
				isTodo: tabs === TABS_CODE.APPROVAL ? status : void 0,
				businessSectorId,
				...values
			}
			if (params.businessSectorId) {
				ReactBus.$emit('update-sub-menu', history)
				setState({ loading: true, dataSource: [], total: 0, ...state })
				getApprovalList<Partial<List> | null>(params)
					.then(({ data }) => {
						const ns = data?.records?.map(item => {
							const IS_CREATE = tabs === TABS_CODE.CREATE
							const UPDATE = IS_CREATE && item.status === 3 && item.allowReinitiate!
							return [IS_CREATE, UPDATE].map(b => (b ? 64 : 0)).reduce<number>((a, b) => a + b, 88)
						})
						const actionsWidth = ns?.length ? Math.max(...ns) : 88
						timer.clear?.()
						taskQtyInit(0).then(() => {
							taskQtyInit()
						})
						setState({ loading: false, dataSource: data?.records, actionsWidth, total: data?.total })
						resolve(data?.records)
					})
					.catch(() => {
						setState({ loading: false })
					})
			}
		})
	}

	const TABS_ITEMS: Tab[] = TABS_LIST.filter(item => item.show).map(item => {
		const count = item.value === TABS_CODE.APPROVAL ? state.task?.total : 0
		const label = (
			<Badge count={count} size="small">
				<span className="approval-top-title">
					{item.icon}
					{item.title}
				</span>
			</Badge>
		)
		const BUSINESS_ITEMS: Tab[] | undefined = BusinessSectorList?.map(citem => {
			const { label, value } = citem
			const businessKey = value?.replace(/_[a-z]/g, e => {
				return e.replaceAll('_', '')?.toLocaleUpperCase()
			})
			const count =
				item.value === TABS_CODE.APPROVAL ? state.task?.businessSectorCountMap?.[businessKey ?? ''] : 0
			const title = (
				<Badge count={count} size="small">
					<span className={style.badge_title}>{label}</span>
				</Badge>
			)
			return {
				label: title,
				disabled: state.loading,
				key: value ?? ''
			}
		})

		return {
			key: item.value,
			label,
			disabled: state.loading,
			children: (
				<>
					<Tabs
						activeKey={state.formData?.businessSector}
						items={BUSINESS_ITEMS}
						onChange={onBusnessChange}
					/>
					<Form
						className={style.form}
						form={form}
						disabled={state.loading}
						onValuesChange={onAsyncFormChange}
					>
						<Radio.Group
							className={style.status}
							value={state.formData?.status}
							disabled={state.loading}
							onChange={onStatusChange}
						>
							{item.status?.map((status, index) => {
								return (
									<Radio.Button value={status.value} key={index}>
										{status.label}
									</Radio.Button>
								)
							})}
						</Radio.Group>
						<Space.Compact style={{ width: 'auto' }}>
							<Form.Item name={'keyword'} rules={CN_DEFAULT}>
								<Input
									placeholder="输入标题或创建人进行搜索"
									maxLength={120}
									allowClear
									style={{ width: 350 }}
								/>
							</Form.Item>
							<Button type="primary" htmlType="submit" onClick={onSearch}>
								查询
							</Button>
						</Space.Compact>
					</Form>
					<Table
						rowKey={'id'}
						loading={state.loading}
						columns={columns({ actionsWidth })}
						dataSource={state.dataSource}
						scroll={{ y: 0 }}
						pagination={{
							current: state.pagination?.page,
							pageSize: state.pagination?.size,
							total: state.total,
							showSizeChanger: true,
							showQuickJumper: true,
							showTotal: total => `共 ${total} 条`,
							onChange: onPaginationChange
						}}
					/>
				</>
			)
		}
	})

	const taskQtyInit = useMemoizedFn((timeout: 0 | 1 = 1) => {
		return new Promise<void>(resolve => {
			if (timeout) {
				timer.code = setTimeout(() => {
					const list = ['click', 'mousemove', 'keydown', 'visibilitychange']
					// 等待用户交互触发轮训
					const handler = () => {
						if (document.visibilityState === 'visible') {
							list.forEach(item => {
								window.removeEventListener(item, handler)
							})
							taskQtyInit(0).then(() => {
								taskQtyInit()
							})
						}
					}
					list.forEach(item => {
						window.addEventListener(item, handler)
					})
				}, 10000)
				timer.clear = () => clearTimeout(timer.code)
			} else {
				getTodoTaskQty<{ businessSectorCountMap: Record<string, number> } | null>(tenantId)
					.then(({ data }) => {
						const { businessSectorCountMap } = data ?? {}
						const total = BusinessSectorList.reduce((total, item) => {
							const qty = businessSectorCountMap?.[item.value ?? ''] ?? 0
							return total + qty
						}, 0)
						setState({ task: { total, businessSectorCountMap } })
					})
					.finally(() => {
						resolve()
					})
			}
		})
	})

	const drawerInit = useMemoizedFn(() => {
		const {
			myCreated,
			processInstanceName,
			processInstanceId,
			businessSector,
			pagination = paginationDefault
		} = HistoryState ?? {}
		return new Promise<void>(resolve => {
			if (processInstanceName) {
				const keyword = processInstanceName
				const formData = {
					tabs: myCreated === 'true' ? TABS_CODE.CREATE : TABS_CODE.APPROVAL,
					businessSector,
					status: true
				}
				const params = {
					keyword,
					myCreated: myCreated === 'true',
					businessSector,
					isTodo: true,
					...pagination
				}
				const HistoryState = {
					formData,
					params,
					pagination
				}
				form.setFieldsValue({ keyword })
				getTableData(params, { formData, pagination }, HistoryState).then(data => {
					const taskInfo = data?.find(item => item.processInstanceId === processInstanceId)
					if (taskInfo) {
						setState({ drawer: { ...taskInfo, open: true } })
					} else {
						message.error('未找到相关数据,单据不存在或是已审批')
					}
				})
			} else {
				resolve()
			}
		})
	})

	const init = () => {
		drawerInit().then(() => {
			const { formData, pagination, params } = HistoryState ?? {}
			const { keyword } = formData ?? {}
			form.setFieldsValue({ keyword })
			getTableData(params, { formData, pagination }, HistoryState)
		})
		return () => {
			if (timer) {
				timer.clear?.()
			}
		}
	}

	useEffect(init, [])

	return (
		<StateContext.Provider value={{ ...state, firstBusinessKey: firstBusiness?.value, setStateContext: setState }}>
			<Tabs
				className={style.tabs}
				tabPosition="left"
				activeKey={state.formData?.tabs}
				items={TABS_ITEMS}
				data-content-scroll-hide-y
				onChange={onTabsChange}
			/>
			<Progress
				open={state.progress?.open}
				showProgressName={state.progress?.showProgressName}
				processInstanceId={state.progress?.processInstanceId}
				onClose={() => setState({ progress: void 0 })}
			/>
			<DrawerMap {...state.drawer} onClose={() => setState({ drawer: void 0 })} onUpdated={init} />
		</StateContext.Provider>
	)
}

export default Index
