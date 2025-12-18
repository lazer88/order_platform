import React, { useRef, useEffect } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getFileExtension } from '@/utils'
import { Modal, Spin } from 'antd'
import { FORMAT, FORMAT_BASE, format } from './config'
import { xlsx2Html } from '@shared/deps/xlsx-preview'
import { getType } from '@shared/deps/mime-lite'
import { renderAsync } from '@shared/deps/docx-preview'
import { FileDownloadManager } from '@/views/file-assistant'
import { FCP, State } from './interface'
import { syncOssFileToCenter } from '@/api/file-assistant'
import ScrollBar from '@/components/scroll-bar'
import * as pptxPreview from '@shared/deps/pptx-preview'

const xhr = new XMLHttpRequest()

const Index: React.FC<Partial<FCP>> = props => {
	const container = useRef<HTMLDivElement>(null)
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const [state, setState] = useSetState<Partial<State>>({ loading: true })

	const onDownload = useMemoizedFn((e: React.MouseEvent) => {
		e.stopPropagation()
		const { fileName = '', fileUrl = '', ossUrl = fileUrl, size } = props
		if (ossUrl) {
			setState({ download: true })
			syncOssFileToCenter([ossUrl])
				.then(() => {
					fileDownloadManagerRef.current.create([{ fileName, ossUrl, size }])
				})
				.finally(() => {
					setState({ download: false })
				})
		}
	})

	const onCancel = useMemoizedFn(() => {
		if (state.loading) {
			xhr.abort()
		}
		props.onCancel?.()
	})

	const init = useMemoizedFn(() => {
		const { fileUrl = '', ossUrl = fileUrl } = props
		console.log(ossUrl)
		if (ossUrl && props.open && !state.data) {
			const fileExtension = getFileExtension(ossUrl).toLocaleLowerCase()
			const list = Object.entries(format)
			xhr.open('GET', ossUrl, true)
			xhr.responseType = 'blob'
			xhr.onload = () => {
				if (xhr.status === 200) {
					const [format] = list.find(([key, value]) => value.includes(fileExtension))!
					if (FORMAT_BASE.includes(format as (typeof FORMAT_BASE)[number])) {
						const element = document.createElement(format as (typeof FORMAT_BASE)[number])
						const type = getType(fileExtension)
						const blob = new Blob([xhr.response], { type })
						// 文档预览使用iframe需要调整默认样式
						if (format === FORMAT.DOC) {
							element.style.display = 'block'
							element.style.width = '100%'
							element.style.height = `${window.innerHeight - 184}px`
						} else {
							container.current!.style.display = 'flex'
							container.current!.style.justifyContent = 'center'
							container.current!.style.alignItems = 'center'
							container.current!.style.minHeight = '100%'
						}
						if ([FORMAT.VIDEO, FORMAT.AUDIO].includes(format as FORMAT)) {
							const source = document.createElement('source')
							source.src = URL.createObjectURL(blob)
							source.type = type
							element.setAttribute('controls', '')
							element.setAttribute('name', 'media')
							element.appendChild(source)
						} else {
							element.src = URL.createObjectURL(blob)
						}
						element.style.maxWidth = '100%'
						container.current!.appendChild(element)
					} else if (format === FORMAT.EXCEL) {
						xlsx2Html(xhr.response).then(html => {
							const iframe = document.createElement('iframe')
							const blob = new Blob([html], { type: 'text/html' })
							const blobUrl = URL.createObjectURL(blob)
							iframe.setAttribute('src', blobUrl)
							iframe.style.setProperty('width', '100%')
							iframe.style.setProperty('height', '100%')
							iframe.style.setProperty('border-width', '0')
							container.current?.appendChild(iframe)
							container.current?.style.setProperty('height', `${window.innerHeight - 184}px`)
							container.current?.style.setProperty('overflow', 'hidden')
						})
					} else if (format === FORMAT.WORD) {
						renderAsync(xhr.response, container.current!).catch(() => {
							container.current!.innerHTML = '文件加载失败、可尝试下载后使用其他软件打开'
						})
					} else if (format === FORMAT.PPT) {
						const pptx = pptxPreview.init(container.current!, { width: 960 })
						pptx.preview(xhr.response)
					}
					setState({ loading: false, data: xhr.response })
				} else {
					setState({ loading: false })
				}
			}
			xhr.send()
		}
	})

	useEffect(init, [props.open])

	return (
		<Modal
			title="预览"
			open={props.open}
			width={1000}
			centered
			okText={'下载'}
			okButtonProps={{ loading: state.loading || state.download }}
			onCancel={onCancel}
			onOk={onDownload}
		>
			<Spin spinning={state.loading}>
				<ScrollBar style={{ height: window.innerHeight - 184 }}>
					<div ref={container} />
				</ScrollBar>
			</Spin>
		</Modal>
	)
}

export default React.memo(Index)
