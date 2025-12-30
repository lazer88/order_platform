import {
	getFileKeyForDownload,
	getFileKeyRate,
	getInvoiceDetailForKey,
	getInvoiceExport
} from '@/api/finance/invoicing'
import { EXPORT_TYPE, EXPORT_TYPE_MAP } from './config'
import { message } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'

const tableExportHandler = <T extends object & { exportType: EXPORT_TYPE }>(params: T) => {
	return new Promise<void>((resolve, reject) => {
		getInvoiceExport(params)
			.then(res => {
				try {
					const { exportType } = params
					const { data, headers } = res
					const blob = new Blob([data])
					const url = window.URL.createObjectURL(blob)
					const a = document.createElement('a')
					const date = dayjs(headers?.date ?? '').format('YYYY-MM-DD-HHmm')

					a.href = url
					a.download = `开票申请-导出-${EXPORT_TYPE_MAP[exportType]}-${date}.xlsx`
					document.body.appendChild(a)
					a.click()
					a.remove()
					resolve()
				} catch (err) {
					message.error(`导出发生错误、请联系管理员`)
					console.error(err)
				}
			})
			.catch(reject)
	})
}

const exportInvoicableDetailHandler = (values: object) => {
	return new Promise<void>((resolve, reject) => {
		const params = {
			...values,
			deliveryInfoType: 1,
			customerSource: 1,
			deliveryStatusList: [17, 80, 81, 82, 83]
		}
		getInvoiceDetailForKey(params)
			.then(({ data }) => {
				const time = setInterval(() => {
					getFileKeyRate({ key: data }).then(({ data }) => {
						const { percentage = 0, uniqueIds = [] } = data ?? {}
						if (percentage === 100) {
							Promise.all(uniqueIds.map((key: string) => getFileKeyForDownload({ key })))
								.then(list => {
									list.forEach(item => {
										const { data, headers } = item
										const blob = new Blob([data])
										const url = window.URL.createObjectURL(blob)
										const a = document.createElement('a')

										a.href = url
										a.download = decodeURIComponent(headers.filename)
										document.body.appendChild(a)
										a.click()
										a.remove()
									})
									resolve()
								})
								.catch(reject)
							clearInterval(time)
						}
					})
				}, 1000)
			})
			.catch(reject)
	})
}

export { tableExportHandler, exportInvoicableDetailHandler }
