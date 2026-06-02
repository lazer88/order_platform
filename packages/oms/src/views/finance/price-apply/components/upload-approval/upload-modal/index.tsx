import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Modal, Steps, Space, Typography, Button, Row, Col, Table, Progress, Spin } from '@shared/deps/antd'
import Uploads from './uploads'
import module from './upload-modal.module.scss'
import { useBoolean } from '@/hooks'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { checkCorrespondingBusinessDeptChange, downloadExecuteFailRecord, executeImportForBatchDisable, executeImportForBatchDisableContract, executeImportForBatchEnable, executeImportForBatchEnableContract, executeImportForBatchExtensionSetting, executeImportForBatchExtensionSettingContract, executeImportForBatchOperation, executeImportForBatchOperationContract, extensionDownloadExecuteFailRecord, getSecondClassCommodityPurchasePriceImportList, handleApproval, importApprovalResult, importApprovalStop, priceHandleApproval, priceImportApprovalResult, priceImportApprovalStop, priceProgressSummary, progressSummary } from '@/api/finance/price-apply'
import { TxtContent, templateDom, columns, modalTitle, fileTitle, operateType, } from './const'
import { IResponseData } from '@/interface/api'
import { IProps, File, ImportNum, List, ResultList, ParamsObject, importType } from './interface'
import warningIcon from '@/assets/images/icons/warning.png'
import { DownloadOutlined } from '@ant-design/icons/lib/icons'
import { downloadFileFromStream } from '@/utils/common'

const { Step } = Steps
const modalWidth = 720
const defaultStepsTitle = ['上传文件', '导入文件', '执行导入']
const defaultUploadConfig = {
	accept: '.xlsx',
	postName: 'file',
	max: 1
}

const UploadModal: React.FC<IProps> = props => {
	const {
		visible,
		onClose,
		type,
		importConfig,
		stepsTitle = defaultStepsTitle,
		hasTip = true,
		uploadConfig = defaultUploadConfig,
	} = props
	const uploadRef = useRef<any>()
	const [current, setCurrent] = useState(0)
	const [loading, setLoading] = useBoolean(false)
	const [hasFile, setHasFile] = useState(false)
	const [isActive, setIsActive] = useBoolean(false)
	const [isStop, setIsStop] = useBoolean(false)
	const [file, setFile] = useState<File>({
		failKey: '',
		failNum: 0,
		successDataKey: '',
		successNum: 0,
		totalNum: 0
	})
	const [confirmVisible, setConfirmVisible] = useBoolean(false)
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => { }
	})
	const [importNum, setImportNum] = useSetState<ImportNum>({
		importingNum: 0,
		successNum: 0,
		failNum: 0,
		isFinish: false
	})
	const [result, setResult] = useSetState<List>({
		tableList: [],
		tableData: []
	})
	const [state, setState] = useState({
		page: 1,
		size: 10
	})

	const progressSummaryPromise: Record<string, (data: object) => Promise<IResponseData<any>>> = {
		prices: priceProgressSummary,
		extension: progressSummary,
	}

	const downloadExecuteFailRecordPromise: Record<string, (data: object) => Promise<IResponseData<any>>> = {
		prices: downloadExecuteFailRecord,
		extension: extensionDownloadExecuteFailRecord,
	}

	const fetchData = async () => {
		try {
			const params = type === 'prices' ? { id: file.id } : { successDataKey: file.successDataKey }
			const response = await progressSummaryPromise[type ?? '']?.(params)
			if (response?.data) {
				setImportNum(response.data)
				response.data?.isFinish && setIsActive.off()
			}
		} catch (error) {
			console.log(error, 'error')
		}
	}
	useEffect(() => {
		let intervalId: NodeJS.Timeout | null = null
		if (isActive) {
			intervalId = setInterval(() => {
				fetchData()
			}, 1000 * 2)
		}

		return () => {
			if (intervalId) {
				onImportApprovalResult()
				clearInterval(intervalId)
			}
		}
	}, [isActive])

	const onImportApprovalResultPromise: Record<string, (data: object) => Promise<IResponseData<any>>> = {
		prices: priceImportApprovalResult,
		extension: importApprovalResult,
	}

	const onImportApprovalResult = () => {
		const params = type === 'prices' ? { id: file.id } : { successDataKey: file.successDataKey }
		onImportApprovalResultPromise[type ?? '']?.(params).then(({ data }) => {
			setIsStop.off()
			let newData = data?.sort((a: ResultList, b: ResultList) => b.importStatus - a.importStatus)
			setResult({ tableList: newData })
		})
	}
	useEffect(() => {
		const start = (state.page - 1) * state.size
		const end = start + state.size
		setResult({ tableData: result.tableList.slice(start, end) })
		result.tableList.length > 0 && setIsStop.off()
	}, [state, result.tableList])

	const [filelist, setFilelist] = useState<any>({})

	const next = () => {
		setLoading.on()
		const { uploadFile }: { uploadFile: Function } = uploadRef.current
		uploadFile(type, importConfig?.priceId)
			.then((res: any) => {
				setFile(res.data)
				setCurrent(1)
			})
			.finally(() => {
				setLoading.off()
			})
	}

	const handleApprovalPromise: Record<string, (data: any) => Promise<IResponseData<any>>> = {
		prices: priceHandleApproval,
		extension: handleApproval,
		approval: getSecondClassCommodityPurchasePriceImportList,
		pricesDisableOrder: executeImportForBatchDisable,
		contractDisableOrder: executeImportForBatchDisableContract,
		pricesEnableOrder: executeImportForBatchEnable,
		contractEnableOrder: executeImportForBatchEnableContract,
		pricesExtensionSetting: executeImportForBatchExtensionSetting,
		contractExtensionSetting: executeImportForBatchExtensionSettingContract,
		pricesDisableCommodity: executeImportForBatchOperation,
		contractDisableCommodity: executeImportForBatchOperationContract,
		pricesEnableCommodity: executeImportForBatchOperation,
		contractEnableCommodity: executeImportForBatchOperationContract,
	}


	const getHandleApproval = (type?: string) => {
		setConfirmVisible.off()
		const params = {
			id: file.id,
			successDataKey: file.successDataKey,
			operateType: operateType?.[type ?? '']
		}
		if (['pricesDisableOrder', 'contractDisableOrder', 'pricesEnableOrder', 'contractEnableOrder', 'pricesExtensionSetting', 'contractExtensionSetting', 'pricesDisableCommodity', 'contractDisableCommodity', 'pricesEnableCommodity', 'contractEnableCommodity'].includes(type ?? '')) {
			setLoading.on()
			setCurrent(2)
		}
		handleApprovalPromise[type ?? '']?.(params).then(({ data }) => {
			if (['prices', 'extension'].includes(type ?? '')) {
				setImportNum(data)
				setIsActive.on()
				setCurrent(2)
			} else if (type === 'approval') {
				setImportNum((res) => ({
					...res,
					successNum: data?.length,
				}))
				setFile((res) => ({
					...res,
					successNum: data?.length
				}))
				importConfig?.change && importConfig?.change(data)
				setCurrent(2)
			} else if (['pricesDisableOrder', 'contractDisableOrder', 'pricesEnableOrder', 'contractEnableOrder', 'pricesExtensionSetting', 'contractExtensionSetting', 'pricesDisableCommodity', 'contractDisableCommodity', 'pricesEnableCommodity', 'contractEnableCommodity'].includes(type ?? '')) {
				const { successNum = 0, failNum = 0 } = data
				setImportNum((res) => ({
					...res,
					successNum,
					failNum,
				}))
				setResult({ tableData: data.failPriceCodes })
				setLoading.off()
			}
		}).finally(() => setLoading.off())
	}

	const onHandleApproval = () => {
		if (type === 'prices') {
			checkCorrespondingBusinessDeptChange(file.id ?? 0).then(({ data }) => {
				if (data?.changeInfoVOList?.length) {
					setModalData({
						width: 600,
						title: '审批确认',
						onCancel: () => setConfirmVisible.off(),
						description: '审批价格申请',
						content: <>以下价格申请单关联项目的行业分类（包括对口业务科室）已发生变更</>,
						warningMsg: <>请确认，是否继续？</>,
						footer: [
							{
								key: 'back',
								onClick: () => setConfirmVisible.off(),
								ghost: true,
								type: 'primary',
								btnText: '取消'
							},
							{
								key: 'submit',
								type: 'primary',
								onClick: () => getHandleApproval(type),
								btnText: '继续导入'
							}
						],
						errList: <>
							<Table
								pagination={false}
								key={'id'}
								columns={[
									{
										title: '序号',
										dataIndex: 'index',
										render: (text, record, index) => index + 1
									},
									{
										title: '价格单号',
										dataIndex: 'code',
									},
									{
										title: '价格编号',
										dataIndex: 'priceCode',
									}
								]}
								dataSource={data?.changeInfoVOList ?? []}
							>
							</Table>
						</>
					})
					setConfirmVisible.on()
				} else {
					getHandleApproval(type)
				}
			})
		} else {
			getHandleApproval(type)
		}

	}
	const handleCancel = () => {
		if (importNum?.importingNum > 0 && isActive) {
			setModalData({
				title: '终止确认',
				onCancel: () => setConfirmVisible.off(),
				description: '终止导入审批信息',
				content: <>终止后，导入中的单据将不再执行导入，</>,
				warningMsg: <>请确认，是否继续？</>,
				footer: [
					{
						key: 'back',
						onClick: () => setConfirmVisible.off(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						danger: true,
						onClick: () => handleConfirmClose(),
						btnText: '终止确认'
					}
				]
			})
			setConfirmVisible.on()
		} else {
			handleClose()
		}
	}
	const handleClose = () => {
		reset()
		onClose()
	}

	const importApprovalStopPromise: Record<string, (data: any) => Promise<IResponseData<any>>> = {
		prices: priceImportApprovalStop,
		extension: importApprovalStop,
		approval: importApprovalStop,
	}

	const handleConfirmClose = useMemoizedFn(() => {
		if (isActive) {
			const params = type === 'prices' ? file.id : file.successDataKey
			importApprovalStopPromise[type ?? '']?.(params).then(({ data }) => {
				if (data) {
					setConfirmVisible.off()
					setIsStop.on()
				}
			})
		} else {
			setConfirmVisible.off()
		}
	})

	const reset = () => {
		setCurrent(0)
	}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setState((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setState((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	const steps = [
		{
			title: stepsTitle[0],
			content: (
				<div>
					<div style={{ display: 'flex' }}>
						<Space>
							<>
								<span style={{ color: 'red' }}>*</span>
								{fileTitle?.[type] ?? '审批信息'}
							</>
							<Uploads
								uploadRef={uploadRef}
								{...uploadConfig}
								getFile={(type: boolean) => setHasFile(type)}
								setFile={setFilelist}
								filelist={filelist}
							/>
						</Space>
						<div
							style={{
								marginLeft: 130,
								textAlign: 'center',
								fontSize: 12,
								paddingRight: 21,
								border: '1px solid #503fa6',
								padding: '3px 6px',
								borderRadius: 2,
								width: 88
							}}
						>
							{templateDom(type)}
						</div>
					</div>
					{hasTip && (
						<div style={{ marginTop: 8, color: '#9D9D9D' }}>
							说明:
							<div>1.请按照模板上传对应文件</div>
							<div>{`2.每个文件不能超过${['approval', 'pricesDisableOrder', 'contractDisableOrder', 'pricesEnableOrder', 'contractEnableOrder', 'pricesExtensionSetting', 'contractExtensionSetting'].includes(type ?? '') ? 1000 : 2000}条记录`}</div>
						</div>
					)}
				</div>
			),
			footer: [
				<Button style={{ marginRight: '8px' }} key="back" ghost type="primary" onClick={() => onClose()}>
					取消
				</Button>,
				<Button key="submit" type="primary" disabled={!hasFile} loading={loading} onClick={() => next()}>
					下一步
				</Button>
			]
		},
		{
			title: stepsTitle[1],
			content: TxtContent(file, type),
			footer: [
				<Button
					key="back"
					ghost
					type="primary"
					style={{ marginRight: '8px' }}
					onClick={() => {
						setCurrent(0)
					}}
				>
					上一步
				</Button>,
				<Button key="confirm" type="primary" disabled={file.successNum == 0} onClick={onHandleApproval}>
					导入文件
				</Button>
			]
		},
		{
			title: stepsTitle[2],
			content:
				!['pricesDisableOrder', 'contractDisableOrder', 'pricesEnableOrder', 'contractEnableOrder', 'pricesExtensionSetting', 'contractExtensionSetting', 'pricesDisableCommodity', 'contractDisableCommodity', 'pricesEnableCommodity', 'contractEnableCommodity'].includes(type ?? '') ?
					<>
						<div className={module.statusSpan}>
							<span>
								导入中
								<Typography.Link>{importNum.importingNum}</Typography.Link>
								条
							</span>
							<span>
								成功
								<Typography.Text type="success">
									{importNum.successNum}
								</Typography.Text>
								条
							</span>
							<span>
								失败
								<Typography.Text type="danger">
									{importNum.failNum}
								</Typography.Text>
								条
							</span>
							<span style={{ position: 'absolute', right: 10 }}>
								<span style={{ display: 'inline-block', }}>
									{importNum.successNum + importNum.failNum}/{file.successNum}
								</span>
								{!isActive && (
									<>
										{importNum.successNum + importNum.failNum < file.successNum ? (
											<Typography.Text type="danger">已终止</Typography.Text>
										) : (
											<Typography.Text type="success">已完成</Typography.Text>
										)}
									</>
								)}
							</span>
							{
								importNum?.failNum > 0 && ['prices', 'extension'].includes(type) &&
								<Button style={{ marginLeft: '16px', position: 'absolute', top: '-8px' }} type="primary" ghost onClick={() => {
									downloadExecuteFailRecordPromise?.[type ?? ''](type === 'prices' ? { id: file.id } : { successDataKey: file.successDataKey }).then((res) => {
										const { data, headers } = res
										const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll('attachment; filename=', '')
										downloadFileFromStream(data, name)
									})
								}}>
									<DownloadOutlined /> 下载失败原因说明
								</Button>
							}
						</div>
						<Progress
							style={{ marginBottom: 8 }}
							status={
								// !isActive && importNum.successNum + importNum.failNum < file.successNum
								// ? 'exception': 
								'active'
							}
							showInfo={false}
							percent={((importNum.successNum + importNum.failNum) * 100) / file.successNum}
						/>
						<Spin spinning={isStop} size="large" tip={'终止导入中、请稍候...'}>
							{result.tableData.length > 0 ? (
								<Table
									dataSource={result.tableData}
									columns={columns(type)}
									rowKey={record => JSON.stringify(record)}
									scroll={{ y: 400 }}
									virtual
									style={{ margin: 0 }}
									pagination={{
										showQuickJumper: true,
										showSizeChanger: true,
										pageSize: state.size,
										current: state.page,
										total: result.tableList.length,
										showTotal: () => `共 ${result.tableList.length} 条记录`,
										pageSizeOptions: [10, 20, 30, 50, 100, 500],
										onShowSizeChange: sizeChangeHandle,
										onChange: pageChangeHandler
									}}
								/>
							) : (
								<div style={{ width: '100%', height: 120 }}></div>
							)}
						</Spin>
						<div
							style={{
								display: 'flex',
								color: '#F03C3C',
								backgroundColor: '#fdebeb',
								paddingLeft: 10,
								marginTop: 16
							}}
						></div>
					</>
					: <>
						{
							loading ?
								<Spin spinning={loading} size="large" tip={'导入中、请稍候...'}>
									<div style={{ height: 200 }}></div>
								</Spin> :
								<div className={module.finalResult}>
									<div className={module.finalResult_title}>
										导入结果 :
									</div>
									<div className={module.finalResult_status}>
										<span>
											成功
											<Typography.Text type="success">
												{importNum.successNum}
											</Typography.Text>
											条
										</span>
										<span>
											失败
											<Typography.Text type="danger">
												{importNum.failNum}
											</Typography.Text>
											条
										</span>
									</div>
									{result.tableData.length > 0 ? (
										<Table
											dataSource={result.tableData}
											columns={columns(type)}
											rowKey={record => JSON.stringify(record)}
											scroll={{ y: 400 }}
											virtual
											style={{ margin: 0 }}
										/>
									) : (
										<div style={{ width: '100%', height: 120 }}></div>
									)}
								</div>
						}
					</>
			,
			footer: [
				...(importNum?.importingNum > 0 && isActive
					? [
						<Button
							danger
							onClick={() => {
								setHasFile(false)
								handleCancel()
							}}
						>
							终止导入
						</Button>
					]
					: []),
				...(importNum?.importingNum == 0 || !isActive
					? [
						<Button ghost type="primary" onClick={handleClose}>
							关闭
						</Button>
					]
					: [])
			]
		}
	]

	return (
		<>
			<Modal
				title={modalTitle?.[type] ?? '导入'}
				width={modalWidth}
				open={visible}
				closable
				maskClosable={false}
				onCancel={handleClose}
				centered
				footer={steps[current].footer}
				className={module['upload-modal']}
			>
				<div className={module['steps-wrap']}>
					<Steps current={current} labelPlacement="vertical">
						{steps.map(item => (
							<Step key={item.title} title={item.title} />
						))}
					</Steps>
				</div>
				<Row>
					<Col span={current == 2 ? 24 : 22} offset={current == 2 ? 0 : 2}>
						{steps[current].content}
					</Col>
				</Row>
				{
					['pricesEnableOrder', 'contractEnableOrder',].includes(type ?? '') && [0, 1].includes(current) &&
					<div style={{ width: modalWidth }} className={module.rowWarning}>
						<img
							src={warningIcon}
							style={{ marginRight: '5px', marginBottom: '2px' }}
							height={14}
							width={14}
						/>
						<span>
							{
								'注意：启用后，若仍在有效期结束时间内，则继续生效，否则，将直接失效。'
							}
						</span>
					</div>
				}
			</Modal >
			{confirmVisible && <ConfirmModal visible={confirmVisible} {...modalData} />
			}
		</>
	)
}
export default UploadModal
