import TableRender, { TableRefProps } from '@/components/table-render'
import { FC, useMemo, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { Alert, Form, Input, message, Modal, Space } from '@shared/deps/antd'
import { useNavigate } from 'react-router-dom'
import { useBoolean, useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import useCountDown from '@/hooks/use-count-down'

import { downloadOrderInfoTrackFilesByUniqueId, getDownloadOrderInfoTrackFormsKey, getOrderTrackingTableInfo, getTrackDownProgressByKey } from '@/api/order-management/order-tracking'
import dayjs from '@shared/deps/dayjs'
import { downloadDeliveryTrackFilesByUniqueId, getDeliveryIngo, getDownloadKey, getDownloadTrackDownProgress } from '@/api/order-management/shipment-tracking'
import { State } from './interface'

const Index: FC = () => {
	const tableRef = useRef<TableRefProps>(null)
	const [state, setState] = useSetState<Partial<State>>({})
	const [form] = Form.useForm()

	const [messageApi, contextHolder] = message.useMessage()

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
	const getDeliveryInfo = useMemoizedFn((exportType: number = 1, filePassword?: string) => {
		return new Promise<void>((resolve, reject) => {
			const { getParams } = tableRef?.current ?? {}
			const { deliveryCreatedTime, plannedDeliveryTime, page, size, ...rest } = getParams?.() || {}
			const [deliveryCreatedTimeStart, deliveryCreatedTimeEnd] = deliveryCreatedTime ?? []
			const [timeStart, timeEnd] = plannedDeliveryTime ?? []
			const params = {
				...rest,
				scenarioType: 2,
				deliveryCreatedTimeStart: deliveryCreatedTimeStart ? new Date(deliveryCreatedTimeStart) : void 0,
				deliveryCreatedTimeEnd: deliveryCreatedTimeEnd ? new Date(deliveryCreatedTimeEnd) : void 0,
				plannedDeliveryTimeStart: timeStart ? new Date(timeStart) : void 0,
				plannedDeliveryTimeEnd: timeEnd ? new Date(timeEnd) : void 0,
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
	const deliveryCountDown = useCountDown({ key: 'deliveryCountDown', onRequest: getDeliveryInfo })
	const deliveryAllCountDown = useCountDown({ key: 'deliveryAllCountDown', onRequest: getDeliveryInfo })

	const actions = useMemo(() => {
		console.log(deliveryCountDown, deliveryAllCountDown);
		return [
			{
				type: 'primary',
				src: '/second-order-management/shipment-tracking/export',
				children: `导出${deliveryCountDown.timeRemain}`,
				loading: state?.loading || deliveryCountDown.loading,
				disabled: deliveryCountDown.disabled,
				onClick: () => deliveryCountDown.onStart()
			},
			{
				type: 'primary',
				src: '/second-order-management/shipment-tracking/export-delivery-info',
				loading: state?.loading,
				children: `导出发货信息${deliveryAllCountDown.timeRemain}`,
				disabled: deliveryAllCountDown.disabled,
				onClick: () => setState({ export: true })
			}
		]
	}, [state, deliveryCountDown, deliveryAllCountDown])

	const onCancel = useMemoizedFn(() => {
		form.resetFields()
		setState({ export: false })
	})
	const onExport = useMemoizedFn(() => {
		form.validateFields().then(({ filePassword }) => {
			deliveryAllCountDown.onStart(2, filePassword).then(onCancel)
		})
	})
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
		<Modal
			title={'设置Excel文件打开密码'}
			open={state?.export}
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
}

export default Index
