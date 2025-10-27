import { getRefundAdjustmentByDeliveryId, getTransactionBillByDeliveryId } from '@/api/finance/invoicing'
import { refundAdjustmentInfoMap } from './config'
import type { AddressInfoHandlerProps, InvoiceColumns } from './interface'
import type { RefundAdjustmentInfo } from './refund-adjustment-info/interface'

const addressInfoHandler: AddressInfoHandlerProps = (...reslut) => {
	const [provinceCode, provinceName, cityCode, cityName, downtownCode, downtownName, details] = reslut
	console.log(reslut)
	if (!details) return
	return {
		code: [provinceCode, cityCode, downtownCode],
		region: [provinceName, cityName, downtownName],
		details
	}
}

const fromDataHandler = (values: Partial<InvoiceColumns>) => {
	const {
		registrationProvinceCode,
		registrationProvinceName,
		registrationCityCode,
		registrationCityName,
		registrationDowntownCode,
		registrationDowntownName,
		registrationDetailAddress,
		ticketCollectionProvinceCode,
		ticketCollectionProvinceName,
		ticketCollectionCityCode,
		ticketCollectionCityName,
		ticketCollectionDowntownCode,
		ticketCollectionDowntownName,
		ticketCollectionDetailAddress,
		...reslut
	} = values
	const formData = {
		registrationAddress: addressInfoHandler(
			registrationProvinceCode,
			registrationProvinceName,
			registrationCityCode,
			registrationCityName,
			registrationDowntownCode,
			registrationDowntownName,
			registrationDetailAddress
		),
		ticketCollectionAddress: addressInfoHandler(
			ticketCollectionProvinceCode,
			ticketCollectionProvinceName,
			ticketCollectionCityCode,
			ticketCollectionCityName,
			ticketCollectionDowntownCode,
			ticketCollectionDowntownName,
			ticketCollectionDetailAddress
		),
		...reslut
	}
	return formData
}

const getRefundAdjustmentInfo = (deliveryInfoId: number = 0) => {
	// TODO: 获取退款调整信息
	return new Promise<RefundAdjustmentInfo>((resolve, reject) => {
		if (refundAdjustmentInfoMap[deliveryInfoId]) {
			resolve(refundAdjustmentInfoMap[deliveryInfoId])
		} else {
			const list = [
				getRefundAdjustmentByDeliveryId({ deliveryInfoId }),
				getTransactionBillByDeliveryId({ deliveryInfoId })
			]
			Promise.all(list)
				.then(result => {
					const [{ data: refundAdjustment }, { data: transactionBill }] = result
					refundAdjustmentInfoMap[deliveryInfoId] = {
						refundAdjustment,
						transactionBill
					}
					resolve(refundAdjustmentInfoMap[deliveryInfoId])
				})
				.catch(reject)
		}
	})
}

export { fromDataHandler, getRefundAdjustmentInfo }
