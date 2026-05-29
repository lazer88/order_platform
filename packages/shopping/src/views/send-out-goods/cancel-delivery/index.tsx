import TableRender, { TableRefProps } from '@/components/table-render'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { FC, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { useMemoizedFn, useSetState } from 'ahooks'
import { ITableData } from './interface'
import { getDeliveryCancelList, payDeliveryCancelApply } from '@/api/send-out-goods/send-order/cancel-delivery'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'

const Index: FC = () => {
	const tableForm = useRef<TableRefProps>(null)

	const navigate: any = useNavigate()
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const onRequest = useMemoizedFn(async (formData: any) => {
		const { createdTime } = formData
		const params = {
			...formData,
			createdTimeStart: createdTime ? createdTime[0] : null,
			createdTimeEnd: createdTime ? createdTime[1] : null
		}
		return new Promise<{ records: Partial<IDeliveryCancelApplyListItem>[]; total: number }>((resolve, reject) => {
			getDeliveryCancelList(params).then(res => {
				if (res.code == '00000') {
					resolve({ records: res.data?.records || [], total: res.data?.total || 0 })
				}
			})
		})
	})

	const seeDetail = useMemoizedFn(record => {
		navigate(toPath('/send-out-goods/cancel-delivery/detail'), {
			state: { id: record.id, processInstanceId: record.processInstanceId }
		})
	})

	const getOperate = useMemoizedFn((record: any): Record<string, { permiss: string; content: JSX.Element }> => {
		return {
			审批: {
				permiss: 'approve',
				content: (
					<Typography.Link
						onClick={() => {
							navigate(toPath('/send-out-goods/cancel-delivery/approve'), {
								state: {
									businessKey: record.id,
									processInstanceId: record.processInstanceId,
									path: toPath('/send-out-goods/cancel-delivery'),
									processKey: 'order_delivery_cancel_apply'
								}
							})
						}}
					>
						审批
					</Typography.Link>
				)
			},
			查看: {
				permiss: 'detail',
				content: (
					<Typography.Link
						onClick={() => {
							seeDetail(record)
						}}
					>
						查看
					</Typography.Link>
				)
			},
			支付: {
				permiss: 'pay',
				content: (
					<Typography.Link
						onClick={() => {
							payDeliveryCancelApply(record.id)
								.then(res => {
									if (res.code == '00000' && res.data.cashierUrlOfPC) {
										window.open(
											res.data?.cashierUrlOfPC +
											'&ticket=' +
											res.data?.ticket
										)
									}
								})
								.catch(err => {
									console.log(err)
									if (err?.response?.data?.popupType == 1) return
									setModal_obj({
										open: true,
										title: '操作失败',
										closeButtonProps: { show: false },
										okButtonProps: { value: '查看取消申请单' },
										contTxt: {
											title: '跳转收银台',
											txt: err?.response?.data?.msg,
											warn: '操作失败，请检查！'
										},
										onOk: () => {
											seeDetail(record)
										}
									})
								})
						}}
					>
						支付
					</Typography.Link>
				)
			}
		}
	})

	const seeDeliveryDetail = useMemoizedFn((record: IDeliveryCancelApplyListItem) => {
		navigate(toPath('/send-out-goods/send-order/detail'), { state: { id: record.orderDeliveryInfoId } })
	})

	return (
		<>
			<TableRender
				ref={tableForm}
				query={{ properties: getSearchSchema() }}
				columns={getTableColumns(getOperate, seeDeliveryDetail, seeDetail)}
				scroll={{ x: 1830, y: 500 }}
				onRequest={onRequest}
				rowKey={'id'}
			/>
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				{...modal_obj}
			></MyModal>
		</>
	)
}

export default Index
