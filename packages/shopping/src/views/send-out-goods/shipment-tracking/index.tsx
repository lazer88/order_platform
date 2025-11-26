import React, { useMemo, useRef } from 'react'
import { useBoolean, useCountDown, useLocalStorageState, useMemoizedFn } from 'ahooks'
import {
	downloadDeliveryTrackFilesByUniqueId,
	getCarArrangementInfo,
	getDeliveryIngo,
	getDownloadKey,
	getDownloadTrackDownProgress
} from '@/api/send-out-goods/shipment-tracking'
import { message } from 'antd'
import { Columns as DeliveryColumns } from './config/delivery/interface'
import { Columns as CarArrangementColumns } from './config/car-arrangement/interface'
import TableRender, { TableRefProps, TableRest } from '@/components/table-render'
import * as delivery from './config/delivery'
import * as carArrangement from './config/car-arrangement'
import dayjs from 'dayjs'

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
			downloadDeliveryTrackFilesByUniqueId(key).then(({ data, headers }) => {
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
		const { total = 0, getParams } = tableRef.current?.itemsRef[0].current ?? {}
		const { deliveryCreatedTime, plannedDeliveryTime, approvalTime, page, size, ...rest } = getParams?.() ?? {}
		const [deliveryCreatedTimeStart, deliveryCreatedTimeEnd] = deliveryCreatedTime ?? []
		const [plannedDeliveryTimeStart, plannedDeliveryTimeEnd] = plannedDeliveryTime ?? []
		const [approvalTimeStart, approvalTimeEnd] = approvalTime ?? []
		const params = {
			...rest,
			scenarioType: 1,
			deliveryCreatedTimeStart: deliveryCreatedTimeStart ? new Date(deliveryCreatedTimeStart) : void 0,
			deliveryCreatedTimeEnd: deliveryCreatedTimeEnd ? new Date(deliveryCreatedTimeEnd) : void 0,
			plannedDeliveryTimeStart: plannedDeliveryTimeStart ? new Date(plannedDeliveryTimeStart) : void 0,
			plannedDeliveryTimeEnd: plannedDeliveryTimeEnd ? new Date(plannedDeliveryTimeEnd) : void 0,
			approvalTimeStart: approvalTimeStart ? new Date(approvalTimeStart) : void 0,
			approvalTimeEnd: approvalTimeEnd ? new Date(approvalTimeEnd) : void 0
		}
		if (total > 0) {
			setTrue()
			getDownloadKey(params)
				.then(() => {
					const timer = setInterval(() => {
						getDownloadTrackDownProgress().then(({ data }) => {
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

	const deliveryActions = useMemo(() => {
		return [
			{
				type: 'primary',
				loading,
				disabled: countdown !== 0,
				text: `导出${COUNTDOWN}`,
				src: '/send-out-goods/shipment-tracking/download',
				onClick: onExport
			}
		]
	}, [loading, COUNTDOWN])

	const onDeliveryRequest = useMemoizedFn(
		(
			formData: Partial<{ deliveryCreatedTime: string[]; plannedDeliveryTime: string[]; approvalTime: string[] }>
		) => {
			return new Promise<TableRest<Partial<DeliveryColumns>>>((resolve, reject) => {
				const { deliveryCreatedTime, plannedDeliveryTime, approvalTime, ...rest } = formData ?? {}
				const [deliveryCreatedTimeStart, deliveryCreatedTimeEnd] = deliveryCreatedTime ?? []
				const [timeStart, timeEnd] = plannedDeliveryTime ?? []
				const [approvalTimeStart, approvalTimeEnd] = approvalTime ?? []
				const params = {
					...rest,
					scenarioType: 1,
					deliveryCreatedTimeStart: deliveryCreatedTimeStart ? new Date(deliveryCreatedTimeStart) : void 0,
					deliveryCreatedTimeEnd: deliveryCreatedTimeEnd ? new Date(deliveryCreatedTimeEnd) : void 0,
					plannedDeliveryTimeStart: timeStart ? new Date(timeStart) : void 0,
					plannedDeliveryTimeEnd: timeEnd ? new Date(timeEnd) : void 0,
					approvalTimeStart: approvalTimeStart ? new Date(approvalTimeStart) : void 0,
					approvalTimeEnd: approvalTimeEnd ? new Date(approvalTimeEnd) : void 0
				}
				setTrue()
				getDeliveryIngo(params)
					.then(({ data }) => {
						resolve(data)
					})
					.catch(reject)
					.finally(setFalse)
			})
		}
	)

	const onCarArrangementRequest = useMemoizedFn((formData: Partial<{ createdTime: string[] }>) => {
		const { createdTime, ...rest } = formData ?? {}
		const [timeStart, timeEnd] = createdTime ?? []
		return new Promise<TableRest<Partial<CarArrangementColumns>>>((resolve, reject) => {
			const params = {
				...rest,
				createdTimeFrom: timeStart ? new Date(timeStart) : void 0,
				createdTimeTo: timeEnd ? new Date(timeEnd) : void 0
			}
			getCarArrangementInfo(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const items = useMemo(() => {
		return [
			{
				label: '发货跟踪表',
				get query() {
					const { properties } = delivery
					return { properties }
				},
				get columns() {
					const { columns } = delivery
					return columns
				},
				actions: deliveryActions,
				onRequest: onDeliveryRequest,
				scroll: {
					x: 5600
				}
			},
			{
				label: '排车跟踪表',
				get query() {
					const { properties } = carArrangement
					return { properties }
				},
				get columns() {
					const { columns } = carArrangement
					return columns
				},
				onRequest: onCarArrangementRequest,
				scroll: {
					x: 2400
				}
			}
		]
	}, [deliveryActions])
	return (
		<>
			{contextHolder}
			<TableRender ref={tableRef} tabs={{ items }} />
		</>
	)
}

export default Index
