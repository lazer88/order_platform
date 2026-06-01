import useNavigate from '@/hooks/use-navigate'
import TableRender, { TableRefProps } from '@/components/table-render'
import { FC, useMemo, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { message } from '@shared/deps/antd'

import { useBoolean, useCountDown, useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'

import {
	downloadOrderInfoTrackFilesByUniqueId,
	getDownloadOrderInfoTrackFormsKey,
	getOrderTrackingTableInfo,
	getTrackDownProgressByKey
} from '@/api/order-management/order-tracking'
import dayjs from '@shared/deps/dayjs'
import { storageKey } from '@/const'

const Index: FC = () => {
	const tableRef = useRef<TableRefProps>(null)
	const [loading, { setTrue, setFalse }] = useBoolean(false)
	const [targetDate, setTargetDate] = useLocalStorageState<number>(storageKey('oms-second-order-tracking-export'))
	const [messageApi, contextHolder] = message.useMessage()

	const navigate: any = useNavigate()
	const [countdown] = useCountDown({
		targetDate,
		onEnd: () => {
			setTargetDate(0)
		}
	})
	const COUNTDOWN = useMemo(() => {
		const date = Math.round(countdown / 1000)
		return date > 0 ? `(${date})` : ''
	}, [countdown])
	const getFile = useMemoizedFn(async (keys: string[]) => {
		keys.forEach(key => {
			downloadOrderInfoTrackFilesByUniqueId(key).then(({ data, headers }) => {
				try {
					const blob = new Blob([data])
					const url = window.URL.createObjectURL(blob)
					const a = document.createElement('a')
					a.href = url
					a.download = headers?.filename
						? decodeURIComponent(headers?.filename)
						: `订单跟踪表.${dayjs(headers?.date ?? '').format('YYYY-MM-DD HH:mm:ss')}.xlsx`
					a.click()
					a.remove()
				} catch (error) {
					messageApi.error(`导出发生错误、请联系管理员`)
				}
			})
		})
	})
	const onRequest = useMemoizedFn(async (formData: any) => {
		let { createTime, plannedDeliveryTime, approvalPassTime, ...rest } = formData ?? {}
		console.log('formData', formData)
		const [approvalPassTimeStart, approvalPassTimeEnd] = approvalPassTime ?? []

		const params = {
			...rest,
			approvalPassTimeStart,
			approvalPassTimeEnd,
			beginCreatedTime: createTime ? new Date(createTime?.[0]) : void 0,
			lastCreatedTime: createTime ? new Date(createTime?.[1]) : void 0,
			beginPlannedDeliveryTime: plannedDeliveryTime ? new Date(plannedDeliveryTime?.[0]) : void 0,
			lastPlannedDeliveryTime: plannedDeliveryTime ? new Date(plannedDeliveryTime?.[1]) : void 0,
			scenarioType: 2
		}
		return new Promise<{ records: Partial<IDeliveryCancelApplyListItem>[]; total: number }>((resolve, reject) => {
			getOrderTrackingTableInfo(params).then(res => {
				if (res.code == '00000') {
					resolve({ records: res.data?.records || [], total: res.data?.total || 0 })
				}
			})
		})
	})
	const onExport = useMemoizedFn(async () => {
		const { createTime, plannedDeliveryTime, approvalPassTime, ...rest } = tableRef.current?.getParams() ?? {}
		const [beginCreatedTime, lastCreatedTime] = createTime ?? []
		const [beginPlannedDeliveryTime, lastPlannedDeliveryTime] = plannedDeliveryTime ?? []
		const [approvalPassTimeStart, approvalPassTimeEnd] = approvalPassTime ?? []
		const params = {
			...rest,
			scenarioType: 2,
			approvalPassTimeStart,
			approvalPassTimeEnd,
			beginCreatedTime: beginCreatedTime ? new Date(beginCreatedTime) : void 0,
			lastCreatedTime: lastCreatedTime ? new Date(lastCreatedTime) : void 0,
			beginPlannedDeliveryTime: beginPlannedDeliveryTime ? new Date(beginPlannedDeliveryTime) : void 0,
			lastPlannedDeliveryTime: lastPlannedDeliveryTime ? new Date(lastPlannedDeliveryTime) : void 0
		}
		if ((tableRef.current?.total ?? 0) > 0) {
			setTrue()
			getDownloadOrderInfoTrackFormsKey(params)
				.then(() => {
					const timer = setInterval(() => {
						getTrackDownProgressByKey()
							.then(({ data }) => {
								const { percentage = 0, uniqueIds = [] } = data
								if (percentage == 100) {
									clearInterval(timer)
									setFalse()
									setTargetDate(Date.now() + 60 * 1000)
									getFile(uniqueIds)
								}
							})
							.catch(() => {
								clearInterval(timer)
								setFalse()
							})
					}, 1000)
				})
				.catch(setFalse)
		} else {
			messageApi.warning('没有数据可以导出')
		}
	})
	const actions = useMemo(() => {
		console.log(countdown)
		return [
			{
				type: 'primary',
				loading,
				disabled: countdown !== 0,
				text: `导出${COUNTDOWN}`,
				src: '/second-order-management/order-tracking/export',
				onClick: onExport
			}
		]
	}, [loading, COUNTDOWN])

	return (
		<>
			<TableRender
				ref={tableRef}
				query={{ properties: getSearchSchema() }}
				columns={getTableColumns()}
				scroll={{ x: 1830, y: 500 }}
				actions={actions}
				onRequest={onRequest}
				rowKey={'id'}
			/>
		</>
	)
}

export default Index
