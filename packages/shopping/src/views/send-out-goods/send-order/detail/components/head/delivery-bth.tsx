import { Button, Modal, message } from '@shared/deps/antd'
import { memo, useEffect, useRef, useState } from '@shared/deps/react'
import modules from './head.module.scss'
import FormRender, { FormInstance } from '@/components/form-render'
import { deliverySchema } from '@/views/send-out-goods/send-order/config'
import EditDelivery from './edit-delivery'
import { getDeliveryMethod } from '@/api/send-out-goods/send-order/add'
import { editDeliveryInfo } from '@/api/send-out-goods/send-order'
import { useSetState } from '@shared/deps/ahooks'
import { ConfirmProps } from '@/components/confirm-modal'
import ComModal from '@/components/confirm-modal'
import dayjs from '@shared/deps/dayjs'
import Template from '@/components/template'
import { getBtnJurisdiction } from '@/utils/common'

interface Props {
	dict: Record<string, any>
	detail: any
	updateOrderList: Function
	getDetail: Function
}

export default memo((props: Props) => {
	const { dict, detail, updateOrderList, getDetail } = props
	console.log(detail)
	const [editDeliveryOpen, setEditDeliveryOpen] = useState<boolean>(false)
	const formRef = useRef<FormInstance>(null)
	// const [configDelivery, setConfigDelivery] = useState<{ label: string; value: string }[]>([])
	const [modalData, setModalData] = useSetState<ConfirmProps>({
		title: '',
		description: '',
		visible: false
	})
	const [buttonDisabled, setButtonDisabled] = useState(false)

	const onMount = () => {
		console.log(formRef)
		detail?.consigneeInfoDTO?.pickupTime &&
			formRef.current?.setValueByPath(
				'selfPickUp',
				dayjs(detail?.consigneeInfoDTO?.pickupTime).format('YYYY-MM-DD HH:mm')
			)
	}
	// const getDelivery = () => {
	// 	const orderId = detail?.consigneeInfoDTO?.orderInfoId
	// 	console.log(orderId)
	// 	if (orderId) {
	// 		getDeliveryMethod(orderId).then((res: any) => {
	// 			console.log(res)
	// 			if (res.code === '00000') {
	// 				let configData = []
	// 				if (res.data?.length > 0) {
	// 					if (res.data[0] === 'all') {
	// 						configData = dict.map.order_delivery_method
	// 					} else {
	// 						configData = dict.map.order_delivery_method.filter((i: { value: string }) =>
	// 							res.data?.includes(i.value)
	// 						)
	// 					}
	// 				} else {
	// 					configData = dict.map.order_delivery_method
	// 				}
	// 				setConfigDelivery(configData)
	// 			}
	// 		})
	// 	} else {
	// 		setConfigDelivery(dict.map.order_delivery_method)
	// 	}
	// }

	const onOk = () => {
		console.log(detail)
		// console.log(formRef.current?.getHiddenValues().editingKey)
		// if (formRef.current?.getHiddenValues().editingKey) return message.error('请完成编辑')
		formRef.current?.validateFields().then((values: any) => {
			console.log(values.editDelivery[0])
			if (detail?.consigneeInfoDTO?.deliveryType == 2 && !values.editDelivery[0]?.idCardNumber) {
				message.error('身份证号码为空，请先补充后再选择')
				return
			}
			const deliveryType = detail?.consigneeInfoDTO?.deliveryType
			const params = {
				...values.editDelivery[0],
				orderDeliveryInfoId: detail.id,
				id: detail?.consigneeInfoDTO?.id,
				deliveryType,
				detailedAddress: values.editDelivery[0].detailedAddress || values.editDelivery[0].detailAddress, //  接口返回的字段名称和提交的不一致,导致需要转换
				areaCode: values.editDelivery[0].downtownCode || values.editDelivery[0].areaCode,
				areaName: values.editDelivery[0].downtownName || values.editDelivery[0].areaName,
				...(deliveryType === '1'
					//  小库需要增加仓库编码
					? { companyWarehouseCode: values.editDelivery[0]?.warehouseCode, warehouseCode: undefined }
					: {})
			}
			console.log(params)
			// return
			editDeliveryInfo(params)
				.then((res: any) => {
					if (res.code == '00000') {
						message.success('修改成功')
						updateOrderList()
						getDetail()
						setEditDeliveryOpen(false)
					}
				})
				.catch(err => {
					console.log(err)
					if (err?.msg && err?.popupType === 2) {
						setModalData({
							visible: true,
							title: '操作失败',
							width: 360,
							description: '修改配送信息',
							content: err?.msg,
							warningMsg: '操作失败，请检查！',
							footer: [
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确定
								</Button>
							]
						})
					}
				})
		})
	}

	return (
		<>
			<Template open={getBtnJurisdiction('/send-out-goods/send-order/edit-delivery')}>
				<Button onClick={() => setEditDeliveryOpen(true)} className={modules.myButton}>
					修改配送信息
				</Button>
			</Template>

			<Modal
				open={editDeliveryOpen}
				width={1200}
				onCancel={() => setEditDeliveryOpen(false)}
				title="修改配送信息"
				onOk={onOk}
				destroyOnHidden
				okButtonProps={{ disabled: buttonDisabled }}
			>
				<FormRender
					schema={deliverySchema(dict, setButtonDisabled, detail?.consigneeInfoDTO?.deliveryType?.toString())}
					onMount={onMount}
					ref={formRef}
					widgets={{ EditDelivery }}
				/>
			</Modal>
			<ComModal {...modalData} onCancel={() => setModalData({ visible: false })} />
		</>
	)
})
