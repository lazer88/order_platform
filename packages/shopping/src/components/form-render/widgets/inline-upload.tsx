import { CSSProperties, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { message, Spin, Tooltip, Tag, Modal } from '@shared/deps/antd'
import { useBoolean } from '@shared/deps/ahooks'
import { FormInstance, Schema } from '@shared/deps/form-render'
import { UploadOutlined, CloseOutlined, DownloadOutlined, ExclamationCircleTwoTone } from '@ant-design/icons'
import { upload } from '@/api/request'
import uploadHandle from './config/upload-handle'
import { downloadFileFromUrl } from '@/utils/common'

/*
	API
	参数             说明                     类型       默认值
	accept          文件类型限制               string    --
	multiple        多选                      boolean   --
	singleMaxSize   单个文件最大尺寸（单位MB）   number    10
	singleDocumentMaxSize  单个文档最大尺寸（单位MB）   number    100
	allMaxSize      多文件整体最大尺寸（单位MB）number    100
	maxNum          最大文件上传个数            number    10
	uploadBeforeMsg 二次确认上传弹窗文案         string    --
*/

type UploadProps = {
	accept?: string
	singleMaxSize: number
	singleDocumentMaxSize: number
	allMaxSize: number
	maxNum: number
	multiple?: boolean
	title?: string
	addons?: {
		dataPath: string
	} & FormInstance
	schema?: Schema
	description?: string
    disabled?: boolean
    disable?: boolean
	value?: { name: string; customName?: string; size: number; src: string; id?: number }[]
	downloadFileFromID?: Function
	upName?: string
	downLoad?: boolean
	style?: CSSProperties
	uploadBeforeMsg?: string
	uploadBeforeMsgTitle?: string
	// 是否平铺
	isTiled?: boolean
	extra?: string | JSX.Element // 额外显示数据
	onChange?: (value: any) => void
}

export default ({
	singleMaxSize = 10,
	singleDocumentMaxSize = 100,
	allMaxSize = 100,
    disabled = false,
    disable = false,
	downLoad = false,
	isTiled = false,
	...props
}: UploadProps) => {
    disable = disabled || disable
	const fileUploadRef = useRef<HTMLDivElement>(null)
	const [loading, setLoading] = useState(false)
	const onUpload = () => {
		if (props.maxNum <= (props.value?.length || 0)) {
			return
		}

		uploadHandle({
			...props,
			...props.schema?.props,
			singleMaxSize,
			singleDocumentMaxSize,
			allMaxSize,
			loading,
			dataPath: props.addons?.dataPath,
			setLoading,
			setValueByPath: props.addons?.setValueByPath || (() => { }),
			setValues: props.addons?.setValues || (() => { })
		})
	}

	const fileNameHandled = (str: string) => {
		return str && str.replace(/^(\w{10}).*(\.\w+)$/g, '$1***$2')
	}

	const newFileNameHandled = (str: string) => {
		// ^表示字符串开始，(.+?)是一个懒惰匹配组，用于捕获文件名，\.匹配点号，(\w+)是一个捕获组，用于匹配文件格式，以一个或多个单词字符结束。字符串结束由$标记。
		const fileList = str.match(/^(.+?)\.(\w+)$/)
		if (fileList) {
			// 文件名
			const fileName = fileList?.[1]
			// 文件类型
			const match = `.${fileList?.[2]}`
			let endStr = str
			fileName?.length > 10
				? (endStr = `${fileName.substring(0, 3) +
					'...' +
					fileName.substring(fileName.length - 3, fileName.length) +
					match
					}`)
				: str
			return endStr
		} else {
			return str
		}
	}

	const onRemoveFile = (index: number) => {
		const values = props.value?.filter((_, i) => i !== index)
		props.onChange?.(values?.length ? values : void 0)
		props.addons?.setValueByPath(props.addons.dataPath, values?.length ? values : undefined)
	}

	//  上传前二次确认弹窗
	const onUploadBefore = () => {
		Modal.confirm({
			keyboard: false,
			title: '上传确认',
			okText: '继续',
			onOk: onUpload,
			content: (
				<div>
					{/* <div>上传文件</div> */}
					<div>{props?.uploadBeforeMsgTitle ?? '上传后文件不可再进行修改'}</div>
					<div style={{ color: '#FF5F67' }}>
						<ExclamationCircleTwoTone
							twoToneColor="#FF5F67"
							style={{ marginLeft: '-21px', marginRight: '6px' }}
						/>
						{props?.uploadBeforeMsg}
					</div>
				</div>
			)
		})
	}

	const getErrorInfo = useMemo(() => {
		if (props.addons?.getFieldError) {
			return props.addons?.getFieldError(props.addons.dataPath)
		}
	}, [props])

	return (
		<div className="inline-upload" style={props?.style}>
			{isTiled === true ? (
				<div
					ref={fileUploadRef}
					className="upload-tiled"
					style={{ borderColor: getErrorInfo && getErrorInfo?.length > 0 ? '#ff4d4f' : '#d7dce4' }}
				>
					{props.value && props.value?.length > 0 && (
						<div className="upload-son">
							{props.value?.map((item, index) => {
								const downFile = () => {
									if (!!props.value?.[index]) {
										props.downloadFileFromID
											? props.downloadFileFromID(props.value?.[index]?.id)
											: downloadFileFromUrl(
												props.value?.[index]?.src,
												props.value?.[index]?.name || ''
											)
									}
								}
								return (
									<div
										key={index}
										className="file-tag"
										style={{ marginRight: !!props.value && !props.multiple ? 10 : 5 }}
									>
										{!disable && (
											<DownloadOutlined
												style={{ marginRight: '8px' }}
												onClick={downFile}
												title="文件下载"
											/>
										)}
										<Tooltip title={item?.name} color="white" styles={{ body: { color: '#333' } }}>
											<span
												style={{
													flex: 1,
													cursor: 'pointer',
													display: 'flex',
													position: 'relative'
												}}
												onClick={downFile}
											>
												<div className="file-name">
													{item?.customName
														? item?.customName?.slice(0, item?.customName?.lastIndexOf('.'))
														: // : newFileNameHandled(item?.name)}
														item?.name?.slice(0, item?.name?.lastIndexOf('.'))}
												</div>
												<span style={{ overflow: 'visible' }}>
													{item?.customName ? (
														item?.customName?.slice(item?.customName?.lastIndexOf('.'))
													) : (
														// : newFileNameHandled(item?.name)}
														<i style={{ fontStyle: 'inherit', color: '#aaa' }}>
															{item?.name?.slice(item?.name?.lastIndexOf('.'))}
														</i>
													)}
												</span>
											</span>
										</Tooltip>
										{!disable ? (
											<CloseOutlined title="移除文件" onClick={() => onRemoveFile(index)} />
										) : (
											<a onClick={downFile}>
												<DownloadOutlined />
											</a>
										)}
									</div>
								)
							})}
						</div>
					)}

					{!disable && (
						<>
							{!props.value && (
								<UploadOutlined
									style={{
										color: getErrorInfo && getErrorInfo?.length > 0 ? '#ff4d4f' : '#503fa6',
										marginRight: '5px'
									}}
								/>
							)}
							<div
								className="upload-btn"
								onClick={props?.uploadBeforeMsg ? onUploadBefore : onUpload}
								style={{
									width: !!props.value ? 'auto' : 'calc(100% - 30px)',
									textAlign: !!props.value ? 'center' : 'left',
									cursor: loading ? 'no-drop' : 'pointer',
									display: !!props.value && !props.multiple ? 'none' : '',
									marginLeft: '4px',
									minWidth: '56px',
									position: !!props.value ? 'absolute' : 'relative',
									right: !!props.value ? '0' : ''
								}}
							>
								<Spin spinning={loading}>
									<span
										style={{
											color:
												props.maxNum <= (props.value?.length || 0)
													? '#9d9d9d'
													: getErrorInfo && getErrorInfo?.length > 0
														? '#ff4d4f'
														: '#503fa6'
										}}
									>
										{props?.value && props?.value?.length > 0
											? '上传'
											: props.upName
												? props.upName
												: `上传${props.schema?.title}`}
									</span>
								</Spin>
							</div>
						</>
					)}
				</div>
			) : (
				<div ref={fileUploadRef} className="upload-body">
					{!!props.value?.[0] && (
						<div
							className="file-tag"
							style={{ marginRight: !!props.value && !props.multiple ? 10 : 0, flex: 1, width: 0 }}
						>
							<Tooltip title={props.value?.[0]?.name} color="white" styles={{
								body: { color: '#333' }
							}}>
								<span style={{ flex: 1 }}>
									{props.value?.[0]?.customName
										? props.value?.[0]?.customName
										: fileNameHandled(props.value?.[0]?.name)}
								</span>
							</Tooltip>
							{!disable ? (
								<CloseOutlined title="移除文件" onClick={() => onRemoveFile(0)} />
							) : (
								<a
									onClick={() => {
										if (!!props.value?.[0]) {
											props.downloadFileFromID
												? props.downloadFileFromID(props.value?.[0]?.id)
												: downloadFileFromUrl(
													props.value?.[0]?.src,
													props.value?.[0]?.name || ''
												)
										}
									}}
								>
									<DownloadOutlined />
								</a>
							)}
						</div>
					)}
					{props.value && props.value.length > 1 && (
						<Tooltip
							title={
								<div>
									{props.value?.map((e, i) => {
										if (i === 0) return
										return (
											<div className="file-tag" key={i}>
												<Tooltip
													title={e.name}
													color="white"
													styles={{ body: { color: '#333' } }}
													style={{ flex: 1 }}
												>
													<span style={{ flex: 1 }}>
														{e.customName ? e.customName : fileNameHandled(e.name)}
													</span>
												</Tooltip>
												{!disable ? (
													<CloseOutlined title="移除文件" onClick={() => onRemoveFile(i)} />
												) : (
													<a
														onClick={() => {
															props.downloadFileFromID
																? props.downloadFileFromID(e.id)
																: downloadFileFromUrl(e.src, e.name || '')
														}}
													>
														<DownloadOutlined />
													</a>
												)}
											</div>
										)
									})}
								</div>
							}
							getPopupContainer={() => fileUploadRef.current || document.body}
							color="white"
						>
							<Tag color="#f5f4fb" style={{ margin: '0 auto 0 8px' }}>
								<span style={{ color: '#503fa6' }}>{props.value.length - 1}</span>
							</Tag>
						</Tooltip>
					)}

					{!disable && (
						<>
							{!props.value && <UploadOutlined style={{ color: '#503fa6', marginRight: '5px' }} />}
							<div
								className="upload-btn"
								onClick={props?.uploadBeforeMsg ? onUploadBefore : onUpload}
								style={{
									width: !!props.value ? 'auto' : 'calc(100% - 30px)',
									textAlign: !!props.value ? 'center' : 'left',
									cursor: loading ? 'no-drop' : 'pointer',
									display: !!props.value?.length && !props.multiple ? 'none' : '',
									marginLeft: '4px'
								}}
							>
								<Spin spinning={loading}>
									<span
										style={{
											color: props.maxNum <= (props.value?.length || 0) ? '#9d9d9d' : '#503fa6'
										}}
									>
										{props.upName ? props.upName : `上传${props.schema?.title}`}
									</span>
								</Spin>
							</div>
						</>
					)}
				</div>
			)}

			{downLoad && (
				<a
					// style={{ marginLeft: 3 }}
					onClick={() => {
						if (!!props.value?.[0]) {
							props.downloadFileFromID
								? props.downloadFileFromID(props.value?.[0]?.id)
								: downloadFileFromUrl(props.value?.[0]?.src, props.value?.[0]?.name || '')
						}
					}}
				>
					<DownloadOutlined />
				</a>
			)}
			<div className="upload-desc">{props?.description && <p>{props?.description}</p>}</div>
			{props.extra ? <div className="upload-extra">{props.extra}</div> : null}
		</div>
	)
}
