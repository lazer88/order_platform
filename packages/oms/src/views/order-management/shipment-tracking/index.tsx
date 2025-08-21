import React, { useMemo, useRef } from '@shared/deps/react'
import { message, Modal, Typography } from '@shared/deps/antd'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import {
	downloadDeliveryTrackFilesByUniqueId,
	getCarArrangementInfo,
	getDeliveryIngo,
	getDownloadKey,
	getDownloadTrackDownProgress
} from '@/api/order-management/shipment-tracking'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { State } from './interface'
import useCountDown from '@/hooks/use-count-down'
import * as delivery from './compoents/delivery'
import * as carArrangement from './compoents/car-arrangement'
import dayjs from '@shared/deps/dayjs'

const Index: React.FC = () => {
	const tabsRef = useRef<TableRefProps>(null)
	const [state, setState] = useSetState<Partial<State>>({})

	const getDeliveryInfo = useMemoizedFn(() => {
		return new Promise<void>((resolve, reject) => {
			const { getParams } = tabsRef.current?.itemsRef[0]?.current ?? {}
			const { deliveryCreatedTime, plannedDeliveryTime, page, size, ...rest } = getParams?.() || {}
			const [deliveryCreatedTimeStart, deliveryCreatedTimeEnd] = deliveryCreatedTime ?? []
			const [timeStart, timeEnd] = plannedDeliveryTime ?? []
			const params = {
				...rest,
				deliveryCreatedTimeStart: deliveryCreatedTimeStart ? new Date(deliveryCreatedTimeStart) : void 0,
				deliveryCreatedTimeEnd: deliveryCreatedTimeEnd ? new Date(deliveryCreatedTimeEnd) : void 0,
				plannedDeliveryTimeStart: timeStart ? new Date(timeStart) : void 0,
				plannedDeliveryTimeEnd: timeEnd ? new Date(timeEnd) : void 0
			}
			getDownloadKey(params)
				.then(() => {
					const timer = setInterval(() => {
						getDownloadTrackDownProgress<{ percentage: number; uniqueIds: string[] }>()
							.then(({ data }) => {
								const { percentage, uniqueIds } = data ?? {}
								if (percentage === 100) {
									Promise.all(uniqueIds.map(id => downloadDeliveryTrackFilesByUniqueId(id)))
										.then(files => {
											files.forEach(({ data, headers }) => {
												const { filename = '', date } = headers ?? {}
												const fileName = filename
													? decodeURIComponent(filename)
													: `发货单跟踪表.${dayjs(date ?? '').format(
															'YYYY-MM-DD HH:mm:ss'
													  )}.xlsx`
												try {
													const blob = new Blob([data])
													const url = window.URL.createObjectURL(blob)
													const a = document.createElement('a')
													a.href = url
													a.download = fileName
													a.click()
													a.remove()
												} catch (error) {
													message.error(`${fileName}导出发生错误、请联系管理员`)
													console.log(error)
												}
											})
											resolve()
										})
										.catch(reject)
									clearInterval(timer)
								}
							})
							.catch(() => {
								clearInterval(timer)
								reject()
							})
					}, 1000)
				})
				.catch(reject)
		})
	})

	const deliveryCountDown = useCountDown({ key: 'deliveryCountDown', onRequest: getDeliveryInfo })

	const onAdvanceBill = useMemoizedFn(() => {
		// 提前开单
		if (state.delivery?.selectedRowKeys?.length) {
			Modal.confirm({
				title: '操作确认',
				content: (
					<Typography.Text>
						<Typography.Text type="danger">
							提前开单操作后，系统将先开出销售单， 后进行请车发运，
						</Typography.Text>
						你还要继续吗？
					</Typography.Text>
				),
				okText: '继续'
			})
		} else {
			message.warning('请选择需要提前开单的订单')
		}
	})

	const tabs = useMemo<Partial<TabsProps>>(() => {
		return {
			items: [
				{
					label: '发货跟踪表',
					query: {
						properties: delivery.properties
					},
					actions: [
						{
							type: 'primary',
							src: '/order-management/shipment-tracking/download',
							children: `导出${deliveryCountDown.timeRemain}`,
							loading: state.delivery?.loading || deliveryCountDown.loading,
							disabled: deliveryCountDown.disabled,
							onClick: deliveryCountDown.onStart
						},
						{
							type: 'primary',
							src: '/order-management/shipment-tracking/advance-bill',
							loading: state.delivery?.loading,
							children: '提前开单',
							onClick: onAdvanceBill
						}
					],
					// rowSelection: {
					// 	type: 'checkbox',
					// 	selectedRowKeys: state.delivery?.selectedRowKeys,
					// 	onChange: (selectedRowKeys: React.Key[]) => {
					// 		setState({ delivery: { ...state.delivery, selectedRowKeys } })
					// 	}
					// },
					columns: delivery.columns,
					scroll: { x: 5000, y: 0 },
					onRequest: (info: Partial<{ plannedDeliveryTime: string[] }>) => {
						return new Promise(resolve => {
							const { plannedDeliveryTime, ...rest } = info
							const [timeStart, timeEnd] = plannedDeliveryTime ?? []
							const params = {
								...rest,
								plannedDeliveryTimeStart: timeStart ? new Date(timeStart) : void 0,
								plannedDeliveryTimeEnd: timeEnd ? new Date(timeEnd) : void 0
							}
							setState({ delivery: { ...state.delivery, loading: true } })
							getDeliveryIngo(params)
								.then(({ data }) => {
									setState({ delivery: { ...state.delivery, total: data?.total, loading: false } })
									resolve(data)
								})
								.catch(() => {
									setState({ delivery: { ...state.delivery, loading: false } })
									resolve({})
								})
						})
					}
				},
				{
					label: '排车跟踪表',
					query: {
						properties: carArrangement.properties
					},
					columns: carArrangement.columns,
					scroll: { x: 1920, y: 0 },
					onRequest: (info: Partial<{ createdTime: string[] }>) => {
						return new Promise(resolve => {
							const { createdTime, ...rest } = info
							const [timeStart, timeEnd] = createdTime ?? []
							const params = {
								...rest,
								createdTimeFrom: timeStart ? new Date(timeStart) : void 0,
								createdTimeTo: timeEnd ? new Date(timeEnd) : void 0
							}
							setState({ carArrangement: { ...state.carArrangement, loading: true } })
							getCarArrangementInfo(params)
								.then(({ data }) => {
									setState({
										carArrangement: { ...state.carArrangement, total: data?.total, loading: false }
									})
									resolve(data)
								})
								.catch(() => {
									setState({ carArrangement: { ...state.carArrangement, loading: false } })
									resolve({})
								})
						})
					}
				}
			]
		}
	}, [state, deliveryCountDown])
	return <TableRender ref={tabsRef} tabs={tabs} />
}

export default Index
