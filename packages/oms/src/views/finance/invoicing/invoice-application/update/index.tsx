import useLocation from '@/hooks/use-location'
import React, { useEffect } from 'react'
import Create from '../create'
import { useBoolean, useMemoizedFn } from 'ahooks'
import {
	getApplicationInfoUpdateById,
	getApplicationInvoiceInfoUpdateById,
	getApplicationInvoiceUpdateOfCommodityInfoById
} from '@/api/finance/invoicing'

import { eventBus } from '@/utils/common'
import { Spin } from 'antd'
import Template from '@/components/template'
import { getInvoiceInfoHander } from '../create/components/invoice-filling/util'

const Index: React.FC = () => {
	const { state: History } = useLocation()
	const [loading, { setTrue, setFalse }] = useBoolean(false)
	const init = useMemoizedFn(() => {
		const { id, invoiceFilling } = History ?? {}
		if (!invoiceFilling?.invoiceId) {
			const list = [
				getApplicationInfoUpdateById(id).then(({ data }) => data),
				getApplicationInvoiceInfoUpdateById(id).then(({ data }) => data),
				getApplicationInvoiceUpdateOfCommodityInfoById(id).then(({ data }) => data)
			]
			setTrue()
			Promise.all(list)
				.then(([applicationInfo, invoiceInfo, invoiceCommodityInfo]) => {
					const {
						sellerSubject,
						sellerSubjectName,
						purchaserOutletsId,
						purchaserOutletsName,
						recipientIdList
					} = applicationInfo
					const commodityList = invoiceCommodityInfo.map((item: any) => {
						const {
							applyDeliveryQty,
							applyInvoiceQty,
							currentInvoiceQty,
							taxPrice,
							priceType,
							priceCode,
							deliveryTime,
							deliveryInfoDetailId,
							actualShippedQty,
							applyInvoiceQtyExcludingCurrent,
							deliveryLineCode,
							productLine,
							saleOrder,
							orderCreatedTime,
							equipmentDeliveryAddress,
							deliveryCreatedTime,
							paymentTime
						} = item
						return {
							...item,
							id: deliveryInfoDetailId,
							code: deliveryLineCode,
							customerName: purchaserOutletsName,
							channelOutletsId: purchaserOutletsId,
							supplier: sellerSubject,
							supplierOutletsId: sellerSubject,
							productLine,
							supplierName: sellerSubjectName,
							commodityPrice: taxPrice,
							commodityQty: applyDeliveryQty,
							appliedInvoicesQty: applyInvoiceQtyExcludingCurrent,
							currentInvoiceQuantity: currentInvoiceQty,
							commodityPriceType: priceType,
							priceApplicationCode: priceCode,
							actualDeliveryTime: deliveryTime,
							releaseQty: actualShippedQty,
							sorderCodeList: saleOrder?.split(','),
							orderInfoCreatedTime: orderCreatedTime,
							equipmentDeliveryAddress: {
								provinceName: equipmentDeliveryAddress
							},
							deliveryInfoCreatedTime: deliveryCreatedTime,
							paymentTime
						}
					})
					const commoditySelect = {
						formData: {
							channelOutletsId: purchaserOutletsId
						},
						selectedRows: commodityList
					}
					const invoiceInfoData = getInvoiceInfoHander(invoiceInfo)
					const invoiceFilling = {
						invoiceId: invoiceInfo.invoiceId,
						formData: {
							...invoiceInfoData,
							customerName: purchaserOutletsName,
							supplierName: '珠海格力电器股份有限公司香洲分公司',
							recipientIdList,
							commodityList
						}
					}
					eventBus.$emit('update-sub-menu', { ...History, active: 1, commoditySelect, invoiceFilling })
				})
				.finally(setFalse)
		}
	})

	useEffect(init, [])

	return (
		<Spin spinning={loading}>
			<Template open={!loading}>
				<Create />
			</Template>
		</Spin>
	)
}

export default React.memo(Index)
