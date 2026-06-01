import useLocation from '@/hooks/use-location'
import React, { useEffect } from '@shared/deps/react'
import Create from '../create'
import {
	getInvoiceInfoForUpdate,
	getInvoiceOfCustomerInfoForUpdate,
	getInvoiceUpdateOfCommodityInfo
} from '@/api/finance/invoicing'

import { Columns, Locations } from '../view/interface'
import type { Columns as InvoiceColumns } from '../create/components/invoicing-info/invoice-select/interface'
import { useSetState } from '@shared/deps/ahooks'
import { fromDataHandler } from '../create/components/invoicing-info/utils'
import { Spin } from '@shared/deps/antd'
import ReactBus from '@/utils/react-bus'
import { CURRENT } from '../create/config'
import Template from '@/components/template'

const Index: React.FC = () => {
	const { state: HistoryState } = useLocation() as Locations
	const [state, setState] = useSetState({ loading: false })

	const init = () => {
		if (HistoryState?.updateInit) return
		const list = [
			getInvoiceOfCustomerInfoForUpdate(HistoryState?.id ?? 0),
			getInvoiceInfoForUpdate<Partial<InvoiceColumns>>({ id: HistoryState?.id, isDataMask: false }),
			getInvoiceUpdateOfCommodityInfo<Partial<Columns>[]>(HistoryState?.id ?? 0)
		]
		setState({ loading: true })
		Promise.all(list)
			.then(result => {
				const { sellerSubject, sellerSubjectName, productLine = 1 } = HistoryState ?? {}
				const [{ data: invoiceOfCustomerInfo }, { data: invoice }, { data: commodityList }] =
					result as unknown as [
						{ data?: { purchaserOutletsId: number; purchaserOutletsName: string } },
						{ data?: Partial<InvoiceColumns> },
						{ data?: Partial<Columns>[] }
					]
				const { purchaserOutletsId, purchaserOutletsName } = invoiceOfCustomerInfo ?? {}

				const { invoiceId } = invoice ?? {}

				const list = commodityList?.map(item => {
					const {
						applyDeliveryQty,
						applyInvoiceQty,
						currentInvoiceQty,
						taxPrice,
						priceType,
						priceCode,
						deliveryTime,
						saleOrder,
						deliveryInfoDetailId,
						actualShippedQty,
						applyInvoiceQtyExcludingCurrent,
						deliveryLineCode,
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

				ReactBus.$emit('update-sub-menu', {
					...HistoryState,
					updateInit: true,
					currentCommodityList: list, // 已申请开票商品数量计算依赖
					[CURRENT.SELECT_COMMODITY]: {
						selectedRowKeys: list?.map(item => item.id),
						selectedRows: list
					},
					[CURRENT.INVOICING_INFO]: {
						invoiceSelect: true,
						invoiceId,
						formData: {
							customerName: purchaserOutletsName,
							supplierName: sellerSubjectName,
							...fromDataHandler(invoice ?? {}),
							commodityList: list
						}
					}
				})
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	useEffect(init, [])
	return (
		<Spin spinning={state.loading}>
			<Template open={!state.loading}>
				<Create status="update" />
			</Template>
		</Spin>
	)
}

export default Index
