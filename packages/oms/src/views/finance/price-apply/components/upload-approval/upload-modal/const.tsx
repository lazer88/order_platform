import { Button, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import { downloadFailRecord, downloadSecondClassCommodityPurchasePriceImportFailRecord, getPriceTemplate, getSecondClassCommodityPurchasePriceImportTemplate, getTemplate, priceDownloadFailRecord } from '@/api/finance/price-apply'
import { downloadFileFromStream, downloadFileFromUrl } from '@/utils'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { BaseType } from 'antd/lib/typography/Base'
import { IResponseData } from '@/interface/api'

export interface IProps {
	visible: boolean
	hasTip?: boolean
	stepsTitle: string[]
	uploadConfig: UploadConfig
	onClose: Function
	getWrongData?: Function
	importConfig?: importConfigType
}
export interface importConfigType {
	type: string
	show?: boolean
	btnName?: string
	modalTitle?: string
	fileTitle?: string
	priceId?: string
	change?: Function
}
export interface UploadConfig {
	accept: string
	postName: string
	max: number
}
export interface List {
	tableList: ResultList[]
	tableData: ResultList[]
}

export interface ResultList {
	code: string
	priceCode: string
	importStatus: number
	failReason?: string
}

export interface File {
	failKey: string
	failNum: number
	successDataKey: string
	successNum: number
	totalNum: number
	id?: number
	failReason?: string
}
export interface ImportNum {
	importingNum: number
	successNum: number
	failNum: number
	isFinish: boolean
}

const pricePage: Record<string, () => Promise<IResponseData<any>>> = {
	prices: getPriceTemplate,
	extension: getTemplate,
	approval: getSecondClassCommodityPurchasePriceImportTemplate
}

const downloadFileName: Record<string, string> = {
	prices: '价格申请单-价格申请审批',
	extension: '价格申请单-延期申请审批',
	approval: '【二类商品】价格申请单-采购价',
}

export const templateDom = (type?: string) => {
	return (
		<a
		onClick={() => {
			const dayjsTime = dayjs().format('YYYY-MM-DD')
			pricePage[type ?? '']?.().then(res => {
					downloadFileFromUrl(
						res?.data,
						`${type ? downloadFileName[type] : ''}-导入模板-${dayjsTime}.xlsx`
					)
				})
			}}
		>
			<DownloadOutlined />
			下载模板
		</a>
	)
}

const failRecordPromise: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	prices: priceDownloadFailRecord,
	extension: downloadFailRecord,
	approval: downloadSecondClassCommodityPurchasePriceImportFailRecord,
}

export const getFailRecord = (file: File, activePane?: string) => {
	const params = activePane === 'prices' ? { id: file.id } : { failKey: file.failKey }
	failRecordPromise[activePane ?? '']?.(params).then((res) => {
		const { data, headers } = res
		const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll('attachment; filename=', '')
		downloadFileFromStream(data, name)
	})
}

export const TxtContent = (file: File, activePane?: string) => {
	return (
		<>
			<p style={{ fontWeight: 700 }}>校验结果</p>
			<div>
				{
					file?.failReason && file?.failReason?.length > 0 ?
						<div style={{ color: '#F03C3C' }}>
							{file?.failReason}
						</div> :
						<div>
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
								<Button type="primary" ghost onClick={() => getFailRecord(file, activePane)}>
									<DownloadOutlined /> 下载失败原因说明
								</Button>
							)}
						</div>
				}
			</div>

		</>
	)
}
const beautyStatus = (status: number) => {
	const obj: { [key: number]: { txt: string; type: string } } = {
		1: { txt: '导入中', type: 'default' },
		2: { txt: '导入成功', type: 'success' },
		3: { txt: '导入失败', type: 'danger' }
	}
	return obj[status]
}
export const columns: ColumnsType<ResultList> = [
	{
		title: '序号',
		dataIndex: 'key',
		width: 60,
		render: (value: any, record: ResultList, index: number) => <>{index + 1}</>
	},
	{
		title: '价格单号',
		dataIndex: 'code'
	},
	{
		title: '价格编号',
		dataIndex: 'priceCode'
	},
	{
		title: '导入情况',
		dataIndex: 'importStatus',
		render: (value: number) => (
			<Typography.Link type={beautyStatus(value)?.type as BaseType}>{beautyStatus(value)?.txt}</Typography.Link>
		)
	},
	{
		title: '失败原因',
		dataIndex: 'failReason',
		render: (value: string) => <>{value ? value : '--'}</>
	}
]