import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Modal, Steps, Button, Row, Col, message, Popover } from '@shared/deps/antd'
import { downloadFileFromUrl, downloadFileFromStream } from '@/utils/common'
import module from './upload-modal.module.scss'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { UploadOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons'
import { downloadFileTemplate, downloadPriceFailRecord, getPriceSuccessData, getSuperiorChannelOutletsRootOrgInfo, importPriceFile, listEffectiveStandardPrice } from '@/api/finance/price-apply'
import dayjs from '@shared/deps/dayjs'
import { PAUMfailState, PAUMIProps, PAUMstates } from '../interface'
import warningIcon from '@/assets/images/icons/warning.png'
import { useLocation } from 'react-router-dom'

const { Step } = Steps


const UploadModal: React.FC<PAUMIProps> = props => {
	const uploadForm = useRef<FormInstance>(null)
	const inputRef: any = useRef()
	const { stepsTitle, dict, title, visible, onClose, onSuccess } = props
	const { state } = useLocation()

	const { accept, maxFileSize, filelist, sceneType, detail } = props.uploadConfig ?? {}
	const [supplier, setSupplier] = useState(0) // 顶级组织ID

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


	const [nextDisabled, setNextDisabled] = useState(true)

	const handleOk = async () => {
		if (file.successNum > 0) {
			let priceListData: any = []
			try {
				setStates({ loading: true })
				await getPriceSuccessData({ successDataKey: file.successDataKey, sceneType }).then(async (res) => {
					await listEffectiveStandardPrice({ // 基准价
						...(state?.type === 'edit' ? { currentOutletsId: detail?.applicantId } : {}),
						channelOutletsId: supplier,
						commodityIdAndProductionCodeIdQueries: res.data?.map((i: { commodityId: number, productionCodeId: number }) => {
							return {
								commodityId: i.commodityId,
								productionCodeId: i.productionCodeId
							}
						})
					}).then((ress) => {
						const obj: { [key: number]: number } = {}
						ress.data?.map((i: { commodityId: number; price: number, productionCodeId: number }) => {
							obj[i.productionCodeId ? i.productionCodeId : i.commodityId] = i.price
						})
						priceListData = res.data?.map((i: any) => {
							return {
								...i,
								standardPrice: obj[i.productionCodeId ? i.productionCodeId : i.commodityId] ?? undefined,
							}
						})
					})
				}).finally(() => {
					onSuccess(priceListData)
				})
			} finally {
				setStates({ loading: false })
			}
		} else {
			message.error('无可导入数据')
		}
	}

	const reset = useMemoizedFn(() => {
		setStates({ key: 0, data: {} })
		resetState()
	})

	const next = useMemoizedFn(() => {
		setStates({ loading: true })
		uploadForm.current?.validateFields().then(val => {
			if (!states.file || states.file?.length == 0) {
				message.error('请上传文件')
			}
			const formData = new FormData()
			formData.append('file', states.file[0]) // 文件
			formData.append('priceApplicationId', state?.id ?? 0) // 场景类型
			importPriceFile(formData)
				.then((res: any) => {
					message.success('上传成功')
					setFile(res.data)
					setStates({ key: 1, data: val })
					if (res.data?.successNum > 0) {
						getSuperiorChannelOutletsRootOrgInfo({}).then(res => {
							setSupplier(res.data.id)
						})
					}
				})
				.catch(res => {
					// message.error()
				})
				.finally(() => {
					setStates({ loading: false })
				})
		})
		setStates({ loading: false })
	})

	const schema: Schema = {
		type: 'object',
		column: 1,
		labelWidth: 90,
		displayType: 'row',
		colon: true,
		properties: {
			uploadRefValue: {
				title: '价格清单',
				widget: 'getUpload',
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
		if (files[0]) {
			setNextDisabled(false)
		} else {
			setNextDisabled(true)
		}
		uploadForm.current?.setValueByPath('uploadRefValue', file)
		uploadForm.current?.removeErrorField('uploadRefValue')
	})
	const getUpload = useMemoizedFn((val: any) => {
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
									<InputFile name={name} del={delFile} />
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
					type='primary'
					ghost
					onClick={() => {
						downloadFileTemplate(sceneType ? '' + sceneType : '').then(({ data }) => {
							downloadFileFromUrl(data, `【${dict?.finance_price_application_scene_type?.[sceneType ?? 0]}】价格清单-导入模板-${dayjs().format('YYYY-MM-DD')}.xlsx`)
						})
					}}
				>
					<DownloadOutlined />
					下载模板
				</Button>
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
	const InputFile = useMemoizedFn(({ del, name, fileNameHead }: { name: string; del: Function; fileNameHead?: number }) => {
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
						colon={false}
					>

					</FormRender>
					<div style={{ marginTop: 16, paddingBottom: 16, color: '#9D9D9D' }}>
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
				<Button key="submit" type="primary" disabled={nextDisabled} loading={states.loading} onClick={() => next()}>
					下一步
				</Button>
			</>
		},
		{
			title: stepsTitle[1],
			content: (
				<div className={module['exprot-result']} style={{ paddingBottom: 16, paddingLeft: 64 }}>
					<div className={module['exprot-result-title']}>校验结果</div>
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
									downloadPriceFailRecord({ failKey: file.failKey, sceneType }).then((res: any) => {
										const { data, headers } = res
										downloadFileFromStream(data, `【${dict?.finance_price_application_scene_type?.[sceneType ?? '']}】价格清单-导入失败原因说明-${dayjs().format('YYYY-MM-DD')}.xlsx`)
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
		if (!visible) {
			uploadForm.current?.resetFields()
			setStates((states: PAUMstates) => ({
				...states,
				list: [],
				file: null
			}))
			setNextDisabled(true)
		}

		return () => {
			setStates({ key: 0, data: {} })
			setFile({ failKey: '', failNum: 0, successDataKey: '', successNum: 0, totalNum: 0 })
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
			<div style={{ padding: '32px 120px' }}>
				<Steps current={states.key} labelPlacement="vertical">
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
			<div style={{ position: 'relative' }}>
				<div style={{
					position: 'relative',
					width: 'calc(100% + 32px)',
					height: '30px',
					lineHeight: '30px',
					left: '-16px',
					backgroundColor: '#ffe1e4',
					top: '16px'
				}}>
					<img style={{ width: '16px', height: '16px', marginLeft: '16px', marginRight: '8px', marginTop: '-3px' }} src={warningIcon} />
					<span style={{ color: '#FF5F67' }}>{`注意：执行导入后，【价格清单】将整个被覆盖`}</span>
				</div>
			</div>
		</Modal>
	)
}

export default UploadModal
