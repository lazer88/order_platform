import { useMemo } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FileItem, State } from './interface'
import { message, Modal, Popconfirm, Space, Image, Spin, Typography } from '@shared/deps/antd'
import { CloudDownloadOutlined, EyeOutlined } from '@ant-design/icons'
import { fileToHtml, getFileDataForUrl, onDownload } from './utils'
import Template from '@/components/template'
import ScrollBar from '@/components/scroll-bar'
import style from './style.module.scss'

interface FCP extends FileItem {
	onElementClick: () => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const { fileName, fileUrl, onElementClick } = props
	const [state, setState] = useSetState<Partial<State>>({})

	const NAME = useMemo(() => {
		const NAME_FILE_TYPE = fileName?.replace(/.+\./, '')
		const URL_FILE_TYPE = fileUrl?.replace(/.+\./, '')
		return fileName && NAME_FILE_TYPE === URL_FILE_TYPE ? fileName : fileUrl?.replace(/(^.*\/)([a-z\d]{32}\.)+/, '')
	}, [fileName, fileUrl])

	const NAME_OMIT = useMemo(() => {
		return NAME?.replace(/\..*/, '')
	}, [NAME])

	const FILE_TYPE = useMemo(() => {
		return NAME?.replace(/.*\./, '.')
	}, [NAME])

	const type = useMemo(() => {
		const image = /\.(jpg|jpeg|png|gif|bmp)$/i.test(fileUrl ?? '')
		const video = /\.(mp4|avi|rmvb|mov)$/i.test(fileUrl ?? '')
		const audio = /\.(mp3|wav|ogg)$/i.test(fileUrl ?? '')
		const application = /\.(pdf|doc|docx|xls|xlsx)$/i.test(fileUrl ?? '')
		return { image, video, audio, application }
	}, [fileUrl])

	const onView = useMemoizedFn(() => {
		const key = Object.keys(type).find(key => type[key as keyof typeof type]) ?? ''
		if (key === 'image') {
			setState({ image: true })
		} else if (key === 'application' && !state.content) {
			setState({ open: true, loading: true })
			getFileDataForUrl(fileUrl, NAME)
				.then(file => {
					fileToHtml(file).then(content => {
						setState({ content })
					})
				})
				.catch(() => {
					message.error('文件加载失败')
					setState({ open: false })
				})
				.finally(() => {
					setState({ loading: false })
				})
		} else {
			setState({ open: true })
		}
		onElementClick?.()
	})

	return (
		<div className={style.file_tag} title={NAME}>
			<div className={style.file_tag_info}>
				<span className={style.file_tag_info_name}>{NAME_OMIT}</span>
				<Typography.Text type="secondary">{FILE_TYPE}</Typography.Text>
			</div>
			<Template open={Object.values(type).some(Boolean)}>
				<EyeOutlined style={{ cursor: 'pointer' }} onClick={onView} />
			</Template>
			<Popconfirm title={`确认下载${NAME}`} onConfirm={() => onDownload(fileUrl, NAME)}>
				<CloudDownloadOutlined />
			</Popconfirm>
			<Image
				style={{ display: 'none' }}
				preview={{
					visible: state.image,
					src: fileUrl,
					onVisibleChange: value => {
						setState({ image: value })
					}
				}}
			/>
			<Modal
				open={state.open}
				title={`${NAME}预览`}
				width={1408}
				centered
				footer={null}
				onCancel={() => setState({ open: false })}
			>
				<Template open={type.video}>
					<video src={fileUrl} controls style={{ width: '100%', height: 'calc(100vh - 112px)' }} />
				</Template>
				<Template open={type.audio}>
					<audio src={fileUrl} controls style={{ width: '100%' }} />
				</Template>
				<Template open={type.application}>
					<Spin spinning={state.loading}>
						<ScrollBar style={{ height: `calc(100vh - 122px)` }}>{state.content}</ScrollBar>
					</Spin>
				</Template>
			</Modal>
		</div>
	)
}

export default Index
