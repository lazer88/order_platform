import React, { useMemo, useRef } from '@shared/deps/react'
import { Alert, Form, Input, message, Modal, Space } from '@shared/deps/antd'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import {
	downloadDeliveryTrackFilesByUniqueId,
	getCarArrangementInfo,
	getDeliveryInfo,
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
	const [form] = Form.useForm()
	const [state, setState] = useSetState<Partial<State>>({})

	const getDeliveryInfoExport = useMemoizedFn((exportType: number = 1, filePassword?: string) => {
		return new Promise<void>((resolve, reject) => {
			const { getParams } = tabsRef.current?.itemsRef[0]?.current ?? {}
			const { deliveryCreatedTime, plannedDeliveryTime, approvalTime, page, size, ...rest } = getParams?.() || {}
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
				approvalTimeEnd: approvalTimeEnd ? new Date(approvalTimeEnd) : void 0,
				exportType,
				filePassword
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

	const deliveryCountDown = useCountDown({ key: 'deliveryCountDown', onRequest: getDeliveryInfoExport })
	const deliveryAllCountDown = useCountDown({ key: 'deliveryAllCountDown', onRequest: getDeliveryInfoExport })

	const onCancel = useMemoizedFn(() => {
		form.resetFields()
		setState({ delivery: { ...state.delivery, export: false } })
	})

	const onExport = useMemoizedFn(() => {
		form.validateFields().then(({ filePassword }) => {
			deliveryAllCountDown.onStart(2, filePassword).then(onCancel)
		})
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
							onClick: () => deliveryCountDown.onStart()
						},
						{
							type: 'primary',
							src: '/order-management/shipment-tracking/download-delivery-info',
							loading: state.delivery?.loading,
							children: `导出发货信息${deliveryAllCountDown.timeRemain}`,
							disabled: deliveryAllCountDown.disabled,
							onClick: () => setState({ delivery: { ...state.delivery, export: true } })
						}
					],
					columns: delivery.columns,
					scroll: { x: 5400, y: 0 },
					onRequest: (
						info: Partial<{
							plannedDeliveryTime: number[]
							deliveryCreatedTime: number[]
							approvalTime: number[]
						}>
					) => {
						return new Promise(resolve => {
							const { plannedDeliveryTime, deliveryCreatedTime, approvalTime, ...rest } = info
							const [deliveryCreatedTimeStart, deliveryCreatedTimeEnd] = deliveryCreatedTime ?? []
							const [timeStart, timeEnd] = plannedDeliveryTime ?? []
							const [approvalTimeStart, approvalTimeEnd] = approvalTime ?? []
							const params = {
								...rest,
								scenarioType: 1,
								deliveryCreatedTimeStart: deliveryCreatedTimeStart
									? new Date(deliveryCreatedTimeStart)
									: void 0,
								deliveryCreatedTimeEnd: deliveryCreatedTimeEnd
									? new Date(deliveryCreatedTimeEnd)
									: void 0,
								plannedDeliveryTimeStart: timeStart ? new Date(timeStart) : void 0,
								plannedDeliveryTimeEnd: timeEnd ? new Date(timeEnd) : void 0,
								approvalTimeStart: approvalTimeStart ? new Date(approvalTimeStart) : void 0,
								approvalTimeEnd: approvalTimeEnd ? new Date(approvalTimeEnd) : void 0
							}
							setState({ delivery: { ...state.delivery, loading: true } })
							getDeliveryInfo(params)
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
								scenarioType: 1,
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
	return (
		<>
			<TableRender ref={tabsRef} tabs={tabs} />
			<Modal
				title={'设置Excel文件打开密码'}
				open={state.delivery?.export}
				okButtonProps={{ loading: deliveryAllCountDown.loading }}
				onCancel={onCancel}
				onOk={onExport}
			>
				<Space direction="vertical" style={{ width: '100%' }}>
					<Alert type="warning" showIcon message="敏感信息，请设置文件打开密码后再导出" />
					<Form form={form}>
						<Form.Item
							label="文件打开密码"
							name="filePassword"
							rules={[{ required: true, message: '请输入密码' }]}
						>
							<Input.Password placeholder="请输入密码" />
						</Form.Item>
					</Form>
				</Space>
			</Modal>
		</>
	)
}

export default Index
