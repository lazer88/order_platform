import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { message, Spin, Tooltip, Tag } from '@shared/deps/antd'
import { FormInstance, Schema, WidgetProps } from '@shared/deps/form-render'
import { UploadOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons'
import uploadHandle from './config/upload-handle'
import { downloadFileFromUrl } from '@/utils/common'
import Template from '@/components/template'
import { cx } from '@shared/deps'

/*
	API
	参数             说明                     类型       默认值
	accept          文件类型限制               string    --
	multiple        多选                      boolean   --
	singleMaxSize   单个文件最大尺寸（单位MB）   number    10
	singleDocumentMaxSize  单个文档最大尺寸（单位MB）   number    100
	allMaxSize      多文件整体最大尺寸（单位MB）number    100
	maxNum          最大文件上传个数            number    10
*/

interface FCP extends Omit<WidgetProps, 'value'> {
	value?: { name: string; size: number; src: string; customName?: string; id?: number }[]
	accept?: string
	singleMaxSize: number
	singleDocumentMaxSize: number
	allMaxSize: number
	maxNum: number
	multiple?: boolean
	downloadFileFromID?: Function
	// 是否平铺
	isTiled?: boolean
	// 是否可以下载，
	showDownload?: boolean
}

const Index: React.FC<FCP> = props => {
	const {
		value,
		addons,
		multiple,
		singleMaxSize = 10,
		singleDocumentMaxSize = 100,
		allMaxSize = 100,
		disabled,
		maxNum,
		downloadFileFromID,
		description,
		isTiled = false,
		showDownload = false,
		...atr
	} = props
	const { dataPath, setValueByPath, setValues } = addons ?? {}
	const fileUploadRef = useRef<HTMLDivElement>(null)
	const [loading, setLoading] = useState(false)
	const onUpload = () => {
		if (maxNum <= (value?.length || 0) || disabled) {
			return
		}

		uploadHandle({
			...props,
			loading,
			dataPath,
			setLoading,
			setValueByPath,
			setValues
		})
	}

	const [first, ...list] = value ?? []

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
				? (endStr = `${
						fileName.substring(0, 3) +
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
		const values = value?.filter((_, i) => i !== index)
		props.onChange?.(values?.length ? values : void 0)
		setValueByPath && setValueByPath(dataPath, values?.length ? values : void 0)
	}

	const getErrorInfo = useMemo(() => {
		if (props.addons?.getFieldError) {
			return props.addons?.getFieldError(props.addons.dataPath)
		}
	}, [props])

	return (
		<div className="inline-upload">
			{isTiled === true ? (
				<div
					ref={fileUploadRef}
					className={cx('upload-tiled', { ['tiled-disabled']: disabled })}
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
										{!disabled && (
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
										{!disabled ? (
											<div>
												<CloseOutlined title="移除文件" onClick={() => onRemoveFile(0)} />
											</div>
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
								)
							})}
						</div>
					)}

					{!disabled && (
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
								onClick={onUpload}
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
				<div ref={fileUploadRef} className={cx('upload-body', { disabled })}>
					<Template open={!!first}>
						<div className="file-tag" style={{ marginRight: !!value && !multiple ? 10 : 0 }}>
							<div style={{ display: 'flex', alignItems: 'center', flex: 1, width: '0' }}>
								<Template open={showDownload}>
									<DownloadOutlined
										style={{ marginRight: '8px' }}
										title="文件下载"
										onClick={() => {
											if (!!value?.[0]) {
												downloadFileFromID
													? downloadFileFromID(value?.[0]?.id)
													: downloadFileFromUrl(value?.[0]?.src, value?.[0]?.name || '')
											}
										}}
									/>
								</Template>
								<Tooltip title={first?.name} color="white" styles={{ body: { color: '#333' } }}>
									<span className="file-name">
										{first?.customName ? first?.customName : fileNameHandled(first?.name ?? '')}
									</span>
								</Tooltip>
							</div>
							<Template
								open={disabled}
								fillers={<CloseOutlined title="移除文件" onClick={() => onRemoveFile(0)} />}
							>
								<DownloadOutlined
									style={{ marginRight: '8px' }}
									title="文件下载"
									onClick={() => {
										if (!!value?.[0]) {
											downloadFileFromID
												? downloadFileFromID(value?.[0]?.id)
												: downloadFileFromUrl(value?.[0]?.src, value?.[0]?.name || '')
										}
									}}
								/>
							</Template>
						</div>
					</Template>
					<Template open={!!list.length}>
						<Tooltip
							title={
								<div className="upload-more">
									{list?.map((e, i) => {
										return (
											<div className="file-tag" key={i}>
												<div>
													<Template open={showDownload}>
														<DownloadOutlined
															style={{ marginRight: '8px' }}
															title="文件下载"
															onClick={() => {
																console.log('下载')

																downloadFileFromID
																	? downloadFileFromID(e.id)
																	: downloadFileFromUrl(e.src, e.name || '')
															}}
														/>
													</Template>

													<Tooltip
														title={e.name}
														color="white"
														styles={{ body: { color: '#333' } }}
													>
														{e.customName ? e.customName : fileNameHandled(e.name)}
													</Tooltip>
												</div>
												{!disabled ? (
													<div className="removeAndDown">
														<CloseOutlined
															title="移除文件"
															onClick={() => onRemoveFile(i)}
														/>
													</div>
												) : (
													<div
														onClick={() => {
															console.log('下载')

															downloadFileFromID
																? downloadFileFromID(e.id)
																: downloadFileFromUrl(e.src, e.name || '')
														}}
													>
														<DownloadOutlined />
													</div>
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
								<span style={{ color: '#503fa6' }}>{list.length}</span>
							</Tag>
						</Tooltip>
					</Template>

					{!value && <UploadOutlined style={{ marginRight: '4px' }} />}
					<div
						className={cx('upload-btn', { disabled: maxNum <= (value?.length ?? 0) })}
						onClick={onUpload}
						style={{
							width: !!value ? 50 : 'calc(100% - 30px)',
							textAlign: !!value ? 'center' : 'left',
							display: !!value && !multiple ? 'none' : ''
						}}
					>
						<Spin spinning={loading}>
							<span>上传{!!value ? '' : '文件'}</span>
						</Spin>
					</div>
				</div>
			)}

			<Template open={!!description}>
				<div className="upload-desc">{props?.description && <p>{props?.description}</p>}</div>
			</Template>
		</div>
	)
}

export default Index
