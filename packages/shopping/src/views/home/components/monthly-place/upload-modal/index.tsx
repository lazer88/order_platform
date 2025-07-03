import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Modal, Steps, Space, Typography, Button, Row, Col, message, Table } from '@shared/deps/antd'
import { downloadFileFromUrl } from '@/utils/common'
import Uploads from './uploads'
import module from './upload-modal.module.scss'
import { getTemplate } from '@/api/home'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { CommodityItem } from '..'
import { DownloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons'


interface TemplateInfo {
	name?: string
	url?: string
}
interface UploadConfig {
	accept: string
	postName: string
	max: number
	planMonth: string
}
interface IProps {
	visible: boolean
	hasTip?: boolean
	template: TemplateInfo
	selectedRowKey: React.Key[]
	stepsTitle: string[]
	uploadConfig: UploadConfig
	onClose: Function
	onSuccess: Function
	getWrongData?: Function
}
interface FailCommodity {
	commodityStr: string
	failReason: number
}

interface File {
	failCommodityList: FailCommodity[]
	failNum: number
	successCommodityList: CommodityItem[]
	successNum: number
}

const UploadModal: React.FC<IProps> = props => {
	const { visible, onClose, stepsTitle, selectedRowKey, hasTip = false } = props
	const uploadRef = useRef<any>()
	const [current, setCurrent] = useState(0)
	const [loading, setLoading] = useState(false)
	const [hasFile, setHasFile] = useState(false)
	const [file, setFile] = useState<File>({
		failCommodityList: [],
		failNum: 0,
		successCommodityList: [],
		successNum: 0
	})
	const setFileSuccess = (file: File) => {
		setFile(file)
	}
	const handleOk = () => {
		setCurrent(1)
		if (file.successNum > 0) {
			console.log(props)
			try {
				props.onSuccess(file?.successCommodityList)
			} finally {}
		} else {
			message.error('无可上传数据')
		}
	}
	const reset = () => {
		setCurrent(0)
	}
	const templateDom = () => {
		return (
			<a
				onClick={() =>
					getTemplate().then(res => {
						downloadFileFromUrl(res?.data, `月计划下单-商品导入模板-${dayjs().format('YYYY-MM-DD')}.xlsx`)
					})
				}
			>
				<DownloadOutlined />下载模板
			</a>
		)
	}
	useEffect(() => {
		setCurrent(0)
		setFile({ failCommodityList: [], failNum: 0, successCommodityList: [], successNum: 0 })
	}, [visible])
	const next = () => {
		setLoading(true)
		const { uploadFile }: { uploadFile: Function } = uploadRef.current
		uploadFile()
			.then((res: any) => {
				if (res.code == '00000') {
					setFile(res.data)
					setCurrent(1)
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}
   
	const columns: ColumnsType<{}> = [
		{
			title: '商品型号/商品编码',
			dataIndex: 'commodityStr'
		},
		{
			title: '失败原因',
			dataIndex: 'failReason'
		}
	]
	const steps = [
		{
			content: (
				<div>
					<div style={{ display: 'flex', justifyContent: 'space-between' }}>
						<Space>
							<>
								<span style={{ color: 'red' }}>*</span>
								月计划
							</>
							<Uploads
								uploadRef={uploadRef}
								label="模板文件"
								{...props.uploadConfig}
								getFile={(type: boolean) => setHasFile(type)}
								setFile={setFileSuccess}
							/>
						</Space>
						<div
							style={{
								textAlign: 'center',
								fontSize: 12,
								paddingRight: 21,
								border: '1px solid #503fa6',
								padding: '2px 6px',
								width: 88
							}}
						>
							{templateDom()}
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
				<Button key="submit" type="primary" loading={loading} disabled={!hasFile} onClick={() => next()}>
					导入
				</Button>
			]
		},
		{
			content: (
				<>
					<div style={{ marginLeft: 16 }}>
						成功 <Typography.Link type="success">{file.successNum}</Typography.Link> 条
					</div>
					<span style={{ marginLeft: 16 }}>
						失败 <Typography.Text type="danger">{file.failNum}</Typography.Text> 条
					</span>
					{file.failNum ? (
						<Table
							columns={columns}
							rowKey="commodityStr"
							dataSource={file.failCommodityList}
							pagination={false}
						/>
					) : null}
					{selectedRowKey?.length > 0 && (
						<div
							style={{
								display: 'flex',
								color: '#F03C3C',
								backgroundColor: '#fdebeb',
								paddingLeft: 10,
								marginTop: 16
							}}
						>
							<div style={{ marginRight: 10 }}>
								<ExclamationCircleOutlined />
							</div>
							<div className="txt">注意:列表已有已填写/导入的月计划，将覆盖列表月计划</div>
						</div>
					)}
				</>
			),
			footer: [
				<Button
					key="back"
					ghost
					type="primary"
					onClick={() => {
						setCurrent(0)
						setHasFile(false)
					}}
				>
					上一步
				</Button>,
				<Button key="confirm" type="primary" disabled={file.successNum == 0} onClick={handleOk}>
					{selectedRowKey?.length > 0 ? '覆盖' : '确定'}
				</Button>
			]
		}
	]

	return (
		<>
			<Modal
				title={stepsTitle[current]}
				width={current == 1 ? 720 : 560}
				open={visible}
				closable
				onCancel={() => {
					reset()
					onClose()
				}}
				footer={steps[current].footer}
				className={module['upload-modal']}
			>
				<Row>
					<Col span={current == 1 ? 24 : 22} offset={current == 1 ? 0 : 2}>
						{steps[current].content}
					</Col>
				</Row>
			</Modal>
		</>
	)
}

export default UploadModal
