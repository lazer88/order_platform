import React, { useRef, useState } from '@shared/deps/react'
import { Modal, Steps, Space, Typography, Button, Row, Col, Table, Spin } from '@shared/deps/antd'
import { DownloadOutlined, LoadingOutlined } from '@ant-design/icons'
import Uploads from './uploads'
import module from './upload-modal.module.scss'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { IProps, File, ImportNum, TemplateInfo, FailList } from './interface'
import { TxtContent } from './const'
import { downloadFileFromUrl } from '@/utils'
import dayjs from '@shared/deps/dayjs'

const UploadModal: React.FC<IProps> = props => {
	const {
		visible,
		onClose,
		title,
		textData = { labelText: title, stepsTitle: ['上传文件', '导入文件', '执行导入'] },
		hasTip = false,
		columns
	} = props
	const { labelText, stepsTitle } = textData
	const uploadRef = useRef<any>()
	const [current, setCurrent] = useState(0)
	const [loading, setLoading] = useBoolean(false)
	const [hasFile, setHasFile] = useState(false)
	const [fileSave, setFileSave] = useState<any>()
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
	const [failTableData, setFailTableData] = useSetState<FailList[]>([])
	const [approvalLoading, setApprovalLoading] = useBoolean(!false)

	const setFileSuccess = (file: File) => {
		setFile(file)
	}
	const next = () => {
		setLoading.on()
		const { uploadFile, getFileList }: { uploadFile: Function; getFileList: Function } = uploadRef.current
		uploadFile()
			.then((res: any) => {
				setFile(res.data)
				setCurrent(1)
			})
			.finally(() => {
				setLoading.off()
			})
		setFileSave(getFileList())
	}
	const handleDownload = (api: Function) => {
		api().then(({ data }: { data: string }) => {
			downloadFileFromUrl(data, `${props.template.name}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
		})
	}
	const templateDom = (template: TemplateInfo) => {
		return (
			<a
				onClick={() => {
					template?.url
						? downloadFileFromUrl(template.url, `${template.name}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
						: template.api && handleDownload(template.api)
				}}
			>
				<DownloadOutlined />
				下载模板
			</a>
		)
	}
	const onHandleApproval = () => {
		setCurrent(2)
		setApprovalLoading.on()
		props
			.handleFile?.({ successDataKey: file?.successDataKey })
			.then(({ data }) => {
				if (props.getSuccessData) {
					props.getSuccessData(data)
				} else {
					setImportNum(data)
					setFailTableData(data.failList)
				}
			})
			.finally(() => {
				setApprovalLoading.off()
			})
	}

	const handleClose = () => {
		setCurrent(0)
		onClose()
		props?.handleClose && props?.handleClose()
	}
	const steps = [
		{
			title: stepsTitle[0],
			content: (
				<div>
					<div style={{ display: 'flex', justifyContent: 'space-between', width: '84%' }}>
						<Space>
							<>
								<span style={{ color: 'red' }}>*</span>
								{labelText}
							</>
							<Uploads
								uploadRef={uploadRef}
								{...props.uploadConfig}
								filelist={fileSave}
								getFile={(type: boolean) => setHasFile(type)}
								setFile={setFileSuccess}
							/>
						</Space>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								fontSize: 12,
								paddingRight: 21,
								border: '1px solid #503fa6',
								padding: '2px 6px',
								width: 88
							}}
						>
							{templateDom(props.template)}
						</div>
					</div>
					{hasTip && (
						<div style={{ marginTop: 8, color: '#9D9D9D' }}>
							说明:
							<div>1.请按照模板上传对应文件</div>
							<div>2.每个文件不能超过1000条记录</div>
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
			content: TxtContent(props.downloadFailedFile, file),
			footer: [
				<Button
					key="back"
					ghost
					type="primary"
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
			content: (
				<>
					{approvalLoading ? (
						<div
							style={{
								display: 'flex',
								flexDirection: 'column',
								justifyContent: 'center',
								alignItems: 'center'
							}}
						>
							<div style={{ height: 60 }}>
								<Spin indicator={<LoadingOutlined style={{ fontSize: 40 }} spin />} />
							</div>
							<div>导入中，请稍候...</div>
						</div>
					) : (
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
					)}

					{failTableData?.length > 0 && (
						<Table
							dataSource={failTableData}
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
			footer: [
				<Button ghost type="primary" onClick={handleClose}>
					关闭
				</Button>
			]
		}
	]

	return (
		<>
			<Modal
				title={'导入' + title}
				width={720}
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
			</Modal>
		</>
	)
}
export default UploadModal
