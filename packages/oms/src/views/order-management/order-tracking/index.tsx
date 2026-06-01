import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useBoolean, useCountDown, useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'
import { Checkbox, Descriptions, Form, message, Radio, Tooltip } from '@shared/deps/antd'
import { properties, wareHousesHandler } from './config'
import {
	downloadOrderInfoTrackFilesByUniqueId,
	getDownloadOrderInfoTrackFormsKey,
	getOrderTrackingTableInfo,
	getTrackDownProgressByKey
} from '@/api/order-management/order-tracking'
import { storageKey } from '@/const'
import dayjs from '@shared/deps/dayjs'
import TableRender, { TableRest, TableRefProps } from '@/components/table-render'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { deepCopy, ReactBus } from '@/utils/common'

import type { HistoryState } from './interface'
const EFFECTIVE_STATUS = ['128', '127', '129', '80', '81', '82', '83', '17', '163', '121', '122', '130'] //有效订单
const INVALID_STATUS = ['77', '124', '125', '126', '84'] //无效订单
const Index: React.FC = () => {
	const tableRef = useRef<TableRefProps>(null)
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [messageApi, contextHolder] = message.useMessage()
	const [targetDate, setTargetDate] = useLocalStorageState<number>(storageKey('oms-order-tracking-export'))
	const [loading, { setTrue, setFalse }] = useBoolean(false)
	const filterOptions = [
		{ value: '1', label: '全部' },
		{ value: '2', label: '仅有效订单' },
		{ value: '3', label: '仅无效订单' }
	]
	const [countdown] = useCountDown({
		targetDate,
		onEnd: () => {
			setTargetDate(0)
		}
	})
	useEffect(() => {
		console.log('HistoryState', HistoryState)
		if (HistoryState === null) {
			tableRef.current?.setValueByPath?.('orderStatusList', EFFECTIVE_STATUS)
		}
		// tableRef.current?.onSearch?.()
	}, [])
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
		const { createTime, plannedDeliveryTime, approvalPassTime, ...rest } = tableRef.current?.getParams() ?? {}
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
		return [
			{
				type: 'primary',
				loading,
				disabled: countdown !== 0,
				text: `导出${COUNTDOWN}`,
				src: '/order-management/order-tracking/download',
				onClick: onExport
			}
		]
	}, [loading, COUNTDOWN])
	const [filterKey, setFilterKey] = useState<null | string>('2')
	const dependencies = useMemo(() => {
		return (
			<Descriptions style={{ width: '380px' }}>
				<Descriptions.Item
					label={
						<div>
							数据范围
							<Tooltip
								title={
									<div>
										<div>无效订单：订单状态为待付款、待接单、接单审批中、已拒单、已取消、草稿</div>
										<div>
											有效订单：订单状态为待提货、部分提货、已提货、待发货、部分发货、已发货、部分签收、已完成、取消处理中
										</div>
									</div>
								}
							>
								<QuestionCircleOutlined />
							</Tooltip>
						</div>
					}
				>
					<Radio.Group
						options={filterOptions}
						defaultValue={'2'}
						value={filterKey}
						onChange={e => {
							console.log(e)
							let { value } = e.target
							if (value === '1') {
								tableRef.current?.setValueByPath?.('orderStatusList', null)
							} else if (value === '2') {
								tableRef.current?.setValueByPath?.('orderStatusList', EFFECTIVE_STATUS)
							} else {
								tableRef.current?.setValueByPath?.('orderStatusList', INVALID_STATUS)
							}
							tableRef.current?.onSearch?.()
						}}
					/>
				</Descriptions.Item>
			</Descriptions>
		)
	}, [loading, COUNTDOWN])

	const columns = useMemo(() => wareHousesHandler(), [])

	const onRequest = useMemoizedFn(formData => {
		return new Promise<TableRest>((resolve, reject) => {
			console.log(formData)

			const { createTime, plannedDeliveryTime, orderStatusList, approvalPassTime, ...rest } = formData
			const [beginCreatedTime, lastCreatedTime] = createTime ?? []
			const [beginPlannedDeliveryTime, lastPlannedDeliveryTime] = plannedDeliveryTime ?? []
			const [approvalPassTimeStart, approvalPassTimeEnd] = approvalPassTime ?? []
			if (
				orderStatusList &&
				[...INVALID_STATUS].sort((a, b) => Number(a) - Number(b)).join() ===
					[...orderStatusList].sort((a, b) => Number(a) - Number(b)).join()
			) {
				setFilterKey('3')
				tableRef.current?.setValueByPath?.('orderStatusList', INVALID_STATUS)
			} else if (
				orderStatusList &&
				[...EFFECTIVE_STATUS].sort((a, b) => Number(a) - Number(b)).join() ===
					[...orderStatusList].sort((a, b) => Number(a) - Number(b)).join()
			) {
				setFilterKey('2')
				tableRef.current?.setValueByPath?.('orderStatusList', EFFECTIVE_STATUS)
			} else if (orderStatusList === null || orderStatusList === void 0 || !orderStatusList?.length) {
				setFilterKey('1')
				tableRef.current?.setValueByPath?.('orderStatusList', null)
			} else {
				setFilterKey(null)
			}
			const params = {
				...rest,
				scenarioType: 1,
				orderStatusList,
				approvalPassTimeStart,
				approvalPassTimeEnd,
				beginCreatedTime: beginCreatedTime ? new Date(beginCreatedTime) : void 0,
				lastCreatedTime: lastCreatedTime ? new Date(lastCreatedTime) : void 0,
				beginPlannedDeliveryTime: beginPlannedDeliveryTime ? new Date(beginPlannedDeliveryTime) : void 0,
				lastPlannedDeliveryTime: lastPlannedDeliveryTime ? new Date(lastPlannedDeliveryTime) : void 0
			}
			setTrue()
			getOrderTrackingTableInfo(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
				.finally(setFalse)
		})
	})

	return (
		<>
			{contextHolder}
			<TableRender
				ref={tableRef}
				query={{ properties }}
				actions={actions}
				dependencies={dependencies}
				columns={columns}
				onRequest={onRequest}
				scroll={{ x: 7600 }}
			/>
		</>
	)
}

export default Index
