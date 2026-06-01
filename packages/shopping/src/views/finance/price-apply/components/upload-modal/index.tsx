import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath, storageKey } from '@/const'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Modal, Steps, Button, Row, Col, message, Popover } from '@shared/deps/antd'
import { downloadFileFromUrl, downloadFileFromStream } from '@/utils/common'
import module from './upload-modal.module.scss'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { UploadOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons'

import store, { StoreState } from '@/store'
import { downloadFailRecord, downloadFile, getCurrentOrgProductLine, getLineValue, getReceiverCompanyName, getSuccessData, getSuperiorChannelOutletsRootOrgInfo, importFile, listEffectiveStandardPrice } from '@/api/finance/price-apply'
import dayjs from '@shared/deps/dayjs'
import { useSelector } from 'react-redux'
import { PAUMfailState, PAUMIProps, PAUMstates } from '../interface'

const { Step } = Steps

const UploadModal: React.FC<PAUMIProps> = props => {
	const navigate = useNavigate()
	const uploadForm = useRef<FormInstance>(null)
	const inputRef: any = useRef()
	const { dict, title, visible, onClose } = props
	const { accept, maxFileSize, filelist } = props.uploadConfig ?? {}
	const { user } = useSelector((store: StoreState) => store.counter)
	const [productTypeList, setProductTypeList] = useState<number[]>([])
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
	const { stepsTitle, hasTip = false } = props

	const [downFileState, setDownFileState, resetDownFileState] = useResetState({
		disabled: true,
		sceneType: ''
	})

	const [nextDisabled, setNextDisabled] = useState(true)

	const handleOk = useMemoizedFn(async () => {
		if (file.successNum > 0) {
			let priceListData: any = {}
			try {
				setStates({ loading: true })
				await getSuccessData({ successDataKey: file.successDataKey, sceneType: downFileState.sceneType }).then(async (res) => {
					priceListData = res.data
					await listEffectiveStandardPrice({ // 基准价
						channelOutletsId: supplier,
						commodityIdAndProductionCodeIdQueries: res.data?.priceList?.map((i: { commodityId: number, productionCodeId: number }) => {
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
						priceListData.priceList = res.data?.priceList?.map((i: any) => {
							return {
								...i,
								standardPrice: obj[i.productionCodeId ? i.productionCodeId : i.commodityId] ?? undefined,
								orderLineId: i.orderInfoLineId ?? null,
							}
						})
					})
				}).finally(() => {
					navigate('/finance/price-apply/add', { state: { type: 'import', name: receiverCompanyName.name, receiverOutletsId: receiverCompanyName.id } })
					localStorage.setItem(storageKey('price_apply_import_cachesData'), JSON.stringify(priceListData))
				})
			} finally {
				setStates({ loading: false })
			}
		} else {
			message.error('无可导入数据')
		}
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
			importFile(formData)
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
	})

	const [receiverCompanyName, setReceiverCompanyName] = useState({ name: '', id: 0 })
	const getReceiverCompanyNames = useMemoizedFn(() => {
		getReceiverCompanyName().then(({ data }) => {
			!data.id ? message.error('不存在受理方，无法导入！') : null
			setReceiverCompanyName({ name: data?.name ?? '--', id: data?.id ?? 0 })
		})
	})
	const schema: Schema = {
		type: 'object',
		column: 1,
		labelWidth: 100,
		displayType: 'row',
		colon: true,
		properties: {
			applicantName: {
				title: '申请方',
				type: 'string',
				widget: 'html',
				defaultValue: user.outletsName
			},
			receiverCompanyName: {
				title: '受理方',
				type: 'string',
				widget: 'html',
				defaultValue: receiverCompanyName.name
			},
			sceneType: {
				type: 'string',
				title: '场景类型',
				widget: 'select',
				placeholder: '请选择场景类型',
				rules: [
					{
						required: true,
						message: '请选择场景类型'
					}
				],
				props: {
					options: dict.map?.finance_price_application_scene_type?.filter((i: { label: string }) => i.label !== '合同生成价') ?? []
				}
			},
			productLineValue: {
				title: '产品线',
				type: 'string',
				widget: 'select',
				placeholder: '请选择产品线',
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
				title: '价格申请单',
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
								downloadFile(downFileState.sceneType).then(({ data }) => {
									downloadFileFromUrl(data, `【${dict?.finance_price_application_scene_type?.[downFileState.sceneType]}】价格申请单-导入模板-${dayjs().format('YYYY-MM-DD')}.xlsx`)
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
						colon={false}
						watch={{
							'sceneType': async (val) => {
								const sceneTypestatus = { old: downFileState.sceneType === '5', new: val === '5' }
								// console.log(typeof val, val, downFileState.sceneType, sceneTypestatus.old !== sceneTypestatus.new);
								setDownFileState({ disabled: false, sceneType: val })

								if ((downFileState.sceneType && sceneTypestatus.old !== sceneTypestatus.new) || !downFileState.sceneType) {
									// 产品线
									setNextDisabled(true)
									const getLineValueToDict = (data: any, type: string) => {
										const list = dict.map?.commodity_product_line_value.filter((i: { value: string }) =>
											type === 'default' ? data.includes(Number(i.value)) : data.productLineValueList.includes(Number(i.value))
										)
										setProductTypeList(list)
										uploadForm?.current?.setValues({ productLineValue: undefined })
										uploadForm?.current?.validateFields(['productLineValue'])
									}
									if (val === '5') {
										await getCurrentOrgProductLine({}).then(res => {
											getLineValueToDict(res.data, 'classII')
										})
									} else {
										await getLineValue().then(res => {
											getLineValueToDict(res.data, 'default')
										})
									}
								} else {
									if (val && states.file?.length > 0 && uploadForm.current?.getValueByPath('productLineValue')) {
										setNextDisabled(false)
									} else {
										setNextDisabled(true)
									}
								}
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
					<div className={module['exprot-result-title']}>价格清单</div>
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
									downloadFailRecord({ failKey: file.failKey, sceneType: downFileState.sceneType }).then((res: any) => {
										const { data, headers } = res
										downloadFileFromStream(data, `【${dict?.finance_price_application_scene_type?.[downFileState.sceneType]}】价格申请单-导入失败原因说明-${dayjs().format('YYYY-MM-DD')}.xlsx`)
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

		if (visible) {
			getReceiverCompanyNames()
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

export default UploadModal
