import { getUploadTemplate } from '@/api/commodity/batch'
import dayjs from '@shared/deps/dayjs'
import { message } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
interface Countdown {
	timeStart: number
	timeEnd: number
}
const getFileType = (fileName?: string) => {
	const matches = fileName?.match(/\.(\w+)$/)
	return matches ? matches[1] : void 0
}

const onFileUploadHandler = (file: File, callback: () => void) => {
	const { name } = file
	const type = getFileType(name)
	const types = ['xls', 'xlsx']
	if (types.includes(type ?? '')) {
		callback()
	} else {
		alert('请上传Excel文件')
	}
}

const getUploadTemplateHandler = () => {
	return new Promise<void>((resolve, reject) => {
		getUploadTemplate()
			.then(({ data }) => {
				const xhr = new XMLHttpRequest()
				xhr.open('GET', data, true)
				xhr.responseType = 'blob'
				xhr.send()
				xhr.onload = () => {
					if (xhr.status === 200) {
						const url = window.URL.createObjectURL(xhr.response)
						const a = document.createElement('a')
						a.href = url
						a.download = `批量快捷管理-商品导入模板.${dayjs().format('YYYY-MM-DD')}.xlsx`
						a.click()
						a.remove()
						message.success('下载成功')
						resolve()
					}
				}
			})
			.catch(reject)
	})
}

const onCountdownTask = (value?: Countdown, update?: (value: Countdown) => void) => {
	return new Promise<void>(resolve => {
		if (value) {
			let { timeStart, timeEnd } = value
			const timer = setInterval(() => {
				timeStart += 1000
				if (timeStart < timeEnd) {
					update?.({ timeStart, timeEnd })
				} else {
					resolve()
					clearInterval(timer)
				}
			}, 1000)
		} else {
			resolve()
		}
	})
}




export {
	getFileType,
	onFileUploadHandler,
	getUploadTemplateHandler,
	onCountdownTask,
}
