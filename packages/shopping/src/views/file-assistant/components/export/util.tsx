const getFileDownloadByUrl = (url: string, name: string) => {
	return new Promise<void>((resolve, reject) => {
		const xhr = new XMLHttpRequest()
		xhr.open('GET', url, true)
		xhr.responseType = 'blob'
		xhr.onload = function () {
			if (this.status === 200) {
				const blob = this.response
				const link = document.createElement('a')
				link.href = window.URL.createObjectURL(blob)
				link.download = name
				link.click()
				window.URL.revokeObjectURL(link.href)
				resolve()
			} else {
				reject()
			}
		}
		xhr.onerror = reject
		xhr.send()
	})
}
const getFileDownloadByUrls = (list: string[], name: string) => {
	return Promise.all(list.map(url => getFileDownloadByUrl(url, name)))
}

export { getFileDownloadByUrls }
