import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Table, Tabs, message } from '@shared/deps/antd'
import { getBtnJurisdiction, getDictInfo } from '@/utils'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import HeadForm from '@/components/header-form'
import Progress from '@/views/approval/components/progress'
import { getOrderPage, secondCategoryOrderInfoPage } from '@/api/order-management/order/list'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import { DataType, formInputList, getColumns } from '@/views/order-management/order/const'

const dict = await getDictInfo('order_status,order_type,commodity_product_line_value', false, void 0, false)

export default function index() {
	const navigate = useNavigate()
	const tableForm = useRef<TableRefProps>(null)
	const permission = 'second-'
	const initCreatedTime = [
		dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
		dayjs().endOf('day').format('YYYY-MM-DD')
	]
	const [progressState, setProgressState] = useSetState({
		open: false,
		showProgressName: false,
		processInstanceId: ''
	})
	const onRequest = useMemoizedFn(values => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)
			if (!('createdTime' in newParams)) {
				newParams['createdTime'] = initCreatedTime
			}
			if (newParams.createdTime) {
				newParams.beginCreatedTime = dayjs(newParams?.createdTime[0] + ' 00:00:00').valueOf()
				newParams.lastCreatedTime = dayjs(newParams?.createdTime[1] + ' 23:59:59').valueOf()
				delete newParams.createdTime
			}
			delete newParams.orderType
			secondCategoryOrderInfoPage(newParams)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const goAction = (id: number) => {
		navigate(`/admin/${permission}order-management/${permission}order/detail`, {
			state: { businessKey: id, status: 2 }
		})
	}
	const goApprove = (record: DataType) => {
		const { id, processInstanceId } = record
		navigate(`/admin/${permission}order-management/${permission}order/approve`, {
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
	return (
		<>
			<TableRender
				ref={tableForm}
				query={{ properties: formInputList(dict, 2) }}
				columns={getColumns({ goAction, goApprove, approveProgress, permission, activePane: '4' }, dict)}
				onRequest={onRequest}
			/>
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
