import React, { useMemo, useRef } from '@shared/deps/react'
import { useBoolean, useCountDown, useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'
import { message } from '@shared/deps/antd'
import { properties, columns } from './config'
import { Columns } from './interface'
import {
	downloadOrderInfoTrackFilesByUniqueId,
	getDownloadOrderInfoTrackFormsKey,
	getOrderTrackingTableInfo,
	getTrackDownProgressByKey
} from '@/api/order/order-tracking'
import dayjs from '@shared/deps/dayjs'
import _ from '@shared/deps/lodash'
import TableRender, { TableRefProps, TableRest } from '@/components/table-render'

const Index: React.FC = () => {
	const tableRef = useRef<TableRefProps>(null)
	const [messageApi, contextHolder] = message.useMessage()
	const [targetDate, setTargetDate] = useLocalStorageState<number>('oms-order-tracking-export')
	const [loading, { setTrue, setFalse }] = useBoolean(false)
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

	const onExport = useMemoizedFn(async () => {
		const { createTime, plannedDeliveryTime, page, size, approvalPassTime, ...rest } =
			tableRef.current?.getParams() ?? {}
		const [beginCreatedTime, lastCreatedTime] = createTime ?? []
		const [beginPlannedDeliveryTime, lastPlannedDeliveryTime] = plannedDeliveryTime ?? []
		const [approvalPassTimeStart, approvalPassTimeEnd] = approvalPassTime ?? []

		const params = {
			...rest,
			scenarioType: 1,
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
						getTrackDownProgressByKey().then(({ data }) => {
							const { percentage = 0, uniqueIds = [] } = data
							if (percentage == 100) {
								clearInterval(timer)
								setFalse()
								setTargetDate(Date.now() + 60 * 1000)
								getFile(uniqueIds)
							}
						})
					}, 1000)
				})
				.catch(setFalse)
		} else {
			messageApi.warning('没有数据可以导出')
		}
	})

	const actions = useMemo(() => {
		return [
			{
				type: 'primary',
				loading,
				disabled: countdown !== 0,
				text: `导出${COUNTDOWN}`,
				src: '/order-center/order-tracking/download',
				onClick: onExport
			}
		]
	}, [loading, COUNTDOWN])

	const onRequest = useMemoizedFn(
		(formData: Partial<{ approvalPassTime?: number[]; createTime: string[]; plannedDeliveryTime: string[] }>) => {
			return new Promise<TableRest<Partial<Columns>>>((resolve, reject) => {
				const { createTime, plannedDeliveryTime, approvalPassTime, ...rest } = formData
				const [createTimeStart, createTimeStop] = createTime ?? []
				const [plannedDeliveryTimeStart, plannedDeliveryTimeStop] = plannedDeliveryTime ?? []
				const [approvalPassTimeStart, approvalPassTimeEnd] = approvalPassTime ?? []
				const params = {
					...rest,
					scenarioType: 1,
					approvalPassTimeStart,
					approvalPassTimeEnd,
					beginCreatedTime: createTimeStart ? new Date(createTimeStart) : void 0,
					lastCreatedTime: createTimeStop ? new Date(createTimeStop) : void 0,
					beginPlannedDeliveryTime: plannedDeliveryTimeStart ? new Date(plannedDeliveryTimeStart) : void 0,
					lastPlannedDeliveryTime: plannedDeliveryTimeStop ? new Date(plannedDeliveryTimeStop) : void 0
				}
				setTrue()
				getOrderTrackingTableInfo(params)
					.then(({ data }) => {
						resolve(data)
					})
					.catch(reject)
					.finally(setFalse)
			})
		}
	)

	return (
		<>
			{contextHolder}
			<TableRender
				ref={tableRef}
				query={{ properties }}
				actions={actions}
				columns={columns}
				scroll={{ x: 5600 }}
				onRequest={onRequest}
			/>
		</>
	)
}

export default Index
