import { IConsultFobListItem } from '@/interface/consult-order'
import { CONSULT_ORDER_TEMPLATE_TYPE, CREATE_CONSULT_STATUS } from './config'
import { getConsultListOrderForSubmit } from '@/api/consult/order-fob'
import { IDeliveryOrderSubmitFlatGoodsItem } from './interface'

/** 检查是哪种咨询模板 */
export const checkConsultOrderTemplateType = () => {
	return CONSULT_ORDER_TEMPLATE_TYPE.COMMON
}

export const optionsToMap = (options?: any[]) => {
	const map: any = {}
	options?.forEach(item => {
		map[item.value] = item.label
	})
	return map
}

const errorColumns = [
	{
		title: '咨询单号',
		dataIndex: 'code'
	},
	{
		title: '商品型号',
		dataIndex: 'model'
	}
]

// 检测货期和货期+价格是否有商品
export const checkOrderSubmit = async (props: {
	selectedRows: IConsultFobListItem[]
	setResultData: (data: any) => void
}) => {
	const { selectedRows, setResultData } = props
	let isSecondOrder = false
	const ids = selectedRows.map(i => {
		if (i.consultType === CREATE_CONSULT_STATUS.SECOND_ORDER) {
			isSecondOrder = true
		}
		return i.id
	})

	const res = await getConsultListOrderForSubmit(ids)
	if (res.data) {
		const infoGoods = res.data
		const flatGoods: IDeliveryOrderSubmitFlatGoodsItem[] = []
		const recordMap: Record<string, boolean> = {}
		const sameGoodsList: IDeliveryOrderSubmitFlatGoodsItem[] = []
		infoGoods.forEach(i => {
			if (isSecondOrder) {
				i.replyDeviceDetailsOrderList?.forEach(j => {
					const item = {
						code: i.code,
						consultType: i.consultType,
						consultOrderDeliveryId: i.consultOrderDeliveryId,
						selectionNum: i.selectionNum,
						commodityId: j.commodityId,
						model: j.greeCommodityModel,
						deliveryPeriod: j.deliveryTime,
						productType: j.productType,
						file: i.selectionChecklist,
						num: j.quantity,
                        commodityAttribute: j.commodityAttribute
					}
					if (!recordMap[item.commodityId]) {
						recordMap[item.commodityId] = true
					} else {
						sameGoodsList.push(item)
					}
					flatGoods.push(item)
				})
			} else {
				const replyData = i.replyOrderVO
				if (replyData) {
					const item = {
						code: i.code,
						consultType: i.consultType,
						consultOrderDeliveryId: i.consultOrderDeliveryId,
						commodityId: replyData.applicationModelCommodityId,
						deliveryPeriod: replyData.deliveryCycle,
						model: replyData.applicationModel,
						productType: replyData.productType,
						file: replyData.selectionReportFile,
                        commodityAttribute: replyData.commodityAttribute
					}
					if (!recordMap[item.commodityId]) {
						recordMap[item.commodityId] = true
					} else {
						sameGoodsList.push(item)
					}
					flatGoods.push(item)
				}
			}
		})

		const noGoodsRows = flatGoods.filter(i => !i.commodityId)
		if (noGoodsRows.length) {
			setResultData({
				tableColumns: errorColumns,
				title: '下单失败',
				single: true,
				warnMsg: '以下商品不在商品库中，请联系系统管理员',
				failList: noGoodsRows
			})
			return
		}
		if (sameGoodsList.length) {
			setResultData({
				tableColumns: errorColumns,
				title: '下单失败',
				single: true,
				warnMsg: '批量下单不能选择重复的商品，以下咨询单的商品有重复，请检查',
				failList: sameGoodsList
			})
			return
		}
		return { flatGoods, isSecondOrder }
	}
}
