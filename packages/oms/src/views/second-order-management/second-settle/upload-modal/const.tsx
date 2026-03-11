import { Button, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import { downloadFileFromStream, downloadFileFromUrl } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { IResponseData } from '@/interface/api'

export interface IProps {
	visible: boolean
	hasTip?: boolean
	title: string
	textData: TextData
	template: TemplateInfo
	handleFile: (data: object) => Promise<IResponseData<any>>
	downloadFailedFile: (data: object) => Promise<IResponseData<any>>
	uploadConfig: UploadConfig
	onClose: Function
}
export interface TextData {
	labelText: string
	stepsTitle: string[]
}
interface TemplateInfo {
	name?: string
	url: string
}
export interface UploadConfig {
	accept: string
	postName: string
	max: number
	importFile: (data: object) => Promise<IResponseData<any>>
}

export interface FailList {
	number: number
	orderDeliveryInfoCode: number
	commodityCode: string
	errorMessage?: string
}

export interface File {
	failKey: string
	failNum: number
	successDataKey: string
	successNum: number
	totalNum: number
	id?: number
}
export interface ImportNum {
	importingNum: number
	successNum: number
	failNum: number
	isFinish: boolean
}

export const templateDom = (template: TemplateInfo) => {
	return (
		<a
			onClick={() => {
				template?.url &&
					downloadFileFromUrl(template.url, `${template.name}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
			}}
		>
			<DownloadOutlined />
			下载模板
		</a>
	)
}

export const TxtContent = (downloadFailedFile: (params: object) => Promise<IResponseData<any>>, file: File) => {
	return (
		<>
			<p style={{ fontWeight: 700 }}>校验结果</p>
			<div>
				共有记录
				<Typography.Link style={{ fontWeight: 700 }}>{file.successNum + file.failNum}</Typography.Link>条
			</div>
			<div style={{ marginTop: '8px' }}>
				可导入记录
				<Typography.Text style={{ fontWeight: 700 }} type="success">
					{file.successNum}
				</Typography.Text>
				条
			</div>
			<p style={{ marginTop: '8px' }}>
				无法导入记录
				<Typography.Text style={{ fontWeight: 700 }} type="danger">
					{file.failNum}
				</Typography.Text>
				条
			</p>
			{file.failNum > 0 && (
				<Button
					type="primary"
					ghost
					onClick={() =>
						downloadFailedFile({ failKey: file.failKey }).then(({ data }) => {
							downloadFileFromStream(
								data,
								`二类结算管理-已结算数据-导入失败原因说明-${dayjs().format('YYYY-MM-DD')}.xlsx`
							)
						})
					}
				>
					<DownloadOutlined /> 下载失败原因说明
				</Button>
			)}
		</>
	)
}

export const columns: ColumnsType<FailList> = [
	{
		title: '序号',
		dataIndex: 'key',
		width: 60,
		render: (value: any, o: FailList, index: number) => <>{index + 1}</>
	},
	{
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCode'
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode'
	},
	{
		title: '失败原因',
		dataIndex: 'errorMessage',
		render: (value: string) => <>{value ? value : '--'}</>
	}
]
