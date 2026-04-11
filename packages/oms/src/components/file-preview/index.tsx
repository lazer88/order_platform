import React, { useRef, useMemoizedFn } from '@shared/deps/react'
import { useSetState } from 'ahooks'
import { getFileExtension } from '@/utils/common'
import { Modal, Spin, Button, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { FORMAT, format } from './config'
import { FCP, State } from './interface'
import { syncOssFileToCenter } from '@/api/file-assistant'
import { FileDownloadManager } from '@/views/file-assistant'
import ScrollBar from '@/components/scroll-bar'
import MediaViewer from './components/media-viewer'
import ExcelViewer from './components/excel-viewer'
import WordViewer from './components/word-viewer'
import PptViewer from './components/ppt-viewer'

const xhr = new XMLHttpRequest()

/** 根据文件扩展名获取对应的 FORMAT 枚举值 */
const getFormat = (extension: string): FORMAT | undefined => {
	const ext = extension.toLocaleLowerCase()
	for (const [key, extensions] of Object.entries(format)) {
		if (extensions.includes(ext)) return key as FORMAT
	}
	return undefined
}

/** 根据 FORMAT 选择对应的预览子组件 */
type ViewerComponent = React.ComponentType<{ data: ArrayBuffer; container: React.RefObject<HTMLDivElement> }>
const ViewerMap: Record<FORMAT, ViewerComponent> = {
	[FORMAT.IMAGE]: MediaViewer as ViewerComponent,
	[FORMAT.VIDEO]: MediaViewer as ViewerComponent,
	[FORMAT.AUDIO]: MediaViewer as ViewerComponent,
	[FORMAT.DOC]: MediaViewer as ViewerComponent,
	[FORMAT.EXCEL]: ExcelViewer as ViewerComponent,
	[FORMAT.WORD]: WordViewer as ViewerComponent,
	[FORMAT.PPT]: PptViewer as ViewerComponent,
}

/** 从 URL 中提取文件名 */
function getFileNameFromUrl(url: string): string {
	const last = url.split('/').pop() || ''
	return decodeURIComponent(last.split('?')[0]) || 'file'
}

const Index: React.FC<Partial<FCP>> = props => {
	const container = useRef<HTMLDivElement>(undefined!)
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const [state, setState] = useSetState<Partial<State>>({
		loading: true,
		data: undefined,
		uploadFileName: '',
		key: 0,
	})

	const onDownload = useMemoizedFn((e: React.MouseEvent) => {
		e.stopPropagation()
		const { fileUrl = '', ossUrl = fileUrl, size } = props
		const name = state.uploadFileName || props.fileName || ''
		if (props.blob) {
			const a = document.createElement('a')
			a.href = URL.createObjectURL(props.blob)
			a.download = name
			a.click()
		} else if (ossUrl) {
			setState({ download: true })
			syncOssFileToCenter([ossUrl])
				.then(() => {
					fileDownloadManagerRef.current.create([{ fileName: name, ossUrl, size }])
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

	/** 预览文件（blob + 文件名） */
	const previewFile = useMemoizedFn((blob: Blob, fileName: string) => {
		setState({ loading: true, uploadFileName: fileName })
		blob.arrayBuffer()
			.then(response => {
				setState({ loading: false, data: response })
			})
			.catch(() => {
				setState({ loading: false })
			})
	})

	/** 从 URL 下载后预览 */
	const initFromUrl = useMemoizedFn(() => {
		const { fileUrl = '', ossUrl = fileUrl } = props
		if (!ossUrl || !props.open || state.data !== undefined) return

		xhr.open('GET', ossUrl, true)
		xhr.responseType = 'blob'
		setState({ loading: true })
		xhr.onload = () => {
			if (xhr.status === 200) {
				previewFile(xhr.response, getFileNameFromUrl(ossUrl))
			} else {
				setState({ loading: false })
			}
		}
		xhr.onerror = () => setState({ loading: false })
		xhr.send()
	})

	/** 本地上传选择文件后预览 */
	const onLocalUpload = useMemoizedFn((file: File) => {
		previewFile(file, file.name)
		return false
	})

	/** 初始化：根据 blob 或 URL 加载文件 */
	const init = useMemoizedFn(() => {
		if (props.blob) {
			const fileName = props.fileName || (props.blob as File)?.name || 'file'
			previewFile(props.blob, fileName)
		} else if (props.open && !state.data) {
			initFromUrl()
		}
	})

	// 每次 open 变化时重置并重新初始化
	const effectKey = `${props.open}-${props.blob ? 'blob' : 'url'}-${props.ossUrl || props.fileUrl}`
	const [renderKey, setRenderKey] = useSetState({ k: 0 })

	React.useEffect(() => {
		if (props.open) {
			setState({ data: undefined, loading: true, uploadFileName: '' })
			setRenderKey({ k: Date.now() })
			init()
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [effectKey])

	// 根据文件扩展名选择预览组件
	const extension = getFileExtension(state.uploadFileName || props.ossUrl || props.fileUrl || '')
	const formatKey = getFormat(extension)
	const Viewer = formatKey ? ViewerMap[formatKey] : null

	return (
		<Modal
			key={state.key}
			title="预览"
			open={props.open}
			width={1000}
			centered
			okText="下载"
			okButtonProps={{ loading: state.loading || state.download }}
			onCancel={onCancel}
			onOk={onDownload}
			footer={null}
		>
			<div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, justifyContent: 'space-between' }}>
				<Spin spinning={!!state.loading} />
				<Upload
					accept={Object.values(format).flat().map(ext => `.${ext}`).join(',')}
					showUploadList={false}
					beforeUpload={onLocalUpload}
				>
					<Button icon={<UploadOutlined />} size="small">
						本地上传
					</Button>
				</Upload>
			</div>
			<ScrollBar style={{ height: window.innerHeight - 184 }}>
				<div ref={container} />
				{Viewer && state.data && container.current && (
					<Viewer data={state.data} container={container} />
				)}
			</ScrollBar>
		</Modal>
	)
}

export default React.memo(Index)
