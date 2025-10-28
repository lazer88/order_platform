import { useEffect, useRef } from '@shared/deps/react'
import { useNavigate } from 'react-router-dom'
import { Button, message } from '@shared/deps/antd'
import ComModal, { ConfirmProps } from '@/components/confirm-modal'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { PlusOutlined } from '@/assets/images/icons'
import DrawerView from '@/components/drawer'
import modules from './index.module.scss'
import ReactBus from '@/utils/react-bus'
import { schemaSearch, tabColumns } from './config'
import type { orderColumns } from './config'
import {
	cancleDelivery,
	checkDeliveryNode,
	executeFullOrderCancel,
	getDeliveryList,
	sendOrderPaymentCreate
} from '@/api/send-out-goods/send-order'
import { getBtnJurisdiction, getDictDetails } from '@/utils/common'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { ObjectMapStructure } from '@/utils/dict.handler'
import Template from '@/components/template'
import Progress from '@/views/approval/components/progress'
import TableRender, { TableRefProps } from '@/components/table-render'
// const { APP_ENV } = store.getState().counter
type SearchProps = {
	current?: number
	size?: number
}
type LocationState = {
	search: {
		saleCode?: string
		deliveryType?: string
		deliveryStatusList?: string[]
		codeLike?: string
		orderCodeLike?: string
		customerName?: string
		plannedDeliveryTime?: string[]
		orderType?: string
		refundSupplementStatusList?: string[]
	}
	pageSize: number
	current: number
	total: number
	loading: boolean
}
const dict = await getDictDetails(
	'order_delivery_status,order_delivery_info_type,finance_wallet_account_type,order_type,order_delivery_type,order_delivery_refund_supplement_status,order_delivery_cancel_apply_status,order_delivery_cancel_refund_status,order_delivery_cancel_status,order_delivery_receipt_file_status',
	false,
	ObjectMapStructure
)
// console.log(dict)

export default function index() {
	const navigate: any = useNavigate()
	const tableForm = useRef<TableRefProps>(null)

	const [modalData, setModalData] = useSetState<ConfirmProps>({
		title: '',
		description: '',
		visible: false
	})
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})

	const [approvalData, setApprovalData] = useSetState({ open: false, processInstanceId: '' })

	useEffect(() => {
		if (dict?.map && tableForm?.current) {
			const list = dict?.map.order_delivery_status?.filter((i: any) =>
				['77', '123', '22', '23', '80', '81', '82', '83', '17', '84', '163'].includes(i.value)
			)
			tableForm?.current?.setSchemaByPath?.('deliveryStatusList', {
				props: { options: list }
			})
		}
	}, [dict, tableForm.current])

	//新增发货单
	const addSendOrder = () => {
		// console.log('新增发货单')
		navigate('/send-out-goods/send-order/add')
	}
	// 查看详情
	const seeDetail = (e: orderColumns) => {
		// console.log(e)
		navigate('/send-out-goods/send-order/detail', { state: { id: e.id } })
	}

	//  取消发货单
	const cancelSend = (record: orderColumns) => {
		// 外仓单需要先调接口
		if (record.deliveryInfoType === 2) {
			checkDeliveryNode(record?.id).then(({ data }) => {
				if (data === false) {
					setModalData({
						visible: true,
						title: '取消确认',
						width: 360,
						description: (
							<>
								<div style={{ fontWeight: 'bold' }}>取消发货单</div>
								<div style={{ fontWeight: 'normal', padding: '8px 0' }}>
									取消后，发货单将失效，不可用
								</div>
							</>
						),
						warningMsg: '请确认，是否继续？',
						footer: [
							<>
								<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
									我再想想
								</Button>
								<Button
									style={{ borderColor: 'red', color: 'red' }}
									loading={modalData?.loading}
									onClick={() => cancelWhole(record?.id)}
								>
									取消发货单
								</Button>
							</>
						]
					})
				}
				if (data === true) navigate('/send-out-goods/cancel-delivery/add', { state: { id: record?.id } })
			})
		} else {
			setModalData({
				visible: true,
				title: '取消确认',
				width: 360,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>取消发货单</div>
						<div style={{ fontWeight: 'normal', padding: '8px 0' }}>取消后，发货单将失效，不可用</div>
					</>
				),
				warningMsg: '请确认，是否继续？',
				footer: [
					<>
						<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
							我再想想
						</Button>
						<Button
							style={{ borderColor: 'red', color: 'red' }}
							loading={modalData?.loading}
							onClick={() => cancleSend(record)}
						>
							取消发货单
						</Button>
					</>
				]
			})
		}
	}

	const cancleSend = useMemoizedFn((record: orderColumns) => {
		setModalData({
			footer: [
				<>
					<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
						我再想想
					</Button>
					<Button style={{ borderColor: 'red', color: 'red' }} loading={true}>
						取消发货单
					</Button>
				</>
			]
		})
		cancleDelivery({ id: record?.id, code: record?.code })
			.then((res: any) => {
				if (res.code == '00000') {
					// getList()
					tableForm.current?.tableInit()
					message.success('发货单取消成功')

					setModalData({ visible: false, loading: false })
				}
			})
			.catch(err => {
				console.log(err)
				setModalData({ visible: false, loading: false })
				if (err?.response?.data?.popupType == 1) return
				setModalData({
					visible: true,
					title: '操作失败',
					width: 360,
					description: (
						<>
							<div style={{ fontWeight: 'bold' }}>取消发货单</div>
							<div style={{ fontWeight: 'normal', padding: '8px 0' }}>{err?.response?.data?.msg}</div>
						</>
					),
					warningMsg: '操作失败，请检查！',
					footer: [
						<>
							<Button type="primary" onClick={() => setModalData({ visible: false })}>
								确认
							</Button>
						</>
					]
				})
			})
	})

	// 取消审批单
	const cancelApprove = useMemoizedFn((record: orderColumns) => {
		navigate('/send-out-goods/send-order/cancel-approve', {
			state: { deliveryId: record?.id, processInstanceId: record?.cancelProcessInstanceId }
		})
	})

	//  整单取消
	const cancelWhole = useMemoizedFn((id: number) => {
		setModalData({ visible: false })
		executeFullOrderCancel(id)
			.then(({ data }) => {
				if (data) {
					tableForm.current?.tableInit()
					message.success('发货单取消成功')
				}
			})
			.catch(err => {
				if (err?.response?.data?.popupType === 2) {
					setModalData({
						visible: true,
						title: '操作失败',
						width: 360,
						description: (
							<>
								<div style={{ fontWeight: 'bold' }}>取消发货单</div>
								<div style={{ fontWeight: 'normal', padding: '8px 0' }}>{err?.response?.data?.msg}</div>
							</>
						),
						warningMsg: '操作失败，请检查！',
						footer: [
							<>
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确认
								</Button>
							</>
						]
					})
				}
			})
	})

	const goPay = (key: string, deliveryId: number) => {
		console.log('去支付', key, deliveryId)
		// let callbackUrl = ''

		sendOrderPaymentCreate({
			callbackType: 1,
			orderDeliveryInfoId: deliveryId,
			selectedPaymentAccountType: key
		})
			.then((res: any) => {
				if (res.code == '00000' && res.data.createResult) {
					window.open(res.data?.preTradeUrl?.cashierUrlOfPC + '&ticket=' + res.data?.preTradeUrl?.ticket)
				}
			})
			.catch(err => {
				console.log(err)
				if (err?.response?.data?.popupType == 1) return
				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '查看发货单' },
					contTxt: {
						title: '跳转收银台',
						txt: err?.response?.data?.msg,
						warn: '操作失败，请检查！'
					},
					onOk: () => {
						navigate('/send-out-goods/send-order/detail', { state: { id: deliveryId } })
					}
				})
			})
	}

	//  打开审批进度抽屉
	const openApprovalProgress = useMemoizedFn((processInstanceId: string) => {
		setApprovalData({
			open: true,
			processInstanceId: processInstanceId
		})
	})

	const onRequest = useMemoizedFn(async (formData: any) => {
		return new Promise<{ records: Partial<orderColumns>[]; total: number }>((resolve, reject) => {
			const { plannedDeliveryTime } = formData
			const params = {
				...formData,
				plannedDeliveryTimeStart: plannedDeliveryTime ? plannedDeliveryTime[0] : null,
				plannedDeliveryTimeEnd: plannedDeliveryTime ? plannedDeliveryTime[1] : null
			}
			delete params.plannedDeliveryTime
			getDeliveryList(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	return (
		<div className={modules['product-auth']}>
			<TableRender
				ref={tableForm}
				query={{ properties: schemaSearch }}
				actions={
					<Template open={getBtnJurisdiction('/send-out-goods/send-order/add')}>
						<Button type="primary" onClick={addSendOrder}>
							<PlusOutlined />
							新增发货单
						</Button>
					</Template>
				}
				columns={tabColumns({ seeDetail, cancelSend, cancelApprove, goPay, openApprovalProgress }, dict)}
				scroll={{ x: 1830, y: 500 }}
				onRequest={onRequest}
				rowKey={'id'}
			/>
			<ComModal {...modalData} onCancel={() => setModalData({ visible: false })} />
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				{...modal_obj}
			></MyModal>
			<Progress
				open={approvalData.open}
				processInstanceId={approvalData.processInstanceId}
				onClose={() => setApprovalData({ open: false })}
			/>
		</div>
	)
}
