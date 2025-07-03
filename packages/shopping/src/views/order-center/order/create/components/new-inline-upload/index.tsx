import { useRef, useEffect, useState, CSSProperties, useCallback, memo } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Typography, Input, message, Popover, Spin, Tooltip, Button } from '@shared/deps/antd'
import { UploadOutlined, CloseCircleFilled, EyeOutlined, DownloadOutlined, CloseOutlined } from '@ant-design/icons'
import { upload } from '@/api/request'
import modules from './uploads.module.scss'
import { deepCopy } from '@/utils/common'
import axios from 'axios'
import themeConfigToken from '@/const/theme-config-token'

type props = {
	source?: boolean
	accept?: string
	max?: number // 文件数量
	allFileSize?: number //所有文件总限制大小
	maxFileSize?: number //文件大小限制
	fileTemplate?: string //模板文件地址
	conStyle?: CSSProperties
	remarks?: string | string[]
	// filelist?: TFile[]
	value?: TFile[]
	onClick?: (value: TFile) => void
	islook?: boolean
	errorLable?: string
	errorfunction?: Function
	width?: number
	mode?: boolean // 不填是表单模式 ，1是表格表单项模式
	children?: string
	onlyUpload?: boolean
	onChange?: any
}
export type TFile = {
	src: string
	name: string
	size?: number
	fileData?: any
	id?: number | string
	ossUrl?: string
	classification?: number
	fileName?: string
	fileUrl?: string
}
interface state {
	loading: boolean
	maxFileSize: number
	list: TFile[]
}

export default ({
	accept,
	max,
	maxFileSize,
	remarks,
	// filelist = [],
	errorfunction,
	value,
	fileTemplate,
	allFileSize,
	conStyle,
	source,
	islook,
	errorLable,
	onClick,
	width,
	mode,
	onlyUpload,
	children,
	onChange
}: props) => {
	console.log(value)

	const [state, setState] = useSetState<state>({
		loading: false,
		maxFileSize: (maxFileSize ?? 0) * 1024 || 10240,
		list: []
	})
	const fileChange = (e: any) => {
		setState({ loading: true })
		const { files } = e.target
		if (accept && !accept.split(',').includes(files[0].name.slice(files[0].name.lastIndexOf('.')))) {
			setState({ loading: false })
			return message.error('文件格式不支持，请检查文件类型')
		}

		if (allFileSize && state.list.map(val => val?.size).length > 0) {
			let sum = state.list.map(val => val?.size).reduce((total, cur) => total! + cur!)

			if (sum + files[0].size > allFileSize * 1024) {
				if (allFileSize > 1024) {
					return message.error(`全部文件加起来不能超过${(allFileSize / 1024).toFixed(0)}MB`)
				} else {
					return message.error(`全部文件加起来不能超过${allFileSize}kb`)
				}
			}
		}
		if (files[0].size < state.maxFileSize * 1024) {
			const formData = new FormData()
			formData.append('files', files[0])
			if (formData) {
				upload(formData)
					.then((res: any) => {
						const fileCopy = state.list
						const { url, oldFileName, fileSize } = res.data[0]
						if (source) {
							fileCopy.push({ src: url, name: oldFileName, size: fileSize, fileData: files[0] })
						} else {
							fileCopy.push({ src: url, name: oldFileName, size: fileSize })
						}
						setState({
							loading: false,
							list: fileCopy
						})
						onChange(deepCopy(fileCopy))

						if (!source) {
							errorfunction && errorfunction('')
							message.success('上传成功')
						}
					})
					.catch(() => {
						setState({ loading: false })
					})
			}
		} else {
			setState({ loading: false })

			if (state.maxFileSize >= 1024) {
				message.error(`超出文件大小限制, 请上传${(state.maxFileSize / 1024).toFixed(0)}MB内的文件`)
			} else {
				message.error(`超出文件大小限制, 请上传${state.maxFileSize}kb内的文件`)
			}
		}
		document.getElementById('form-input-change')?.remove()
	}
	const delFile = (e: any, key?: string | number) => {
		e.stopPropagation()
		console.log(state.list)

		const fileCopy = state.list.filter(({ src, id }) => (src ? src !== key : id !== key))
		setState({ list: fileCopy })
		onChange(deepCopy(fileCopy))
	}
	const uploadChange = useMemoizedFn(() => {
		if (max && state.list.length >= max) {
			return message.error(`最多上传${max}个文件`)
		}
		const input = document.createElement('input')
		input.setAttribute('id', 'form-input-change')
		input.setAttribute('type', 'file')
		input.setAttribute('accept', accept || '')
		input.onchange = fileChange
		input.style.display = 'none'
		document.body.appendChild(input)
		input.click()
	})

	useEffect(() => {
		setState({ list: value ?? [] })
	}, [value])

	// useEffect(() => {
	// 	setState({
	// 		maxFileSize: maxFileSize || state.maxFileSize // 文件大小限制、默认10MB
	// 	})
	// }, [])
	// 下载模板文件和文件
	const downloadTemplate = useMemoizedFn((file: any) => {
		if (onClick) {
			return onClick(file)
		}
		axios.get(file.src!, { responseType: 'blob' }).then((res: any) => {
			const blob = new Blob([res.data])
			let a = document.createElement('a')
			a.href = URL.createObjectURL(blob)
			a.download = file.name
			a.click()
		})
	})
	const DownIcon = () => {
		return (
			<span style={{ color: '#5790FF' }}>
				<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M6.41667 7.67713L6.41667 1.46094H7.58333L7.58333 7.67775L9.23356 6.02752L10.0585 6.85248L7.00031 9.91069L3.9421 6.85248L4.76706 6.02752L6.41667 7.67713ZM2.91667 11.3776V10.2109H1.75L1.75 12.5443L12.25 12.5443V10.2109H11.0833V11.3776L2.91667 11.3776Z"
						fill="#503FA6"
					/>
				</svg>
			</span>
		)
	}

	const FileItemDom = (key: number, record?: TFile) => {
		return (
			<div
				className={modules.lineCont}
				key={key}
				style={{
					width: mode ? 'fit-content' : '0',
					flex: mode ? 0 : 1,
					maxWidth: mode ? '230px' : 'auto',
					display: mode ? 'inline-block' : 'flex'
				}}
			>
				<div
					className={modules.firstFile}
					style={{ display: record ? 'flex' : 'none', width: mode ? '100%' : '0' }}
				>
					<p className={modules.fileTitle}>
						<Tooltip
							placement="topLeft"
							title={record?.name}
							color="#fff"
							styles={{
                                body: { color: '#333' }
                            }}
						>
							<span className={modules.name}>
								{record?.name?.slice(0, record?.name?.lastIndexOf('.'))}
							</span>
						</Tooltip>
						<i>{record?.name?.slice(record?.name?.lastIndexOf('.'), record?.name?.length)}</i>
					</p>
					{!islook ? (
						<>
							{mode && (
								<a
									onClick={() => downloadTemplate(record)}
									style={{ width: 20, paddingLeft: 4, height: '16px' }}
								>
									<DownIcon />
								</a>
							)}
							<CloseOutlined
								style={{ color: '#503FA6' }}
								onClick={e => {
									e.preventDefault()
									delFile(e, record?.src ? record.src : record?.id)
								}}
							/>
						</>
					) : (
						<a
							onClick={() => downloadTemplate(record)}
							style={{ width: 20, paddingLeft: 4, height: '16px' }}
						>
							<DownIcon />
						</a>
					)}
				</div>
				{state.list.length > 1 && !mode ? (
					<Popover
						placement="bottomRight"
						content={
							<div className={modules.uploadNumCont}>
								{state.list?.map((item: any, key: number) => {
									return (
										<div key={key}>
											{/* <a href={item.src}> */}
											<p>
												<span>{item?.name?.slice(0, item?.name?.lastIndexOf('.'))}</span>
												<i>
													{item?.name?.slice(item.name.lastIndexOf('.'), item?.name?.length)}
												</i>
											</p>
											{/* </a> */}
											{!islook ? (
												<CloseOutlined
													style={{ color: '#503FA6' }}
													onClick={e => delFile(e, item?.src ? item.src : item.id)}
												/>
											) : (
												<a
													onClick={() => downloadTemplate(state.list[key])}
													style={{
														width: 20,
														paddingLeft: 4,
														textAlign: 'center'
													}}
												>
													<DownIcon />
												</a>
											)}
										</div>
									)
								})}
							</div>
						}
					>
						<div style={islook ? { marginRight: '4px' } : {}} className={modules.ortherFile}>
							{state.list.length}
						</div>
					</Popover>
				) : (
					<></>
				)}
			</div>
		)
	}
	return (
		<div className={modules['upload-dom']} style={{ width: width ? `${width}px` : '100%', ...conStyle }}>
			{!state.list[0] && islook ? (
				<Input disabled style={{ width: '100%' }}></Input>
			) : (
				<Spin spinning={state.loading}>
					{onlyUpload ? (
						<Button type="primary" onClick={uploadChange}>
							{children}
						</Button>
					) : (
						<div
							className={modules.uploadItem}
							style={{
								border: mode && islook ? 'none' : '1px solid',
								borderColor: errorLable ? '#ff4d4f' : '#D7DCE4',
								width:
									mode && state?.list?.length
										? '360px'
										: mode && !state?.list?.length
										? '184px'
										: '100%'
							}}
						>
							{islook ? null : state.list?.length == 0 ? (
								<UploadOutlined style={{ color: themeConfigToken.colorPrimary }} />
							) : (
								''
							)}
							{!mode && FileItemDom(0, state.list[0])}
							{mode ? (
								<div style={{ flex: 1 }}>
									{state.list.map((val, index) => {
										return FileItemDom(index, val)
									})}
								</div>
							) : (
								''
							)}
							{!islook && (
								<i className={modules.txt} onClick={uploadChange}>
									上传
								</i>
							)}
							{fileTemplate ? (
								<div
									className={modules.downloadTemp}
									onClick={() => {
										downloadTemplate({ src: fileTemplate, name: fileTemplate })
									}}
								>
									模板下载
									<DownIcon />
								</div>
							) : null}
						</div>
					)}
				</Spin>
			)}
			{errorLable ? <span style={{ color: '#ff4d4f' }}>请上传{errorLable}</span> : null}
			<div className={modules.remarks}>
				{Array.isArray(remarks)
					? remarks.map((item, key) => {
							return (
								<div style={{ color: '#666' }} key={key}>
									{item}
								</div>
							)
					  })
					: remarks}
			</div>
		</div>
	)
}
