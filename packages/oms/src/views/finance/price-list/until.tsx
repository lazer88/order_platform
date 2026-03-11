import { exportPrice, exportPriceAdjust } from '@/api/finance/price-list'
import { downloadFileFromStream } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { EXPORT_TEMPLATE_FILE_NAME, PRICE_TYPE_ENUM } from './config'
import { message } from 'antd'

//  价格表导出方法
export const exportPriceList = (
	ids: number[],
	priceType: PRICE_TYPE_ENUM,
	setExportLoading: (val: boolean) => void
) => {
	const params = {
		priceIdList: ids,
		type: priceType
	}
	const nowDate = dayjs().format('YYYY-MM-DD-HHmm')
	const fileName = `${EXPORT_TEMPLATE_FILE_NAME[priceType]}${nowDate}.xlsx`
	setExportLoading(true)
	exportPrice(params)
		.then(({ data }) => {
			message.success('导出成功')
			downloadFileFromStream(data, fileName)
		})
		.finally(() => {
			setTimeout(() => {
				setExportLoading(false)
			}, 1500);
		})
}

//  基准价格表调整审批导出方法
export const exportBasicPriceAdjust = (id: number, setExportLoading: (val: boolean) => void) => {
	const nowDate = dayjs().format('YYYY-MM-DD-HHmm')
	const fileName = `【基准价】价格表-审批单(调整)-导出-${nowDate}.xlsx`
	setExportLoading(true)
	exportPriceAdjust({ adjustId: id, exportType: 1 })
		.then(({ data }) => {
			message.success('导出成功')
			downloadFileFromStream(data, fileName)
		})
		.finally(() => {
			setTimeout(() => {
				setExportLoading(false)
			}, 1500);
		})
}

//  基准价格表调整审批导出方法
export const exportRebatePriceAdjust = (id: number, setExportLoading: (val: boolean) => void) => {
	const nowDate = dayjs().format('YYYY-MM-DD-HHmm')
	const fileName = `【返利价】价格表-审批单(调整)-导出-${nowDate}.xlsx`
	setExportLoading(true)
	exportPriceAdjust({ adjustId: id, exportType: 2 })
		.then(({ data }) => {
			message.success('导出成功')
			downloadFileFromStream(data, fileName)
		})
		.finally(() => {
			setTimeout(() => {
				setExportLoading(false)
			}, 1500);
		})
}
