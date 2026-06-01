import useLocation from '@/hooks/use-location'
import TableConfig from '@/components/table-config'
import TitleBar from '@/components/title-bar'
import { Button, Descriptions, Divider, message, Space, Timeline, Typography } from 'antd'
import { FC, useContext, useEffect, useMemo, useState } from 'react'
import { getDetailColumns, getFailReasonColumns, headerSchema } from './config'
import { PContextProps } from '../../delivery/approve/interface'

import { AContext } from '@/components/approval'
import {
	applyCancelDeliveryCompleteTask,
	getDeliveryCancelApplyDetail,
	getDeliveryCancelApplyDetailByDeliveryId
} from '@/api/order-mangement/delivery/cancel-delivery'
import { IOrderDeliveryCancelApplyDetail } from '@/interface/send-out-goods/cancel-delivery'
import Template from '@/components/template'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useSetState, useMemoizedFn } from 'ahooks'

import CancelTimeline from './components/timeline'
import style from './index.module.scss'
import FileShow from '@/components/file-show'

const Index: FC<Partial<PContextProps>> = props => {
	const { onUpdateConfig } = props
	const { state } = useLocation()
	const cancelDeliveryId = state?.businessKey || state?.id
	const deliveryId = state?.deliveryId
	const { toggle, onAsyncInit, onCancel, onParamsHandler, onSetApprovalState } = useContext(AContext)

	const [data, setData] = useState<IOrderDeliveryCancelApplyDetail>()
	const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })
	const [resultData, setResultData] = useState<Omit<ModuleProps, 'onOk'>>({
		visible: false,
		contTxt: {
			columns: [
				{
					title: '明细行行号',
					dataIndex: 'orderDeliveryPlanItemCode',
					render: (v: any) => v ?? '--'
				},
				{
					title: '商品编码',
					dataIndex: 'commodityCode',
					render: (v: any) => v ?? '--'
				},
				{
					title: '错误原因',
					dataIndex: 'errorMessage',
					render: (v: any) => v ?? '--'
				}
			],
			warn: '以下订单明细行不能进行取消，请调整后再提交'
		},
		title: '提交失败'
	})

	const onSubmit = useMemoizedFn(async () => {
		onParamsHandler?.().then(async params => {
			const obj = {
				cancelApplyId: cancelDeliveryId ?? data?.applyCancelId, // 从发货单进入没有cancelDeliveryId
				taskHandleInfo: {
					...params,
					businessDataJson: null
				}
			}
			onSetApprovalState?.({ submit: true })
			applyCancelDeliveryCompleteTask(obj)
				.then(res => {
					const data = res.data
					if (data.resultDTOList?.length) {
						setResultData({
							...resultData,
							visible: true,
							contTxt: {
								...resultData.contTxt,
								list: data.resultDTOList
							}
						})
						onSetApprovalState?.({ submit: false })
						return
					}
					if (data.errorMessage) {
						setModalData({
							title: '操作失败',
							visible: true,
							description: '提交失败',
							content: data.errorMessage,
							warningMsg: '无法操作，请进行检查！',
							footer: [
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确定
								</Button>
							]
						})
						onSetApprovalState?.({ submit: false })
						return
					}
					message.success('审批成功')
					onCancel?.()
				})
				.catch(e => {
					const data = e?.response?.data ?? e?.data
					if (data?.popupType === 2) {
						setModalData({
							title: '操作失败',
							visible: true,
							description: '提交失败',
							content: data.msg,
							warningMsg: '无法操作，请进行检查！',
							footer: [
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确定
								</Button>
							]
						})
					}
					onSetApprovalState?.({ submit: false })
				})
		})
	})

	useEffect(() => {
		console.log('deliveryId', cancelDeliveryId)
		if (cancelDeliveryId || deliveryId) {
			toggle?.()
			onAsyncInit?.()
				.then(taskInfo => {
					const { taskKey } = taskInfo ?? {}
					const params = taskKey
						? {
								okButtonProps: {
									onClick: onSubmit
								},
								cancelButtonProps: {
									value: undefined
								}
						  }
						: {
								okButtonProps: {
									show: false
								},
								cancelButtonProps: {
									value: '关闭'
								}
						  }
					onUpdateConfig?.(params)
					// 发货单过来的
					if (deliveryId) {
						getDeliveryCancelApplyDetailByDeliveryId(deliveryId)
							.then(res => {
								setData(res.data)
							})
							.finally(() => {
								toggle?.()
							})
					} else {
						getDeliveryCancelApplyDetail(cancelDeliveryId)
							.then(res => {
								setData(res.data)
							})
							.finally(() => {
								toggle?.()
							})
					}
				})
				.catch(() => {
					toggle?.()
				})
		}
	}, [])

	return (
		<div>
			<Typography.Text strong>申请单号：{data?.applyCode ?? '--'}</Typography.Text>
			<div className={style.header_info}>
				{headerSchema.map((item, index) => {
					const { title, dataIndex } = item
					return (
						<Space className={style.header_info_item} direction="vertical" key={index}>
							<Typography.Text type="secondary">{title}</Typography.Text>
							<Typography.Text className={style.header_info_item_value}>
								{data?.[dataIndex as keyof IOrderDeliveryCancelApplyDetail] ?? '--'}
							</Typography.Text>
						</Space>
					)
				})}
			</div>
			<Divider />
			<TitleBar label="基本信息" />
			<div style={{ marginLeft: '48px', marginBottom: '16px' }}>
				<Descriptions column={1} style={{ width: '600px' }}>
					{/* <Descriptions.Item label="创建人" span={2}>
						{data?.createdByName}
					</Descriptions.Item> */}
					<Descriptions.Item label="原因说明">{data?.reason}</Descriptions.Item>
					<Descriptions.Item label="附件">
						<FileShow
							file={data?.orderFileDTOList?.map(v => ({
								...v,
								fileName: v.name,
								src: v.ossUrl,
								id: v.id,
								size: v.size
							}))}
						></FileShow>
					</Descriptions.Item>
				</Descriptions>
			</div>
			<TitleBar label="商品明细" />
			<TableConfig
				columns={getDetailColumns()}
				pagination={false}
				style={{ marginBottom: '16px' }}
				dataSource={data?.orderDeliveryInfoCancelApplyDetailDTOList || []}
				tableId="commodityDetail"
			/>
			<Template open={!!data?.orderDeliveryInfoCancelProgressDTOList?.length}>
				<TitleBar label="取消进度" />
				<CancelTimeline progressList={data?.orderDeliveryInfoCancelProgressDTOList} />
			</Template>
			{/* 取消失败状态下展现 */}
			<Template open={!!data?.orderDeliveryInfoCancelFailRecordDTOList?.length}>
				<TitleBar label="取消失败记录" />
				<div style={{ marginBottom: '16px' }}>以下商品取消失败，请查看具体失败原因</div>
				<TableConfig
					columns={getFailReasonColumns()}
					pagination={false}
					dataSource={data?.orderDeliveryInfoCancelFailRecordDTOList || []}
					style={{ marginBottom: '16px' }}
					tableId="failReason"
				/>
			</Template>

			<ResultModal
				{...resultData}
				footer={[
					<Button
						type="primary"
						onClick={() => {
							setResultData({ ...resultData, visible: false })
						}}
					>
						确定
					</Button>
				]}
				onOk={() => {
					setResultData({ ...resultData, visible: false })
				}}
			/>
			<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
		</div>
	)
}

export default Index
