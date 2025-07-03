import { QRCode } from '@shared/deps'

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

export { xmlToJson, qrCode }
