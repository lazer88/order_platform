import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Modal, Steps, Button, Row, Col, message, Popover, Typography } from '@shared/deps/antd'
import module from './upload-modal.module.scss'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import {
	secondOrderConsultImportTemplateDownload,
	secondOrderConsultImportDeviceList,
	secondOrderConsultImportFailList,
	secondOrderConsultAdjustPriceImport
} from '@/api/consult/order'
import { UploadOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons'
// import {
// 	financeQuotationPriceListImport,
// 	financeQuotationPriceListTemplate,
// 	getCurrentOrgProductLine
// } from '@/api/finance/quotation'
import { useLocation, useNavigate } from 'react-router-dom'
import { downloadFileFromUrl, downloadFileFromStream } from '@/utils/common'
import {
	downloadCommercialFailResult,
	downloadSecondFailResult,
	getCommercialTemplateUrl,
	getSecondTemplateUrl,
	uploadCommercialFile,
	uploadSecondFile
} from '@/api/consult/sku-consult'
const { Step } = Steps

interface configType {
	label?: string
	accept?: string
	max?: number
	maxFileSize?: number
	remarks?: string
	filelist?: {
		name: string
		size: number
	}[]
	style?: 'inline' | 'block'
	showType?: string
	applyId?: number
}

interface IProps {
	visible: boolean
	title: string
	hasTip?: boolean
	stepsTitle: string[]
	uploadConfig?: configType
	onClose: Function
	onSuccess: Function
	getWrongData?: Function
}

interface failState {
	failKey: string
	failFileUrl?: string
	failFileName?: string
	failNum: number
	successDataKey: string
	successNum: number
	totalNum: number
	error?: string
	unableImportInfo?: string
}
interface states {
	key: number
	data: any
	loading: boolean
	maxFileSize: number
	file?: any
	list: {
		name: string
		size: number
	}[]
}
// const importTemplate = await getDictDetails('import_template')

const UploadModal: React.FC<IProps> = props => {
	console.log(props)

	const navigate = useNavigate()
	const uploadForm = useRef<FormInstance>(null)
	const inputRef: any = useRef()
	const { title, visible, onClose, onSuccess } = props
	const { accept, maxFileSize, filelist, showType, applyId } = props.uploadConfig ?? {}

	const [states, setStates] = useSetState<states>({
		key: 0,
		data: {},
		loading: false,
		maxFileSize: maxFileSize || 1024,
		list: filelist ?? [],
		file: undefined
	})

	const [file, setFile, resetState] = useResetState<failState>({
		failKey: '',
		failNum: 0,
		successDataKey: '',
		successNum: 0,
		totalNum: 0
	})
	const { stepsTitle } = props

	const [downFileState, setDownFileState, resetDownFileState] = useResetState({
		disabled: false,
		sceneType: ''
	})

	const handleOk = () => {
		onSuccess(file)
		reset()
		onClose()
	}

	const reset = () => {
		setStates({ key: 0, data: {} })
		resetState()
	}

	const next = async () => {
		// setStates({ key: 1 })
		if (!states.file || states.file?.length == 0) {
			message.error('请上传文件')
		}
		const formData = new FormData()
		let res: any
		formData.append('file', states.file[0]) // 文件
		formData.append('applyId', applyId?.toString() ?? '') // 文件
		setStates({ loading: true })
		let handleApi = showType == 'erlei' ? uploadSecondFile : uploadCommercialFile
		try {
			res = await handleApi(formData)
			setStates({ loading: false })
		} catch (error) {
			setStates({ loading: false })
			return
		}
		message.success('上传成功')
		setFile({ ...res.data })
		setStates({ key: 1, data: {} })
	}

	const onChange = (e: any) => {
		const { files } = e.target
		setStates({
			list: [files[0]],
			file: files
		})
		setFile(file)
	}
	const delFile = () => {
		setStates({
			list: [],
			file: null
		})
		inputRef.current.value = ''
		setFile({ failKey: '', failNum: 0, successDataKey: '', successNum: 0, totalNum: 0 })
	}
	const File = ({ del, name, fileNameHead }: { name: string; del: Function; fileNameHead?: number }) => {
		const fileNameLength = fileNameHead ?? 12
		const getfileNameHead = (i: string) => {
			const name = i ?? ''
			const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
			if (newName[0].length > fileNameLength) {
				const customName =
					newName[0].length > fileNameLength
						? `...${newName[0].slice(newName[0].length - fileNameLength)}${newName[1]}`
						: newName[0]
				return (
					<Popover content={i} placement="topLeft">
						<span className="fila-name">{customName}</span>
					</Popover>
				)
			} else {
				return i
			}
		}
		return (
			<div className={module['file-page']}>
				{getfileNameHead(name)}
				<div className="btn-page">
					<CloseOutlined style={{ fontSize: '12px', color: '#666' }} onClick={() => del()} />
				</div>
			</div>
		)
	}
	const getUpload = (val: any) => {
		return (
			<div className={module['upload']}>
				<input type="file" ref={inputRef} accept={accept} onChange={onChange} style={{ display: 'none' }} />
				<div style={{ color: '#333333', lineHeight: '32px', fontSize: '14px', marginRight: '4px' }}>
					结果文件
				</div>
				<div className={module['upload-input']}>
					{states.list.length ? (
						states.list.map(({ name }: { name: string }, index: number) => {
							return (
								<li key={index}>
									<File name={name} del={delFile} />
								</li>
							)
						})
					) : (
						<div className={module['upload-action']} onClick={() => inputRef.current.click()}>
							<UploadOutlined style={{ fontSize: '18px', color: '#999', marginRight: 8 }} />
							<span style={{ color: '#503fa6' }}>上传文件</span>
							{/* <Typography.Text type="secondary">支持：{accept}</Typography.Text> */}
						</div>
					)}
				</div>
				<Button
					className={module['downloadfile-button']}
					type="primary"
					ghost
					disabled={downFileState.disabled}
					onClick={async () => {
						let api = showType == 'erlei' ? getSecondTemplateUrl : getCommercialTemplateUrl
						let res: any = await api()
						downloadFileFromUrl(
							res.data,
							showType == 'erlei'
								? '二类订单商品成品码导入模板.xlsx'
								: '专用工具与工程辅材商品成品码导入模板.xlsx'
						)
					}}
				>
					<DownloadOutlined />
					下载模板
				</Button>
			</div>
		)
	}
	const steps = [
		{
			title: stepsTitle[0],
			key: 0,
			content: (
				<div>
					{getUpload({ className: '' })}
					<div style={{ marginTop: 16, color: '#9D9D9D' }}>
						<div>说明：</div>
						<div>1.请按照模板上传对应文件</div>
						<div>2.每个文件不能超过1000条记录。</div>
					</div>
				</div>
			),
			footer: (
				<>
					<Button
						key="back"
						ghost
						type="primary"
						onClick={() => {
							onClose()
							reset()
						}}
					>
						取消
					</Button>
					<Button
						key="submit"
						type="primary"
						disabled={!states.file?.length}
						loading={states.loading}
						onClick={() => next()}
					>
						下一步
					</Button>
				</>
			)
		},
		{
			title: stepsTitle[1],
			key: 1,
			content: (
				<div className={module['exprot-result']}>
					<div>
						<span className={module['exprot-result-span']}>共有</span>
						<span>
							<span style={{ color: '#5443a7', fontWeight: 'bold' }}> {file.successNum}条记录 </span>
							待导入
						</span>
					</div>
					{/* <div>
						<span className={module['exprot-result-span']}>可导入记录</span>
						<span>
							<span style={{ color: '#45AF2E', fontWeight: 'bold' }}> {file.successNum} </span>条
						</span>
					</div> */}
					<div>
						<span className={module['exprot-result-span']}>共有</span>
						<span>
							<span style={{ color: '#F03C3C', fontWeight: 'bold' }}> {file.failNum} </span>条记录无法识别
						</span>
						{file.failKey?.length > 0 && (
							<span
								style={{ marginLeft: '10px', color: '#5443a7', cursor: 'pointer' }}
								onClick={async () => {
									let api =
										showType == 'erlei' ? downloadSecondFailResult : downloadCommercialFailResult
									let res: any = await api({ failKey: file.failKey })
									downloadFileFromStream(res?.data, '错误说明.xlsx')
								}}
							>
								点击下载错误说明
							</span>
						)}
					</div>
				</div>
			),
			footer: (
				<>
					<Button
						key="cancel"
						ghost
						type="primary"
						onClick={() => {
							onClose()
							reset()
						}}
					>
						取消
					</Button>
					<Button
						key="back"
						type="primary"
						ghost
						onClick={() => {
							setStates({ key: 0 })
						}}
					>
						上一步
					</Button>
					<Button
						key="confirm"
						type="primary"
						disabled={file.successNum == 0}
						loading={states.loading}
						onClick={handleOk}
					>
						确认添加
					</Button>
				</>
			)
		}
	]
	useEffect(() => {
		if (!visible) {
			setStates((states: states) => ({
				...states,
				list: [],
				file: null
			}))
			resetDownFileState()
		}
	}, [visible])

	useEffect(() => {
		if (states.key == 0 && Object.keys(states.data).length) {
			uploadForm.current?.setValues(states.data)
		}
	}, [states.key])

	return (
		<Modal
			title={<span style={{ fontWeight: 600 }}>{title}</span>}
			open={visible}
			forceRender={true}
			closable
			width={570}
			onCancel={() => {
				reset()
				onClose()
			}}
			footer={steps[states.key].footer}
			className={module['upload-modal']}
		>
			<div style={{ padding: '16px 120px' }}>
				<Steps current={states.key} labelPlacement="vertical">
					{steps.map(item => (
						<Step key={item.key} title={item.title} />
					))}
				</Steps>
			</div>
			<Row style={{ margin: '0 16px' }}>
				<Col span={22} offset={2}>
					{steps[states.key].content}
				</Col>
			</Row>
		</Modal>
	)
}

export default UploadModal
