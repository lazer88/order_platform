import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Table, Tabs, message } from '@shared/deps/antd'
import { getBtnJurisdiction, DictHandler } from '@/utils/common'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'

import HeadForm from '@/components/header-form'
import Progress from '@/views/approval/components/progress'
import { getOrderPage, secondCategoryOrderInfoPage } from '@/api/order-management/order/list'
import { DataType, formInputList, getColumns } from './const'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import { STRUCTURE } from '@/utils/dict.handler'
export default function Index() {
	const { state } = useLocation()
	// const permission = location.pathname.includes('second-order-management/second-order') ? 'second-' : ''
	const permission = ''
	const navigate = useNavigate()
	const tableForm = useRef<TableRefProps>(null)
	const { user } = useSelector((store: StoreState) => store.counter)
	const items: { label: string; activePane: string; key: string }[] = [
		{ label: '标准订单', activePane: '1', key: 'standard-order' },
		{ label: '非标订单', activePane: '2', key: 'nonstandard-order' },
		{ label: '月计划订单', activePane: '3', key: 'monthly-order' },
		// { label: '二类订单', activePane: '4', key: 'second-order-order' }
		{ label: '专用工具订单', activePane: '5', key: 'special-tool-order' },
		{ label: '工程辅材订单', activePane: '6', key: 'engineer-auxiliary-order' },
	]
	const [progressState, setProgressState] = useSetState({
		open: false,
		showProgressName: false,
		processInstanceId: ''
	})

	const onRequest = useMemoizedFn((key, values) => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)

			if (newParams.createdTime) {
				newParams.beginCreatedTime = dayjs(newParams?.createdTime[0] + ' 00:00:00').valueOf()
				newParams.lastCreatedTime = dayjs(newParams?.createdTime[1] + ' 23:59:59').valueOf()
				delete newParams.createdTime
			}
			if (newParams.approvalPassTime) {
				newParams.beginApprovalPassTime = newParams?.approvalPassTime[0]
				newParams.lastApprovalPassTime = newParams?.approvalPassTime[1]
				delete newParams.approvalPassTime
			}
			newParams.orderType = key
			getOrderPage(newParams)
				.then(({ data }) => {
					const { records } = data
					const newRecords =
						records?.map((item: DataType) => {
							return {
								...item,
								showApprove: item?.todoTasks?.some(i => i?.assignee === user.id) || false
							}
						}) || []
					resolve({ ...data, records: newRecords })
				})
				.catch(reject)
		})
	})
	const goAction = (id: number) => {
		navigate(`/${permission}order-management/${permission}order/detail`, {
			state: { businessKey: id, status: 2 }
		})
	}
	const goApprove = (record: DataType) => {
		const { id, processInstanceId } = record
		navigate(`/${permission}order-management/${permission}order/approve`, {
			state: { businessKey: id, status: 1, processInstanceId }
		})
	}
	const approveProgress = (record: DataType) => {
		if (record?.processInstanceId) {
			setProgressState({ open: true, showProgressName: false, processInstanceId: record?.processInstanceId })
		} else {
			message.error('当前单据没有审批流')
		}
	}
	const tabs: Partial<TabsProps> = useMemo(() => {
		const getBtnJurisdictionTabs = items?.filter(o =>
			getBtnJurisdiction(`/${permission}order-management/${permission}order/${o.key}`)
		)
		return {
			items: getBtnJurisdictionTabs?.map(item => {
				return {
					...item,
					ref: tableForm,
					query: {
						properties: formInputList(1, item.activePane)
					},
					columns: getColumns({
						goAction,
						goApprove,
						approveProgress,
						permission,
						activePane: item.activePane
					}),
					onRequest: values => onRequest(item.activePane, values)
				}
			})
		}
	}, [state])
	return (
		<>
			<TableRender tabs={tabs} />
			{progressState?.open && (
				<Progress
					{...progressState}
					onClose={() => {
						setProgressState({ open: false })
					}}
				></Progress>
			)}
		</>
	)
}
