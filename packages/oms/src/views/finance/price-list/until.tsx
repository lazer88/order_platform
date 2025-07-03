import { priceExport } from '@/api/finance/price-list'
import { downloadFileFromStream } from '@/utils'
import dayjs from '@shared/deps/dayjs'
import { EXPORT_TEMPLATE_FILE_NAME } from './config'

//  价格表导出方法
const priceListExport = (ids: number[], priceType: number, setExportLoading: (val: boolean) => void) => {
	const params = {
		priceIdList: ids,
		type: priceType
	}
	const nowDate = dayjs().format('YYYY-MM-DD-HHmm')
	const fileName = `${EXPORT_TEMPLATE_FILE_NAME[priceType]}${nowDate}.xlsx`
	setExportLoading(true)
	priceExport(params)
		.then(({ data }) => {
			downloadFileFromStream(data, fileName)
		})
		.finally(() => {
			setExportLoading(false)
		})
}

export { priceListExport }
