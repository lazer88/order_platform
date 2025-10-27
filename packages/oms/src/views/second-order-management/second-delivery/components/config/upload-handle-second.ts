import { message } from '@shared/deps/antd'
import { upload } from '@/api/request'
// import { FormInstance } from '../../index'
import { importShippedInfo } from '@/api/order-mangement/delivery'
import { FormInstance } from '@shared/deps/form-render'

type HandleProps = {
	loading: boolean
	dataPath?: string
	multiple?: boolean
	accept?: string
	value?: { size: number }[]
	allMaxSize?: number
	maxNum?: number
	singleMaxSize?: number
	singleDocumentMaxSize?: number
	setLoading: (e: boolean) => void
	setValueByPath: FormInstance['setValueByPath']
	setValues: FormInstance['setValues']
	changeFileValue: (e: any) => void
}

export default ({
	accept = '',
	singleMaxSize = 10,
	singleDocumentMaxSize = 100,
	allMaxSize = 100,
	maxNum = 10,
	...props
}: HandleProps) => {
	if (props.loading) return
	let uploadStatus = false
	const input = document.createElement('input')
	input.setAttribute('type', 'file')
	input.setAttribute('accept', accept || '')
	props.multiple && input.setAttribute('multiple', '')
	document.body.appendChild(input)
	input.click()
	input.onchange = ({ target }: any) => {
		if (target) {
			const formData = new FormData()
			const valueSize =
				(props.value?.map(e => e.size).length && props.value.map(e => e.size).reduce((a, b) => a + b)) || 0
			const filesCopy = Object.values(target?.files) as { size: number }[]
			const filesSize = filesCopy.map((e: { size: number }) => e.size).reduce((a, b) => a + b)
			const acceptError: string[] = []
			const singleMaxSizeError: string[] = []
			const singleDocumentMaxSizeError: string[] = []
			const acceptPage = accept?.split(',')
			if (allMaxSize * 1024 * 1024 < (valueSize ? valueSize : 0) + filesSize) {
				return message.error(`超过多文件整体最大尺寸：${allMaxSize}MB、请重新选择！`, 5)
			}
			if (maxNum < props.value?.length + target?.files.length) {
				return message.error(`超过最大文件上传个数：${maxNum}个、请重新选择！`, 5)
			}
			for (let obj of target?.files) {
				const documentType = obj.type.split('/')[0]
				if (!acceptPage?.find(type => type === `.${obj.name.split('.').pop()?.toLowerCase()}`)) {
					acceptError.push(obj.name)
					continue
				} else if (documentType === 'image' && singleMaxSize * 1024 * 1024 < obj.size) {
					singleMaxSizeError.push(obj.name)
					continue
				} else if (documentType === 'application' && (singleMaxSize || 100) * 1024 * 1024 < obj.size) {
					singleDocumentMaxSizeError.push(obj.name)
					continue
				} else {
					uploadStatus = true
					formData.append('file', obj)
				}
			}
			if (acceptError.length) {
				return message.error(
					`文件：${acceptError.join('、')}格式错误，请上传${accept?.split(',').join('、')}格式文件！`,
					5
				)
			}
			if (singleMaxSizeError.length) {
				return message.error(
					`图片文件：${singleMaxSizeError.join('、')}，超过最大尺寸 ${singleMaxSize}MB 限制、上传失败！`,
					5
				)
			}
			if (singleDocumentMaxSizeError.length) {
				return message.error(
					`文档文件：${singleMaxSizeError.join(
						'、'
					)}，超过最大尺寸 ${singleDocumentMaxSize}MB 限制、上传失败！`,
					5
				)
			}
			props.setLoading(true)
			console.log(formData);

			if (uploadStatus) {
				console.log(target?.files);
				const values: any[] = []
				for (let obj of target?.files) {
					values.push({
						name: obj.name,
						size: obj.size,
						target: target
					})
				}
				props.setValueByPath(props.dataPath || '', values)
				props?.changeFileValue?.(values)
				// props.dataPath && props.setValues({
				// 	[props.dataPath] : values
				// })
			}
			props.setLoading(false)

			// if (uploadStatus) {
			// 	importShippedInfo(formData)
			// 		.then(({ data }: { data: { oldFileName: string; fileSize: number; url: string }[] }) => {
			// 			message.success(`文件：${data.map(e => e.oldFileName).join('、')}上传成功`)
			// 			const values = []
			// 			if (props.value) {
			// 				values.push(...props.value)
			// 			}
			// 			for (let obj of data) {
			// 				values.push({ name: obj.oldFileName, size: obj.fileSize, src: obj.url })
			// 			}
			// 			props.setValueByPath(props.dataPath || '', values)
			// 			props.dataPath && props.setValues({
			// 				[props.dataPath] : values
			// 			})
			// 			props.setLoading(false)
			// 		})
			// 		.catch(() => {
			// 			props.setLoading(false)
			// 		})
			// }
		} else {
			props.changeFileValue(null)
		}
	}
	input.remove()
}
