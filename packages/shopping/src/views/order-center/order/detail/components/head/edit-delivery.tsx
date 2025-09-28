import FormRender, { FormInstance } from '@/components/form-render'
import themeConfigToken from '@/const/theme-config-token'
import { deliverySchema } from '@/views/send-out-goods/send-order/config'
import { Button, Input, Modal, message } from '@shared/deps/antd'
import React, { useRef, useState, memo, useEffect } from '@shared/deps/react'
import { editConsigneeInfo, getConsigneeInfoById } from '@/api/order/detail'
import EditDelivery from '@/views/send-out-goods/send-order/detail/components/head/edit-delivery'
import { getDeliveryMethod } from '@/api/send-out-goods/send-order/add'
import { useSetState } from '@shared/deps/ahooks'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { ExpandedDataType } from '../deliver-detail'
import { TypeDeliveryType } from '@/views/send-out-goods/send-order/add/components/delivery-info/interface'
import dayjs from '@shared/deps/dayjs'
type Props = {
	dict: any
	// setEditDeliveryOpen:any
	// editDelivery:any
	getDetail: () => void
	detail: any
	updateOrderList: () => void
}
export default memo((props: Props) => {
	const [editDeliveryOpen, setEditDeliveryOpen] = useState<boolean>(false)
	const { dict, detail, getDetail, updateOrderList } = props
	const [buttonDisabled, setButtonDisabled] = useState(false)
	console.log('detail?.consigneeInfoDTO', detail)
	const [consigneeInfoDTO, setConsigneeInfoDTO] = useState<ExpandedDataType>()
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const formRef = useRef<FormInstance>(null)
	// 修改配送信息
	const putEditDelivery = () => {
		console.log(detail)
		// console.log(formRef.current?.getHiddenValues().editingKey)
		if (formRef.current?.getHiddenValues().editingKey) return message.error('请完成编辑')
		formRef.current?.validateFields().then((values: any) => {
			if (consigneeInfoDTO?.deliveryType == '2' && !values.editDelivery[0]?.idCardNumber) {
				message.error('身份证号码为空，请先补充后再选择')
				return
			}
			console.log(values, consigneeInfoDTO)
			let choose_delivery = values.editDelivery?.[0]
			const params = {
				deliveryMethod: consigneeInfoDTO?.deliveryMethod,
				deliveryType: consigneeInfoDTO?.deliveryType,
				consigneeName:
					Number(consigneeInfoDTO?.deliveryType) == 1 ? choose_delivery.consigneeName : choose_delivery.name,
				consigneePhoneNumber:
					Number(consigneeInfoDTO?.deliveryType) == 1
						? choose_delivery.consigneePhoneNumber
						: choose_delivery.mobilePhone,
				orderInfoId: detail.id,
				id: consigneeInfoDTO?.id || 66,
				warehouseCode: values.warehouseCode,
				companyWarehouseCode: choose_delivery?.warehouseCode,
				...(consigneeInfoDTO?.deliveryType == '3'
					? {
						//  自提
						idCardNumber: choose_delivery.idCardNumber,
						licensePlateNumber: choose_delivery.licensePlateNumber,
						pickupTime: new Date(values.selfPickUp).getTime()
					}
					: {
						//  收货
						provinceName: choose_delivery.provinceName,
						provinceCode: choose_delivery.provinceCode,
						cityName: choose_delivery.cityName,
						cityCode: choose_delivery.cityCode,
						areaName: choose_delivery.downtownName || choose_delivery.areaName,
						areaCode: choose_delivery.downtownCode || choose_delivery.areaCode,
						townName: choose_delivery.townName,
						townCode: choose_delivery.townCode,
						detailedAddress: choose_delivery.detailAddress || choose_delivery.detailedAddress
					})
			}
			// return console.log(params)

			editConsigneeInfo(params)
				.then((res: any) => {
					if (res.code == '00000') {
						message.success('修改成功')
						getDetail()
						setEditDeliveryOpen(false)
						updateOrderList()
					}
				})
				.catch((err: any) => {
					if (err?.response?.data?.popupType == 1) return

					setModal_obj({
						open: true,
						title: '操作失败',
						loading: false,
						closeButtonProps: { show: false },
						okButtonProps: { value: '确定' },
						onOk: () => {
							setModal_obj({ open: false })
						},
						contTxt: {
							title: '修改配送信息',
							txt: err?.response?.data?.msg,
							warn: '操作失败，请检查！'
						}
					})
				})
		})
	}

	const toEditConsignee = async () => {
		let res: any = await getConsigneeInfoById(detail.id)
		console.log(res)
		setConsigneeInfoDTO(res.data)
		setEditDeliveryOpen(true)
	}
	const onMount = () => {
		console.log(formRef, consigneeInfoDTO)
		consigneeInfoDTO?.pickupTime &&
			formRef.current?.setValueByPath(
				'selfPickUp',
				dayjs(consigneeInfoDTO?.pickupTime).format('YYYY-MM-DD HH:mm')
			)
	}
	return (
		<>
			<Button
				style={{
					color: themeConfigToken.colorPrimary,
					borderColor: themeConfigToken.colorPrimary
				}}
				onClick={toEditConsignee}
			>
				修改配送信息
			</Button>

			<Modal
				open={editDeliveryOpen}
				width={1200}
				onCancel={() => setEditDeliveryOpen(false)}
				title="修改配送信息"
				onOk={putEditDelivery}
				okButtonProps={{ disabled: buttonDisabled }}
				destroyOnHidden
			>
				<FormRender
					schema={deliverySchema(dict, setButtonDisabled, consigneeInfoDTO?.deliveryType!)}
					ref={formRef}
					onMount={onMount}
					widgets={{ EditDelivery }}
				/>
			</Modal>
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
})
