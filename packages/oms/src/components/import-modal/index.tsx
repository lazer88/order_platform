import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Modal, Steps, Space, Typography, Button, Row, Col, Table, message, Progress } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import Uploads from './uploads'
import module from './upload-modal.module.scss'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { IProps, File, ImportNum, TemplateInfo, FailList } from './interface'
import {DbCheckContent, TxtContent} from './const'
import { downloadFileFromStream, downloadFileFromUrl } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import useConfirmModal from '@/hooks/use-confirm-modal'
import warningIcon from '@/assets/images/icons/warning.png'

const UploadModal: React.FC<IProps> = props => {
	const {
		visible,
		onClose,
		title,
		textData = { labelText: title, stepsTitle: ['上传文件', '导入文件', '执行导入'] },
		hasTip = false,
		hasDangerTxt = false,
		columns,
		maxSize = 2000
	} = props
	const { labelText, stepsTitle } = textData
	const uploadRef = useRef<any>()
	const [current, setCurrent] = useState(0)
	const [loading, setLoading] = useBoolean(false)
    const [hasFile, setHasFile] = useState(false)
    const [fileSave, setFileSave] = useState<any>()
    const [modal, ModalDOM] = useConfirmModal()
    const [dbCheckData, setDbCheckData] = useState<any[]>([])
    const [isImporting, setIsImporting] = useState(false) // 是否正在导入
    const [isStopping, setIsStopping] = useState(false) // 是否正在终止
	const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null) // 轮询定时器
	const [progress, setProgress] = useState(0) // 导入进度百分比

	// 清理轮询定时器
	useEffect(() => {
		return () => {
			if (pollingInterval) {
				clearInterval(pollingInterval)
			}
		}
	}, [pollingInterval])

	// 开始轮询导入进度
	const startPollingProgress = () => {
		// 先清理之前的定时器
		if (pollingInterval) {
			clearInterval(pollingInterval)
		}

		const interval = setInterval(async () => {
			try {
				// 调用进度查询接口
                const response = await props.progressConfig?.getImportProgress?.({ successDataKey: file?.successDataKey  })
				const progressData = response?.data || {}
				
				// 更新进度状态
				setImportNum(progressData)
				
				// 计算进度百分比
				const total = progressData.successNum + progressData.failNum + progressData.importingNum
				const completed = progressData.successNum + progressData.failNum
				const currentProgress = total > 0 ? Math.round((completed / total) * 100) : 0
				setProgress(currentProgress)

				// 如果导入完成
				if (progressData.isFinish) {
					clearInterval(interval)
					setPollingInterval(null)
                    setIsImporting(false)
                    setIsStopping(false)
                    try {
                        const finalResult:any = await props?.getFinalResult?.({ successDataKey: file?.successDataKey })
                        setFailTableData(finalResult?.data || [])
                    } catch (error) {
						console.error('获取最终结果失败:', error)
					}
					setCurrent(2) // 跳转到结果页面
                    message.success('导入完成')
                    
				}
			} catch (error) {
				console.error('查询导入进度失败:', error)
				// 可以选择重试或显示错误信息
			}
		}, 1000) // 每1秒轮询一次

		setPollingInterval(interval)
	}

	// 终止导入
	const stopImport = async () => {
		if (!file.successDataKey) return
		
        try {
            setIsStopping(true)
			setLoading.on()
			await props.progressConfig?.stopImport?.({successDataKey: file.successDataKey})
			
			// // 清理轮询
			// if (pollingInterval) {
			// 	clearInterval(pollingInterval)
			// 	setPollingInterval(null)
			// }
			
			// setIsImporting(false)
			// setCurrent(0) // 返回第一步
            message.info('导入已终止')
            modal.close()
		} catch (error) {
			console.error('终止导入失败:', error)
            message.error('终止导入失败')
            setIsStopping(false)
		} finally {
			setLoading.off()
		}
	}

	// 重置导入状态
	const resetImportState = () => {
		if (pollingInterval) {
			clearInterval(pollingInterval)
			setPollingInterval(null)
		}
        setIsImporting(false)
        setIsStopping(false)
		setProgress(0)
		setImportNum({
			importingNum: 0,
			successNum: 0,
			failNum: 0,
			isFinish: false
		})
		setFailTableData([])
	}
	const [file, setFile] = useState<File>({
		failKey: '',
		failNum: 0,
		successDataKey: '',
		successNum: 0,
		totalNum: 0
	})
	const [importNum, setImportNum] = useSetState<ImportNum>({
		importingNum: 0,
		successNum: 0,
		failNum: 0,
		isFinish: false
	})
	const [failTableData, setFailTableData] = useState<FailList[]>([])

	const [result, setResult] = useState({
		executeFailKey: '',
		failNum: 0
	})

	const setFileSuccess = (file: File) => {
		setFile(file)
	}
	const next = () => {
		setLoading.on()
        const { uploadFile, getFileList }: { uploadFile: Function;getFileList: Function } = uploadRef.current
		uploadFile()
			.then((res: any) => {
				setFile(res.data)
                setCurrent(1)
                res.data?.successDataKey && props.dbCheckConfig?.url?.({ successDataKey: res.data?.successDataKey }).then(res => {
                    setDbCheckData(res.data)
                })
			})
			.finally(() => {
				setLoading.off()
            })
        setFileSave(getFileList())
    }
    const sortedData = (data: any) => {
        const statusOrder: any = props.resultOrder

        return data.length > 0? [...data].sort((a, b) => {
            // 按状态优先级排序
            return statusOrder[a.importStatus] - statusOrder[b.importStatus];
        }): [];
    }
    const handleDownload = (api: Function) => {
        api().then(({data}:{data: string}) => {
            downloadFileFromUrl(data, `${props.template.name}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
        })
    }
    const templateDom = (template: TemplateInfo) => {
        return (
            <a
                onClick={() => {
                    template?.url
                        ? downloadFileFromUrl(template.url, `${template.name}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
                        :template.api && handleDownload(template.api)
                }}
            >
                <DownloadOutlined />
                下载模板
            </a>
        )
    }
    const onHandleApproval = () => {
        props.handleFile?.({ successDataKey: file?.successDataKey }).then(({ data }) => {
                console.log(data)
                if (props.getSuccessData) {
                    props.getSuccessData(data)
                } else {
                    setImportNum(data)

					setFailTableData(data?.failList || data?.failPriceCodes)
					setResult({ executeFailKey: data?.executeFailKey, failNum: data?.failNum })

                    setCurrent(2)
                    props.progressConfig?.getImportProgress && setIsImporting(true)
                  	props.progressConfig?.getImportProgress &&  startPollingProgress()
                }
			})
		
	}
    const showStopConfirm = () => {
        modal.open({
            title: '终止确认',
            description: '终止导入审批信息',
            content: <div>终止后，导入的单据将不再执行导入，</div>,
            warningMsg: '请确认，是否继续？',
            onConfirm: () => stopImport(),
            onCancel: () => modal.close(),
        })
    }
    const handleClose = () => {
        if (isImporting && current == 2) {
            showStopConfirm()
        } else {
            resetImportState()
            setCurrent(0)
            onClose()
        }
    }
    useEffect(() => {
		return () => {
			modal.close()
		}
	}, [])

	const handleDownloadFailFile = (params: object) => {
		if (!props?.downloadResultFailedFile) return
		props
			.downloadResultFailedFile(params)
			.then(res => {
				const { data, headers } = res
				const nameFromHeader = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
					'attachment; filename=',
					''
				)
				const fileName = props?.downloadResultFailedFileName
					? `${props.downloadResultFailedFileName}-${dayjs().format('YYYY-MM-DD')}.xlsx`
					: nameFromHeader

				downloadFileFromStream(data, fileName)
			})
			.catch(error => {
				console.error('下载失败:', error)
			})
	}

	const steps = [
		{
			title: stepsTitle[0],
			content: (
				<div>
					<div style={{ display: 'flex', justifyContent: 'center', width: '80%' }}>
						<Space size={'small'}>
							<div>
								<span style={{ color: 'red' }}>*</span>
								{labelText}
							</div>
							<div style={{ display: 'flex' }}>
								<Uploads
									uploadRef={uploadRef}
									{...props.uploadConfig}
									filelist={fileSave}
									getFile={(type: boolean) => setHasFile(type)}
									setFile={setFileSuccess}
								/>
								<div
									style={{
										display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
										fontSize: 12,
										paddingRight: 21,
										border: '1px solid #503fa6',
										padding: '2px 6px',
										width: 88,
										marginLeft: 18
									}}
								>
									{templateDom(props.template)}
								</div>
							</div>
						</Space>
					</div>
					{hasTip && (
						<div style={{ marginTop: 8, color: '#9D9D9D' }}>
							说明:
							<div>1.请按照模板上传对应文件</div>
							<div>2.每个文件不能超过{maxSize}条记录</div>
						</div>
					)}
				</div>
			),
			footer: [
				<Button key="back" ghost type="primary" onClick={() => onClose()}>
					取消
				</Button>,

				<Button key="submit" type="primary" disabled={!hasFile} loading={loading} onClick={() => next()}>
					下一步
				</Button>
			]
		},
		{
			title: stepsTitle[1],
			content: (
				<>
					{TxtContent(props.downloadFailedFile, file, props?.downloadFailedFileName)}
					{props.dbCheckConfig?.columns &&
						dbCheckData.length > 0 &&
						DbCheckContent(dbCheckData, props.dbCheckConfig.columns)}
				</>
			),
			footer: [
				<Button
					key="back"
					ghost
					type="primary"
					onClick={() => {
						setCurrent(0)
						setDbCheckData([])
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
			content: (
				<>
					{props.progressConfig ? (
						<div>
							<div style={{ display: 'flex', justifyContent: 'space-between' }}>
								<div style={{ marginBottom: 16 }}>
									<Space style={{ fontSize: 14, color: '#666' }}>
										<div>
											导入中
											<Typography.Text> {importNum.importingNum}</Typography.Text> 条
										</div>
										<div>
											成功
											<Typography.Text type="success"> {importNum.successNum}</Typography.Text> 条
										</div>
										<div>
											失败<Typography.Text type="danger"> {importNum.failNum}</Typography.Text> 条
										</div>
									</Space>
								</div>
								{failTableData?.length > 0 && (
									<Typography.Text type={importNum.importingNum > 0 ? 'danger' : 'success'}>
										{importNum.importingNum > 0 ? '已终止' : '已完成'}
									</Typography.Text>
								)}
							</div>
							<Progress
								percent={progress}
								status="active"
								format={() =>
									`${importNum.successNum + importNum.failNum}/${
										importNum.successNum + importNum.failNum + importNum.importingNum
									}`
								}
							/>
							{/* 预报单 延期申请 导入审批 执行导入失败 */}
							{props?.downloadResultFailedFile &&
								failTableData?.some(item => item?.importStatus === 3) && (
									<div style={{ marginTop: 8, marginBottom: 8 }}>
										<Button
											type="primary"
											ghost
											onClick={() => {
												handleDownloadFailFile({ successDataKey: file?.successDataKey })
											}}
										>
											<DownloadOutlined /> 下载失败原因说明
										</Button>
									</div>
								)}
						</div>
					) : (
						<>
							<div>
								成功
								<Typography.Text style={{ fontWeight: 700 }} type="success">
									{importNum.successNum}
								</Typography.Text>
								条 失败
								<Typography.Text style={{ fontWeight: 700 }} type="danger">
									{importNum.failNum}
								</Typography.Text>
								条
							</div>
							{props?.downloadResultFailedFile && result.failNum > 0 && (
								<div style={{ marginTop: 8, marginBottom: 8 }}>
									<Button
										type="primary"
										ghost
										onClick={() => {
											handleDownloadFailFile({ failKey: result.executeFailKey })
										}}
									>
										<DownloadOutlined /> 下载失败原因说明
									</Button>
								</div>
							)}
						</>
					)}

					{failTableData?.length > 0 && (
						<Table
							dataSource={props.resultOrder ? sortedData(failTableData) : failTableData}
							columns={columns}
							rowKey={record => JSON.stringify(record)}
							scroll={{ y: 400 }}
							style={{ margin: 0 }}
							pagination={{
								showQuickJumper: true,
								showSizeChanger: true,
								total: failTableData.length,
								showTotal: () => `共 ${failTableData.length} 条记录`,
								pageSizeOptions: [10, 20, 30, 50, 100, 500]
							}}
						/>
					)}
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
			),
			footer: isImporting
				? [
						// 导入中显示终止按钮
						<Button key="stop" danger type="default" loading={isStopping} onClick={() => showStopConfirm()}>
							终止导入
						</Button>
				  ]
				: [
						<Button ghost type="primary" onClick={handleClose}>
							关闭
						</Button>
				  ]
		}
	]

	return (
		<>
			<Modal
				title={title?.includes('导入') ? title : `导入${title}`}
				width={props.width || 720}
				open={visible}
				closable
				maskClosable={false}
				onCancel={handleClose}
				footer={steps[current].footer}
				className={module['upload-modal']}
			>
				<div style={{ padding: '16px 60px' }}>
					<Steps current={current} labelPlacement="vertical" items={steps} />
				</div>
				<Row>
					<Col span={current == 2 ? 24 : 22} offset={current == 2 ? 0 : 2}>
						{steps[current].content}
					</Col>
				</Row>
				{hasDangerTxt && props?.dangerTxt && [0, 1].includes(current) && (
					<div style={{ width: props.width || 720 }} className={module.rowWarning}>
						<img
							src={warningIcon}
							style={{ marginRight: '5px', marginBottom: '2px' }}
							height={14}
							width={14}
						/>
						<span>{props.dangerTxt}</span>
					</div>
				)}
			</Modal>
			{ModalDOM}
		</>
	)
}
export default UploadModal
