import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Modal, Steps, Button, Row, Col, message, Popover } from '@shared/deps/antd'
import { downloadFileFromUrl, downloadFileFromStream } from '@/utils/common'
import module from './index.module.scss'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { UploadOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons'
import { StoreState } from '@/store'
import {
	financeForecastQuotationImport,
	financeForecastQuotationImportDownloadFailRecord,
	financeForecastQuotationImportGetSuccessData,
	financeForecastQuotationImportTemplate,
} from '@/api/finance/apply-extension'
import dayjs from '@shared/deps/dayjs'
import { useSelector } from 'react-redux'
import { PAUMfailState, PAUMIProps, PAUMstates } from '../interface'
import { getCurrentOrgProductLine, getLineValue, getReceiverCompanyName } from '@/api/finance/price-apply'

const { Step } = Steps

const ImportModal: React.FC<PAUMIProps> = props => {
	const uploadForm = useRef<FormInstance>(null)
	const inputRef: any = useRef()
	const { dict, title, visible, onClose, onSuccess } = props
	const { accept, maxFileSize, filelist } = props.uploadConfig ?? {}
	const { user } = useSelector((store: StoreState) => store.counter)
	const [productTypeList, setProductTypeList] = useState<number[]>([])

	const [states, setStates] = useSetState<PAUMstates>({
		key: 1,
		data: {},
		loading: false,
		maxFileSize: maxFileSize || 1024,
		list: filelist ?? [],
		file: undefined
	})

	const [file, setFile, resetState] = useResetState<PAUMfailState>({
		failKey: '',
		failNum: 0,
		successDataKey: '',
		successNum: 0,
		totalNum: 0
	})
	const { stepsTitle, hasTip = false } = props

	const [downFileState, setDownFileState, resetDownFileState] = useResetState<{ disabled: boolean; sceneType?: number }>({
		disabled: true,
		sceneType: undefined
	})

	const [nextDisabled, setNextDisabled] = useState(true)

	const handleOk = useMemoizedFn(async () => {
		if (file.successNum > 0) {
			try {
				setStates({ loading: true })
				const res = await financeForecastQuotationImportGetSuccessData({
					successDataKey: file.successDataKey,
					sceneType: downFileState.sceneType
				})
				onSuccess?.(res?.data)
				onClose?.()
			} finally {
				setStates({ loading: false })
			}
		} else {
			message.error('无可导入数据')
		}
	})

	const getLineValueToDict = useMemoizedFn((data: any) => {
		const list = dict?.commodity_product_line_value?.filter((i: { value: string }) =>
			data.includes(Number(i.value))
		)
		setProductTypeList(list)
	})

	const reset = useMemoizedFn(() => {
		setStates({ key: 0, data: {} })
		resetState()
	})

	const next = useMemoizedFn(() => {
		// setStates({ key: 1 })
		setStates({ loading: true })
		uploadForm.current?.validateFields().then(val => {
			if (!states.file || states.file?.length == 0) {
				message.error('请上传文件')
			}
			const formData = new FormData()
			formData.append('file', states.file[0]) // 文件
			formData.append('sceneType', val.sceneType ?? '') // 场景类型
			formData.append('productLineValue', val.productLineValue) // 产品线
			financeForecastQuotationImport(formData)
				.then((res: any) => {
					message.success('上传成功')
					setFile(res.data)
					setStates({ key: 1, data: val })
				})
				.catch(res => {
					// message.error()
				})
				.finally(() => {
					setStates({ loading: false })
				})
		})
	})

	const [receiverCompanyName, setReceiverCompanyName] = useState<{ name: string; id: number; sceneType?: number }>({ name: '', id: 0, sceneType: undefined })
	const getReceiverCompanyNames = useMemoizedFn(() => {
		getReceiverCompanyName().then(({ data }) => {
			!data.id ? message.error('不存在受理方，无法导入！') : null
			setReceiverCompanyName({ name: data?.name ?? '--', id: data?.id ?? 0, sceneType: 1 })
			setDownFileState({ disabled: false, sceneType: 1 })
		})
	})

	useEffect(() => {
		if (visible) {
			// 格力
			if (Number(user.outletsId) === 1) {
				setReceiverCompanyName({ name: user.outletsName as string, id: Number(user.outletsId), sceneType: 2 })
				setDownFileState({ disabled: false, sceneType: 2 })
			} else {
				// 非格力
				getReceiverCompanyNames()
			}
			getCurrentOrgProductLine({
				orgId: user.currentOrgId ?? 0
			}).then(({ data }) => {
				getLineValueToDict(data?.productLineValueList)
			})
		} else {
			uploadForm.current?.resetFields()
			setStates((states: PAUMstates) => ({
				...states,
				list: [],
				file: null
			}))
			resetDownFileState()
			setNextDisabled(true)
		}

		return () => {
			setStates({ key: 0, data: {} })
			setFile({ failKey: '', failNum: 0, successDataKey: '', successNum: 0, totalNum: 0 })
		}
	}, [visible])

	const schema: Schema = {
		type: 'object',
		column: 1,
		labelWidth: 100,
		displayType: 'row',
		// colon: false,
		properties: {
			applicantName: {
				title: '申请方',
				type: 'string',
				widget: 'html',
				defaultValue: user.outletsName,
				
			},
			receiverCompanyName: {
				title: '受理方',
				type: 'string',
				widget: 'html',
				defaultValue: receiverCompanyName.name,
			},
			sceneType: {
				type: 'string',
				title: '场景类型',
				widget: 'select',
				disabled: true,
				defaultValue: receiverCompanyName.sceneType,
				placeholder: '请选择场景类型',
				className: module['form-label'],
				rules: [
					{
						required: true,
						message: '请选择场景类型'
					}
				],
				props: {
					options: dict?.finance_forecast_quotation_scene_type ?? []
				}
			},
			productLineValue: {
				title: '产品线',
				type: 'string',
				widget: 'select',
				placeholder: '请选择产品线',
				className: module['form-label'],
				rules: [
					{
						required: true,
						message: '请选择产品线'
					}
				],
				props: {
					options: productTypeList ?? []
				}
			},
			uploadRefValue: {
				title: '预报单',
				widget: 'getUpload',
				className: module['form-label'],
				// width: 250,
				rules: [
					{
						required: true,
						message: '请上传文件'
					}
				],
				props: {
					accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					singleMaxSize: 10,
					maxNum: 10,
					multiple: true,
					upName: '上传文件'
				}
			},
		}
	}
	const onChange = useMemoizedFn((e: any) => {
		const { files } = e.target
		setStates({
			list: [files[0]],
			file: files
		})
		setFile(file)
		if (files[0] && uploadForm.current?.getValueByPath('productLineValue') > 0 && uploadForm.current?.getValueByPath('sceneType')) {
			setNextDisabled(false)
		} else {
			setNextDisabled(true)
		}
		uploadForm.current?.setValueByPath('uploadRefValue', file)
		uploadForm.current?.removeErrorField('uploadRefValue')
	})
	const getUpload = useMemoizedFn((val: any) => {
		const getSceneType = val?.addons?.getValueByPath('sceneType') ?? ''
		return (
			<div className={module['upload']}>
				<input type="file" ref={inputRef} accept={accept} onChange={onChange} style={{ display: 'none' }} />
				<div
					className={
						val.className == 'fr-item-status-error' ? module['upload-input-error'] : module['upload-input']
					}
				>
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
				<div className={module['downloadfile-button']}>
					<Button
						type='primary'
						ghost
						disabled={downFileState.disabled}
						onClick={() => {
							if (!downFileState.disabled) {
								// console.log('下载',);
								financeForecastQuotationImportTemplate(downFileState.sceneType as number).then(({ data }) => {
									const label = dict?.finance_forecast_quotation_scene_type?.find((i: { value: string }) => Number(i.value) === downFileState.sceneType)?.label ?? ''
									downloadFileFromUrl(
										data,
										`【${label}】预报申请-导入模板-${dayjs().format('YYYY-MM-DD')}.xlsx`
									)
								})
							} else {
								message.error('请先选择场景类型')
							}
						}}
					>
						<DownloadOutlined />
						下载模板
					</Button>
					{
						!getSceneType &&
						<span style={{ color: '#ff4d4f' }}>请选择场景类型</span>
					}
				</div>
			</div>
		)
	})
	const delFile = useMemoizedFn(() => {
		setStates({
			list: [],
			file: null
		})
		inputRef.current.value = ''
		setFile({ failKey: '', failNum: 0, successDataKey: '', successNum: 0, totalNum: 0 })
		setNextDisabled(true)
		uploadForm.current?.setValueByPath('uploadRefValue', undefined)
	})
	const File = useMemoizedFn(({ del, name, fileNameHead }: { name: string; del: Function; fileNameHead?: number }) => {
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
	})

	const steps = [
		{
			title: stepsTitle[0],
			content: (
				<div>
					<FormRender
						schema={schema}
						widgets={{ getUpload }}
						ref={uploadForm}
						watch={{
							'sceneType': async (val) => {
								setDownFileState({ disabled: false, sceneType: val })
							},
							'productLineValue': (val) => {
								if (val && states.file?.length > 0 && uploadForm.current?.getValueByPath('sceneType')) {
									setNextDisabled(false)
								} else {
									setNextDisabled(true)
								}
							},
						}}
					>

					</FormRender>
					<div style={{ marginTop: 16, marginLeft: '7px', color: '#9D9D9D' }}>
						<div>说明：</div>
						<div>1.请按照模板上传对应文件</div>
						<div>2.每个文件不能超过1000条记录。</div>
					</div>
				</div>
			),
			footer: <>
				<Button key="back" ghost type="primary" onClick={() => onClose()}>
					取消
				</Button>
				<Button
					key="submit"
					type="primary"
					disabled={!receiverCompanyName.name ? true : nextDisabled}
					loading={states.loading}
					onClick={() => next()}>
					下一步
				</Button>
			</>
		},
		{
			title: stepsTitle[1],
			content: (
				<div className={module['exprot-result']}>
					<div className={module['exprot-result-title']}>校验结果</div>
					<div>无法导入信息：<span style={{ color: '#f36060' }}>{file.unableImportInfo}</span></div>
					<div className={module['exprot-result-title']}>预报申请单</div>
					<div>
						<span className={module['exprot-result-span']}>共有记录</span>
						<span>
							<span style={{ color: '#5443a7', fontWeight: 'bold' }}> {file.totalNum} </span>条
						</span>
					</div>
					<div>
						<span className={module['exprot-result-span']}>可导入记录</span>
						<span>
							<span style={{ color: '#45AF2E', fontWeight: 'bold' }}> {file.successNum} </span>条
						</span>
					</div>
					<div>
						<span className={module['exprot-result-span']}>无法导入记录</span>
						<span>
							<span style={{ color: '#F03C3C', fontWeight: 'bold' }}> {file.failNum} </span>条
						</span>
					</div>
					{
						file.failKey?.length > 0 &&
						<div>
							<Button
								type='primary'
								ghost
								onClick={() => {
									financeForecastQuotationImportDownloadFailRecord({ failKey: file.failKey, sceneType: downFileState.sceneType }).then((res: any) => {
										const { data, headers } = res
										const label = dict?.finance_forecast_quotation_scene_type?.find((i: { value: string }) => Number(i.value) === downFileState.sceneType)?.label ?? ''
										downloadFileFromStream(
											data,
											`【${label}】预报申请-导入失败原因说明-${dayjs().format('YYYY-MM-DD')}.xlsx`
										)
									})
								}}>
								<DownloadOutlined />
								点击下载错误说明
							</Button>
						</div>
					}
				</div>
			),
			footer: <>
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
					导入文件
				</Button>
			</>
		}
	]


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
				<Steps className={module['step']} current={states.key} labelPlacement="vertical">
					{steps.map(item => (
						<Step key={item.title} title={item.title} />
					))}
				</Steps>
			</div>
			<Row>
				<Col span={22} offset={2}>
					{steps[states.key].content}
				</Col>
			</Row>
		</Modal>
	)
}

export default ImportModal
