import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { message, Spin, Tooltip, Tag, Modal } from '@shared/deps/antd'
import { FormInstance, Schema, WidgetProps } from '@shared/deps/form-render'
import { UploadOutlined, CloseOutlined, DownloadOutlined, ExclamationCircleTwoTone } from '@ant-design/icons'
// import uploadHandleSecond from './config/upload-handle-second'
import { downloadFileFromUrl } from '@/utils/common'
import Template from '@/components/template'
import { cx } from '@shared/deps'
import uploadHandleSecond from './config/upload-handle-second'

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
	hiddenTips?: boolean
	uploadBeforeMsg?: string
}

const Index: React.FC<FCP> = props => {
	console.log(props);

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
		accept,
		hiddenTips,
		uploadBeforeMsg,
		...atr
	} = props
	const { dataPath, setValueByPath, setValues, changeFileValue } = addons ?? {}
	const fileUploadRef = useRef<HTMLDivElement>(null)
	const [loading, setLoading] = useState(false)
	const onUpload = () => {
		if (maxNum <= (value?.length || 0) || disabled) {
			return
		}

		uploadHandleSecond({
			...props,
			loading,
			dataPath,
			setLoading,
			setValueByPath,
			setValues,
			changeFileValue
		})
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
					<div>上传文件</div>
					<div>上传后文件不可再进行修改</div>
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
	const [first, ...list] = value ?? []

	const fileNameHandled = (str: string) => {
		return str && str.replace(/^(\w{10}).*(\.\w+)$/g, '$1***$2')
	}

	const onRemoveFile = (index: number) => {
		const values = value?.filter((_, i) => i !== index)
		setValueByPath && setValueByPath(dataPath, values?.length ? values : undefined)
		changeFileValue(null)
	}

	return (
		<div className="inline-upload">
			<div ref={fileUploadRef} className={cx('upload-body', { disabled })}>
				<Template open={!!first}>
					<div className="file-tag" style={{ marginRight: !!value && !multiple ? 10 : 0 }}>
						<Tooltip title={first?.name} color="white" styles={{ body: { color: '#333' } }}>
							<span className="file-name">{first?.customName ? first?.customName : fileNameHandled(first?.name ?? '')}</span>
						</Tooltip>
						<Template
							open={disabled}
							fillers={<CloseOutlined title="移除文件" onClick={() => onRemoveFile(0)} />}
						>
							{!disabled && <DownloadOutlined
								onClick={() => {
									if (!!value?.[0]) {
										downloadFileFromID
											? downloadFileFromID(value?.[0]?.id)
											: downloadFileFromUrl(value?.[0]?.src, value?.[0]?.name || '')
									}
								}}
							/>}
						</Template>
					</div>
				</Template>
				<Template open={!!list.length}>
					<Tooltip
						title={
							<div>
								{list?.map((e, i) => {
									return (
										<div className="file-tag" key={i}>
											<Tooltip title={e.name} color="white" styles={{ body: { color: '#333' } }}>
												{e.customName ? e.customName : fileNameHandled(e.name)}
											</Tooltip>
											{!disabled ? (
												<CloseOutlined title="移除文件" onClick={() => onRemoveFile(i)} />
											) : (
												<div
													onClick={() => {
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
					onClick={uploadBeforeMsg ? onUploadBefore : onUpload}
					style={{
						width: !!value ? 50 : 'calc(100% - 30px)',
						textAlign: !!value ? 'center' : 'left',
						display: !!value && !multiple ? 'none' : ''
					}}
				>
					<Spin spinning={loading}>
						{
							!!value ? '' :
								<div style={{ display: 'flex', justifyContent: 'space-between' }}>
									<div>{!!value ? '' : '上传文件'}</div>
									{
										hiddenTips ? <></> : <div style={{ color: '#c1c1c1' }}>
											支持：{`${accept?.split(',').join('、')}`}
										</div>
									}

								</div>
						}

					</Spin>

				</div>
			</div>

			<Template open={!!description}>{description}</Template>
		</div>
	)
}

export default Index
