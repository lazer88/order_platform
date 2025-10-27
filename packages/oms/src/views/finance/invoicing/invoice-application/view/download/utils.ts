import {
	getApplicationInvoiceDownload,
	getInvoiceDownload,
	getInvoiceFiles as getInvoiceFilesRequst
} from '@/api/finance/invoicing'
import { files, filesMap } from './config'
import { QRCode } from '@shared/deps'

const getInvoiceFiles = (id: number = 0) => {
	return new Promise<number[] | null>((resolve, reject) => {
		if (files[id]) {
			resolve(files[id])
		} else {
			getInvoiceFilesRequst({ invoiceApplicationId: id })
				.then(({ data }) => {
					files[id] = data
					resolve(files[id])
				})
				.catch(reject)
		}
	})
}

const getInvoiceFile = (id: number = 0, type: number = 0) => {
	return new Promise<File>((resolve, reject) => {
		const key = id + '_' + type
		if (filesMap[key]) {
			resolve(filesMap[key])
		} else {
			const params = {
				invoiceApplicationId: id,
				urlSuffixType: type
			}
			getApplicationInvoiceDownload(params)
				.then(res => {
					const { data, headers } = res
					const urlName = headers?.['content-disposition']?.replaceAll('attachment;filename=', '')
					const name = decodeURIComponent(urlName ?? '').replaceAll('com/rest/fapiao/', '')
					const [, type] = name.match(/\.([a-zA-Z0-9]+)$/) ?? []
					const file = new File([data], name, { type: `application/${type}` })
					filesMap[key] = file
					resolve(filesMap[key])
				})
				.catch(reject)
		}
	})
}

const xmlToJson = (xml: Document | ChildNode) => {
	let obj: any = {}

	if (xml.hasChildNodes()) {
		for (let i = 0; i < xml.childNodes.length; i++) {
			const item = xml.childNodes.item(i)
			const { nodeName, nodeValue } = item
			const value = nodeValue?.trim()
			const key = nodeName.replace(/-[a-z]/g, e => {
				return e.replaceAll('-', '').toLocaleUpperCase()
			})
			if (item.hasChildNodes()) {
				if (key === 'IssuItemInformation') {
					obj[key] = [...(obj[key] ?? []), xmlToJson(item)]
				} else {
					obj[key] = xmlToJson(item)
				}
			} else if (value) {
				return value
			}
		}
	}

	return obj
}

const qrCode = async (url: string) => {
	return new Promise<string>(reslove => {
		const canvas = document.createElement('canvas')
		const ctx = canvas.getContext('2d')
		QRCode.toDataURL(url, { width: 100, errorCorrectionLevel: 'H' }).then(qr => {
			const img = new Image(100, 100)
			canvas.width = 100
			canvas.height = 100
			img.src = qr
			img.onload = () => {
				if (ctx) {
					ctx.drawImage(img, 0, 0, 100, 100)
					ctx.fillStyle = '#fff'
					ctx.fillRect(40, 40, 20, 20)
					ctx.font = '14px Arial'
					ctx.fillStyle = '#f8eeb1'
					ctx.fillText('税', 42, 56)
				}
				reslove(canvas.toDataURL())
			}
		})
	})
}

export { getInvoiceFiles, getInvoiceFile, xmlToJson, qrCode }
