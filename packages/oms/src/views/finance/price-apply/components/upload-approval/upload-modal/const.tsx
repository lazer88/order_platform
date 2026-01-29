import { Button, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import {
	downloadFailRecord,
	downloadFailRecordForBatchDisable,
	downloadFailRecordForBatchDisableContract,
	downloadFailRecordForBatchEnable,
	downloadFailRecordForBatchEnableContract,
	downloadFailRecordForBatchExtensionSetting,
	downloadFailRecordForBatchExtensionSettingContract,
	downloadFailRecordForBatchOperation,
	downloadFailRecordForBatchOperationContract,
	downloadSecondClassCommodityPurchasePriceImportFailRecord,
	getImportTemplateForBatchDisable,
	getImportTemplateForBatchDisableContract,
	getImportTemplateForBatchEnable,
	getImportTemplateForBatchEnableContract,
	getImportTemplateForBatchExtensionSetting,
	getImportTemplateForBatchExtensionSettingContract,
	getImportTemplateForBatchOperation,
	getImportTemplateForBatchOperationContract,
	getPriceTemplate,
	getSecondClassCommodityPurchasePriceImportTemplate,
	getTemplate,
	priceDownloadFailRecord
} from '@/api/finance/price-apply'
import { downloadFileFromStream, downloadFileFromUrl } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType, BaseType } from '@shared/deps/antd'
import { IResponseData } from '@/interface/api'
import { File, ResultList } from './interface'



const downloadFileFn: Record<string, () => Promise<IResponseData<any>>> = {
	prices: getPriceTemplate,
	extension: getTemplate,
	approval: getSecondClassCommodityPurchasePriceImportTemplate,
	pricesDisableOrder: getImportTemplateForBatchDisable,
	contractDisableOrder: getImportTemplateForBatchDisableContract,
	pricesEnableOrder: getImportTemplateForBatchEnable,
	contractEnableOrder: getImportTemplateForBatchEnableContract,
	pricesExtensionSetting: getImportTemplateForBatchExtensionSetting,
	contractExtensionSetting: getImportTemplateForBatchExtensionSettingContract,
	pricesDisableCommodity: getImportTemplateForBatchOperation,
	contractDisableCommodity: getImportTemplateForBatchOperationContract,
	pricesEnableCommodity: getImportTemplateForBatchOperation,
	contractEnableCommodity: getImportTemplateForBatchOperationContract,
}

const downloadFileName: Record<string, string> = {
	prices: '价格申请单-价格申请审批',
	extension: '价格申请单-延期申请审批',
	approval: '【二类商品】价格申请单-采购价',
	pricesDisableOrder: '价格申请单-批量禁用整单',
	contractDisableOrder: '价格申请单-批量禁用整单',
	pricesEnableOrder: '价格申请单-批量启用整单',
	contractEnableOrder: '价格申请单-批量启用整单',
	pricesExtensionSetting: '价格申请单-批量延期设置',
	contractExtensionSetting: '价格申请单-批量延期设置',
	pricesDisableCommodity: '价格申请单-批量禁用价格清单商品',
	contractDisableCommodity: '价格申请单-批量禁用价格清单商品',
	pricesEnableCommodity: '价格申请单-批量启用价格清单商品',
	contractEnableCommodity: '价格申请单-批量启用价格清单商品'
}

export const modalTitle: Record<string, string> = {
	prices: '导入审批-价格申请',
	extension: '导入审批-延期申请',
	approval: '导入采购价',
	pricesDisableOrder: '批量导入-禁用整单',
	contractDisableOrder: '批量导入-禁用整单',
	pricesEnableOrder: '批量导入-启用整单',
	contractEnableOrder: '批量导入-启用整单',
	pricesExtensionSetting: '批量导入-延期设置',
	contractExtensionSetting: '批量导入-延期设置',
	pricesDisableCommodity: '批量导入-禁用价格清单商品',
	contractDisableCommodity: '批量导入-禁用价格清单商品',
	pricesEnableCommodity: '批量导入-启用价格清单商品',
	contractEnableCommodity: '批量导入-启用价格清单商品'
}

export const fileTitle: Record<string, string> = {
	prices: '审批信息',
	extension: '审批信息',
	approval: '采购价数据',
	pricesDisableOrder: '价格申请单',
	contractDisableOrder: '价格申请单',
	pricesEnableOrder: '价格申请单',
	contractEnableOrder: '价格申请单',
	pricesExtensionSetting: '价格申请单',
	contractExtensionSetting: '价格申请单',
	pricesDisableCommodity: '商品数据',
	contractDisableCommodity: '商品数据',
	pricesEnableCommodity: '商品数据',
	contractEnableCommodity: '商品数据'
}
export const operateType: Record<string, string> = {
	pricesEnableCommodity: '1',
	contractEnableCommodity: '1',
	pricesDisableCommodity: '2',
	contractDisableCommodity: '2',
}


export const templateDom = (type?: string) => {
	return (
		<a
			onClick={() => {
				const dayjsTime = dayjs().format('YYYY-MM-DD')
				downloadFileFn[type ?? '']?.().then(res => {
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
	pricesDisableOrder: downloadFailRecordForBatchDisable,
	contractDisableOrder: downloadFailRecordForBatchDisableContract,
	pricesEnableOrder: downloadFailRecordForBatchEnable,
	contractEnableOrder: downloadFailRecordForBatchEnableContract,
	pricesExtensionSetting: downloadFailRecordForBatchExtensionSetting,
	contractExtensionSetting: downloadFailRecordForBatchExtensionSettingContract,
	pricesDisableCommodity: downloadFailRecordForBatchOperation,
	contractDisableCommodity: downloadFailRecordForBatchOperationContract,
	pricesEnableCommodity: downloadFailRecordForBatchOperation,
	contractEnableCommodity: downloadFailRecordForBatchOperationContract
}

export const getFailRecord = (file: File, activePane?: string) => {
	const params = activePane === 'prices' ? { id: file.id } : { failKey: file.failKey }
	const operateTypeVal = operateType?.[activePane ?? ''] ? { operateType: operateType?.[activePane ?? ''] } : {}
	failRecordPromise[activePane ?? '']?.({ ...params, ...operateTypeVal }).then((res) => {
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


const columnsList = [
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
		title: '商品编码',
		dataIndex: 'commodityCode',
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

export const columns: (key?: string) => ColumnsType<ResultList> = (key) => {
	if (['pricesDisableOrder', 'contractDisableOrder', 'pricesEnableOrder', 'contractEnableOrder', 'pricesExtensionSetting', 'contractExtensionSetting'].includes(key ?? '')) {
		return columnsList?.filter((i) => ['key', 'priceCode', 'failReason'].includes(i.dataIndex))
	} else if (['pricesDisableCommodity', 'contractDisableCommodity', 'pricesEnableCommodity', 'contractEnableCommodity'].includes(key ?? '')) {
		return columnsList?.filter((i) => ['key', 'priceCode', 'commodityCode', 'failReason'].includes(i.dataIndex))
	} else {
		return columnsList?.filter((i) => !['commodityCode'].includes(i.dataIndex))
	}
}
