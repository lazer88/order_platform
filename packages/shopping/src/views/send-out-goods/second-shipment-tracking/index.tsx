import useNavigate from '@/hooks/use-navigate'
import TableRender, { TableRefProps } from '@/components/table-render'
import { FC, useMemo, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { Alert, Form, Input, message, Modal, Space } from '@shared/deps/antd'

import { storageKey } from '@/const'
import { useBoolean, useCountDown, useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import dayjs from '@shared/deps/dayjs'
import { State } from './interface'
import { downloadDeliveryTrackFilesByUniqueId, getDeliveryIngo, getDownloadKey, getDownloadTrackDownProgress } from '@/api/send-out-goods/shipment-tracking'

const Index: FC = () => {
	const tableRef = useRef<TableRefProps>(null)
	const [loading, { setTrue, setFalse }] = useBoolean(false)

	// const [messageApi, contextHolder] = message.useMessage()
	const [targetDate, setTargetDate] = useLocalStorageState<number>(storageKey('shopping-second-shipment-tracking-export'))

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
	const onRequest = useMemoizedFn(async (formData: any) => {
		let { deliveryCreatedTime, plannedDeliveryTime } = formData ?? {}
		const params = {
			...formData,
			deliveryCreatedTimeStart: deliveryCreatedTime?.[0],
			deliveryCreatedTimeEnd: deliveryCreatedTime?.[1],
			plannedDeliveryTimeStart: plannedDeliveryTime?.[0],
			plannedDeliveryTimeEnd: plannedDeliveryTime?.[1],
			scenarioType: 2
		}
		return new Promise<{ records: Partial<IDeliveryCancelApplyListItem>[]; total: number }>((resolve, reject) => {
			getDeliveryIngo(params).then(res => {
				if (res.code == '00000') {
					resolve({ records: res.data?.records || [], total: res.data?.total || 0 })
				}
			})
		})
	})
	const getFile = useMemoizedFn(async (keys: string[]) => {
		keys.forEach(key => {
			downloadDeliveryTrackFilesByUniqueId(key).then(({ data, headers }) => {
				try {
					const blob = new Blob([data])
					const url = window.URL.createObjectURL(blob)
					const a = document.createElement('a')
					a.href = url
					a.download = `二类订单发货跟踪表.${dayjs(headers?.date ?? '').format('YYYY-MM-DD HH:mm:ss')}.xlsx`
					a.click()
					a.remove()
				} catch (error) {
					message.error(`导出发生错误、请联系管理员`)
				}
			})
		})
	})
	const onExport = useMemoizedFn(async () => {

		try {
			const { total = 0, getParams } = tableRef.current ?? {}
			const { deliveryCreatedTime, plannedDeliveryTime, page, size, ...rest } = getParams?.() ?? {}
			const [deliveryCreatedTimeStart, deliveryCreatedTimeEnd] = deliveryCreatedTime ?? []
			const [plannedDeliveryTimeStart, plannedDeliveryTimeEnd] = plannedDeliveryTime ?? []
			const params = {
				...rest,
				scenarioType: 2,
				deliveryCreatedTimeStart: deliveryCreatedTimeStart ? new Date(deliveryCreatedTimeStart) : void 0,
				deliveryCreatedTimeEnd: deliveryCreatedTimeEnd ? new Date(deliveryCreatedTimeEnd) : void 0,
				plannedDeliveryTimeStart: plannedDeliveryTimeStart ? new Date(plannedDeliveryTimeStart) : void 0,
				plannedDeliveryTimeEnd: plannedDeliveryTimeEnd ? new Date(plannedDeliveryTimeEnd) : void 0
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
					.catch(err => {
						setFalse()
						console.log(err);
					})
			} else {
				message.warning('没有数据可以导出')
			}
		} catch (error) {
			console.log(error);

		}
	})

	const actions = useMemo(() => {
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

	return <>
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
}

export default Index
