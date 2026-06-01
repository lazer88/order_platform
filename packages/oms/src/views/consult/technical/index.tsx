import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useCallback, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import {
	properties,
	tabColumns,
	Columns,
	CONSULT_TECHNICAL_PERMISSION,
	defaultTime,
	State,
	EXPORT_TYPE_MAP,
	EXPORT_TYPE,
	changeSendTime,
	CONSULT_PERMISSION_PREFIX
} from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { DrawerProps } from '@/components/drawer'
import { TShowType } from '../consult-order/futures'

import { Button, Cascader, Dropdown, Form, message, Tooltip } from '@shared/deps/antd'
import { getCategoryTree } from '@/api/commodity'
import { consultTechnologyPage, getTechnologyExport, receiveOrder } from '@/api/consult/technical'
import ProductSelection from './product-selection'
import Detail from './other-technology/detail'
import Approval from './other-technology/approval'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { dict } from '@shared/src/views/consult-technology/product-selection/config'
import { eventBus, getBtnJurisdiction, ReactBus } from '@/utils/common'
import { pagination, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import AuthWrapper from '@/components/auth-wrapper'
import productRange from './components/product-range'
import dayjs from '@shared/deps/dayjs'
import { useCountDown } from '@/hooks'
import _ from '@shared/deps/lodash'
import { CloudDownloadOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import NoPer from '@/components/no-permission'

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //see 是查看，receive 是接单， approve 是审批
	loading?: boolean
	statusActionList?: string[]
}

const Index: React.FC = () => {
	const navigate: any = useNavigate()
	const form = useRef<TableRefProps>(null)
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	// const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	// const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	// const onSelect = (record: Columns, selected: boolean) => {
	// 	if (selected === true) {
	// 		setSelectedRowKeys([...selectedRowKeys, record?.id])
	// 		setSelectedRows([...selectedRows, record])
	// 	} else {
	// 		setSelectedRowKeys(selectedRowKeys.filter(item => item !== record.id))
	// 		setSelectedRows(selectedRows.filter(item => item.id !== record.id))
	// 	}
	// }
	// const onSelectAll = (selected: boolean, selectedRows: Columns[], changeRows: Columns[]) => {
	// 	if (selected === true) {
	// 		let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
	// 		setSelectedRowKeys(Array.from(new Set([...selectedRowKeys, ...newSelectedRowKeys])))
	// 		setSelectedRows(Array.from(new Set([...selectedRows, ...changeRows])))
	// 	} else {
	// 		let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
	// 		// setSelectedRowKeys([])
	// 		setSelectedRowKeys(selectedRowKeys.filter(item => !newSelectedRowKeys.includes(item)))
	// 		setSelectedRows(selectedRows.filter(item => !changeRows.includes(item)))
	// 	}
	// }
	// const rowSelection = {
	// 	selectedRowKeys,
	// 	onSelect,
	// 	onSelectAll
	// }
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
	const [projectOpen, setProjectOpen] = useSetState<{
		open: boolean
		detailId: Columns | null
		type: 'check' | 'approve' | 'receive'
	}>({
		open: false,
		detailId: null,
		type: 'check'
	})
	const [otherDrawer, setOtherDrawer] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})

	const onExport = useMemoizedFn((exportType: 1 | 2 | 3 | 4, ids?: React.Key[], orgType?: string) => {
		return new Promise<void>((resolve, reject) => {
			if (state.total) {
				if ([1, 3]?.includes(exportType) && (ids?.length ?? 0) === 0) {
					message.error('请选择需要导出的咨询单！')
					reject()
					return false
				}
				const formData = form.current?.getParams()
				console.log(formData, 'formData');

				const { applyTime, updateTime, createTime, ownerCompanyIdList, ...values } = formData ?? {}

				const [timeStart, timeEnd] = createTime ?? []
				const [updateTimeStart, updateTimeEnd] = updateTime ?? []
				const [applyTimeStart, applyTimeEnd] = applyTime ?? []
				const params = {
					...values,
					createdTimeFrom: changeSendTime(timeStart),
					createdTimeTo: changeSendTime(timeEnd),
					updatedTimeFrom: changeSendTime(updateTimeStart),
					updatedTimeTo: changeSendTime(updateTimeEnd),
					applicationTimeFrom: changeSendTime(applyTimeStart),
					applicationTimeTo: changeSendTime(applyTimeEnd),
					categoryIdList: values?.categoryIdList?.flat(),
					ownerCompanyIdList: ownerCompanyIdList?.map((e: { value: number }) => e.value),
					orgType: orgType
				}
				const param = {
					exportType,
					...([1, 3]?.includes(exportType)
						? {
							ids,
							orgType: orgType
						}
						: {
							pageQuery: params
						})
				}
				getTechnologyExport(param)
					.then(res => {
						try {
							const { data, headers } = res
							const blob = new Blob([data])
							const url = window.URL.createObjectURL(blob)
							const a = document.createElement('a')

							a.href = url
							a.download = `${[1, 2]?.includes(exportType) ? '技术咨询单' : '项目技术咨询单审批记录'}-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(
								headers?.date ?? ''
							).format('YYYY-MM-DD-HHmm')}.xlsx`
							document.body.appendChild(a)
							a.click()
							a.remove()
							resolve()
						} catch (err) {
							message.error(`导出发生错误、请联系管理员`)
							reject()
						}
					})
					.catch(() => reject())
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	})

	const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

	const { timeRemain: approvalTimeRemain, loading: approvalLoading, disabled: approvalDisabled, onStart: approvalOnStart } = useCountDown({ onRequest: onExport, key: 'approval' })

	const see = (e: Columns) => {
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'check'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 1,
				state: {
					id: e?.id,
					processInstanceId: (e?.todoTasks && e?.todoTasks[0]?.processInstanceId) || e?.processInstanceId,
					showType: 'see',
					consultType: e?.consultType,
					status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}

	const approval = (e: Columns) => {
		console.log(e)

		navigate('/consult/technical', {
			state: { id: e?.id, processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId }
		})
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'approve'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 2,
				state: {
					id: e?.id,
					processInstanceId: e?.processInstanceId
						? e?.processInstanceId
						: e?.todoTasks && e?.todoTasks[0]?.processInstanceId,
					showType: 'approve',
					consultType: e?.consultType
					// status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}
	const takeOrder = (e: Columns) => {
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'receive'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 1,
				state: {
					id: e?.id,
					processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId,
					showType: 'receive',
					consultType: e?.consultType,
					status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}
	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'check',
				permissionId: CONSULT_TECHNICAL_PERMISSION.CHECK,
				fn: (e: Columns) => see(e)
			},
			审批: {
				key: 'approval',
				permissionId: CONSULT_TECHNICAL_PERMISSION.APPROVAL,
				fn: (e: Columns) => approval(e)
			},
			接单: {
				key: 'receive',
				permissionId: CONSULT_TECHNICAL_PERMISSION.RECEIVE,
				fn: (e: Columns) => takeOrder(e)
			}
		}
	}, [])
	// 重置
	const onReset = () => {
		form?.current?.tableInit()
	}
	const onRequest = (
		key: string,	// 顶上tab 组织类型，1-销售公司 2-总部
		values: Partial<{
			applyTime: string[]; updateTime: string[]; createTime: string[]; categoryIdList: any,
			ownerCompanyIdList: {
				label?: string | undefined;
				value: number;
			}[]
		}>
	) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { applyTime, updateTime, createTime, ownerCompanyIdList, ...rest } = values
			const [timeStart, timeEnd] = createTime ?? []
			const [updateTimeStart, updateTimeEnd] = updateTime ?? []
			const [applyTimeStart, applyTimeEnd] = applyTime ?? []
			const params = {
				...rest,
				createdTimeFrom: changeSendTime(timeStart),
				createdTimeTo: changeSendTime(timeEnd),
				updatedTimeFrom: changeSendTime(updateTimeStart),
				updatedTimeTo: changeSendTime(updateTimeEnd),
				applicationTimeFrom: changeSendTime(applyTimeStart),
				applicationTimeTo: changeSendTime(applyTimeEnd),
				categoryIdList: rest?.categoryIdList?.flat(),
				orgType: key,
				ownerCompanyIdList: ownerCompanyIdList?.map(e => e.value),
			}

			if (form) {
				form?.current && form?.current?.setValueByPath && form?.current?.setValueByPath('orgType', 1)
			}
			setState({ loading: true })
			consultTechnologyPage(params)
				.then(({ data }) => {
					setState({ total: data.total })
					resolve(data)
				})
				.catch(reject)
				.finally(() => {
					setState({ loading: false })
				})
		})
	}

	// 新增
	const addValue = async () => {
		try {
			// 增加可以接单判断
			let takeArr = state?.selectedRows?.filter(v => v.status === 124)
			let res: any = await receiveOrder({ idList: takeArr?.map(v => v.id) })
			// console.log(res.data.failConsultList)
			if (res.data.failConsultList && res.data.failConsultList?.length) {
				setResultModalConfig({
					title: '接单失败',
					open: true,
					closeButtonProps: { show: false },
					contTxt: {
						title: '接单失败',
						txt: '以下咨询单接单失败',
						warn: '操作失败，请检查！',
						columns: [
							{
								title: '咨询单号',
								dataIndex: 'consultCode'
							},
							{
								title: '错误原因',
								dataIndex: 'failReason'
							}
						],
						list: res.data.failConsultList
					}
				})
			} else {
				message.success('接单成功!')
				setState({ selectedRowKeys: [], selectedRows: [] })
				// setSelectedRowKeys([])
				// setSelectedRows([])
				onReset()
				setProjectOpen({ open: false })
			}
		} catch (error) {
			console.log(error)
		}
	}

	const isHasSelect = useMemo(() => {
		const isHasSelect =
			state?.selectedRows &&
			state?.selectedRows?.findIndex(v => v?.status === 124 && v?.statusActionList?.includes('接单')) > -1
		return isHasSelect
	}, [state?.selectedRows, state?.selectedRows])

	const getExportContent = useCallback((key: string) => {
		return (
			<Dropdown
				disabled={disabled}
				placement="bottom"
				arrow={{ pointAtCenter: true }}
				menu={{
					style: { borderRadius: 4 },
					items: [
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							// disabled: (state.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => {
								onStart(EXPORT_TYPE.PART, state.selectedRowKeys, key)
							},
							key: 1
						},
						{ label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL], onClick: () => onStart(EXPORT_TYPE.ALL, undefined, key), key: 2 }
					]
				}}
			>
				<Button type="primary" loading={loading || state.loading}>
					导出
					{timeRemain}
				</Button>
			</Dropdown>
		)
	}, [state.selectedRowKeys, timeRemain, loading, disabled, state.loading, onStart])

	const getExportApprovalContent = useCallback((key: string) => {
		return (
			<Dropdown
				disabled={approvalDisabled}
				placement="bottom"
				arrow={{ pointAtCenter: true }}
				menu={{
					style: { borderRadius: 4 },
					items: [
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							// disabled: (state.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => approvalOnStart(EXPORT_TYPE.APPROVAL_PART, state.selectedRowKeys, key),
							key: 1
						},
						{ label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL], onClick: () => approvalOnStart(EXPORT_TYPE.APPROVAL_ALL, undefined, key), key: 2 }
					]
				}}
			>
				<Button type="primary" loading={approvalLoading || state.loading}>
					导出审批记录
					{approvalTimeRemain}
				</Button>
			</Dropdown>
		)
	}, [state.selectedRowKeys, approvalTimeRemain, approvalLoading, approvalDisabled, state.loading, approvalOnStart])

	const getActions = useCallback((key: string) => {
		return [
			{
				type: 'html',
				children: (
					<AuthWrapper permissionId={handleMap['接单']?.permissionId}>
						{isHasSelect ? (
							<div className="btn-page">
								<Button type="primary" className="add-btn" onClick={() => addValue()}>
									接单
								</Button>
							</div>
						) : (
							<></>
						)}
					</AuthWrapper>
				)
			},
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/export`,
				children: getExportContent(key)
			},
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/approval-export`,
				children: getExportApprovalContent(key)
			}
		]
	}, [isHasSelect, getExportContent, getExportApprovalContent])

	const onRowSelect = useMemoizedFn((selectedRowKeys: React.Key[], selectedRows: Columns[]) => {
		setState({ selectedRowKeys, selectedRows })
	})

	const [isSetDetaultTab, setIsSetDetaultTab] = useSetState({
		isSet: false,
		tabKey: '0'
	})

	const { state: historyState } = useLocation()

	const tabs: Partial<TabsProps> = useMemo(() => {
		const endItem = [
			{
				label: '销售公司咨询单',
				key: '1',
				path: 'sale-company-consult'
			},
			{
				label: '总部咨询单',
				key: '2',
				path: 'header-consult'
			}
		].filter(i => getBtnJurisdiction(`${CONSULT_PERMISSION_PREFIX}/${i.path}`))

		// 只有一个tab时，缓存里有tabKey，且与缓存的tabKey不一致时，设置为默认tab
		if(endItem?.length === 1 && historyState?.tabKey && (endItem?.[0]?.key !== historyState?.tabKey)) {
			setIsSetDetaultTab({ isSet: true, tabKey: endItem?.[0]?.key })
			eventBus.$emit('update-sub-menu', { ...historyState, tabKey: endItem?.[0]?.key })
		}else{
			setIsSetDetaultTab({ isSet: false })
		}
		
		return {
			items: endItem.map(item => {
				return {
					...item,
					ref: form,
					query: { properties: properties(form), widgets: { productRange } },
					columns: tabColumns({ handleMap, itemKey: item.key }),
					scroll: { x: 3350 },
					onRequest: values => onRequest(item.key, values),
					actions: getActions(item.key),
					rowSelection: { type: 'checkbox', selectedRowKeys: state.selectedRowKeys, onChange: onRowSelect },
					onQueryChange: () => {
						setState({ selectedRowKeys: [], selectedRows: [] })
					},
				}
			}),
		}
	}, [getActions])

	useEffect(() => {
		// 当isSet为true时，刷新页面，因为设置缓存后需要刷新获取最新缓存
			if(isSetDetaultTab?.isSet === true) {
			window.location.reload()
			setIsSetDetaultTab({
				isSet: false,
			})
		}
	}, [isSetDetaultTab?.isSet])
	

	return (
		<>
			{
				tabs?.items && tabs?.items?.length > 0 ? (
					<TableRender
						type='tab'
						tabs={tabs}
					// ref={form}
					// query={{ properties, widgets: { productRange } }}
					// columns={tabColumns({ handleMap })}
					// scroll={{ x: 3350 }}
					// onRequest={onRequest}
					// // rowSelection={rowSelection}
					// // actions={getBtnJurisdiction(handleMap['接单']?.permissionId) && isHasSelect ? actions : undefined}
					// actions={actions}
					// rowSelection={{ type: 'checkbox', selectedRowKeys: state.selectedRowKeys, onChange: onRowSelect }}
					// onQueryChange={() => {
					// 	setState({ selectedRowKeys: [], selectedRows: [] })
					// }}
					/>
				) : (
					<NoPer></NoPer>
				)
			}

			{projectOpen?.open ? (
				<ProductSelection
					projectOpen={projectOpen}
					setProjectOpen={setProjectOpen}
					onReset={onReset}
					dict={dict}
				></ProductSelection>
			) : (
				<></>
			)}

			{/* 其他技术 */}
			{otherDrawer.type == 1 && otherDrawer.open ? (
				<Detail
					otherDrawer={otherDrawer}
					setOtherDrawer={setOtherDrawer}
					state={{ ...otherDrawer?.state }}
					getPageList={onReset}
				></Detail>
			) : (
				<></>
			)}
			{otherDrawer.type == 2 && otherDrawer.open ? (
				<Approval
					otherDrawer={otherDrawer}
					setOtherDrawer={setOtherDrawer}
					state={{ ...otherDrawer?.state }}
					getPageList={onReset}
				></Approval>
			) : (
				<></>
			)}
			<ResultModal
				{...resultModalConfig}
				onOk={() => {
					setResultModalConfig({ open: false })
					onReset()
				}}
			></ResultModal>
		</>
	)
}

export default Index
