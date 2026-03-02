import * as applyApi from '@/api/finance/forecast/pre-apply'
import * as delayApi from '@/api/finance/forecast/delay-apply'
import ImportModal from '@/components/import-modal'
import { Typography } from 'antd'
import { BaseType } from '@shared/deps/antd'
// import ImportModal from '@/views/commodity-management/monthly-plan-commodity/components/import-modal'

interface BaseImportConfig {
	title: string
	maxSize: number
	labelText: string
	templateName: string
	downloadFailedFileName: string
	templateApi: () => Promise<any>
	importFileApi: (params: any) => Promise<any>
	downloadFailApi: (params: any) => Promise<any>
	executeImportApi: (params: any) => Promise<any>
	downloadResultFailedFileName: string
	executeDownloadFailApi: (params: any) => Promise<any>

	// 可选属性
	getImportProgress?: (params: any) => Promise<any>
	stopUpload?: (params: any) => Promise<any>
	getFinalResult?: (params: any) => Promise<any>
}

const CONFIG_MAP: Record<string, BaseImportConfig> = {
	enableCommodity: {
		title: '批量导入-启用预报清单商品',
		maxSize: 2000,
		labelText: '商品数据',
		templateName: '预报单-批量启用预报清单商品-导入模板',
		downloadFailedFileName: '预报单-批量启用预报清单商品-文件导入失败原因说明',
		templateApi: applyApi.getBatchEnableCommodityTemplate,
		importFileApi: applyApi.batchEnableCommodityImportFile,
		downloadFailApi: applyApi.getBatchEnableCommodityDownloadFailRecord,
		executeImportApi: applyApi.batchEnableCommodityImport,
		downloadResultFailedFileName: '预报单-批量启用预报清单商品-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchEnableCommodityDownloadFailRecord
	},
	disableCommodity: {
		title: '批量导入-禁用预报清单商品',
		maxSize: 2000,
		labelText: '商品数据',
		templateName: '预报单-批量禁用预报清单商品-导入模板',
		downloadFailedFileName: '预报单-批量禁用预报清单商品-文件导入失败原因说明',
		templateApi: applyApi.getBatchDisableCommodityTemplate,
		importFileApi: applyApi.batchDisableCommodityImportFile,
		downloadFailApi: applyApi.getBatchDisableCommodityDownloadFailRecord,
		executeImportApi: applyApi.batchDisableCommodityImport,
		downloadResultFailedFileName: '预报单-批量禁用预报清单商品-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchDisableCommodityDownloadFailRecord
	},

	enableList: {
		title: '批量导入-启用整单',
		maxSize: 1000,
		labelText: '预报单',
		templateName: '预报单-批量启用整单-导入模板',
		downloadFailedFileName: '预报单-批量启用整单-文件导入失败原因说明',
		templateApi: applyApi.getBatchEnableTemplate,
		importFileApi: applyApi.batchEnableImportFile,
		downloadFailApi: applyApi.getBatchEnableDownloadFailRecord,
		executeImportApi: applyApi.batchEnableImport,
		downloadResultFailedFileName: '预报单-批量启用整单-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchEnableDownloadFailRecord
	},
	disableList: {
		title: '批量导入-禁用整单',
		maxSize: 1000,
		labelText: '预报单',
		templateName: '预报单-批量禁用整单-导入模板',
		downloadFailedFileName: '预报单-批量禁用整单-文件导入失败原因说明',
		templateApi: applyApi.getBatchDisableTemplate,
		importFileApi: applyApi.batchDisableImportFile,
		downloadFailApi: applyApi.getBatchDisableDownloadFailRecord,
		executeImportApi: applyApi.batchDisableImport,
		downloadResultFailedFileName: '预报单-批量禁用整单-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchDisableDownloadFailRecord
	},

	batchDelay: {
		title: '批量导入-延期设置',
		maxSize: 1000,
		labelText: '预报单',
		templateName: '预报单-批量延期设置-导入模板',
		downloadFailedFileName: '预报单-批量延期设置-文件导入失败原因说明',
		templateApi: applyApi.getBatchExtensionTemplate,
		importFileApi: applyApi.batchExtensionImportFile,
		downloadFailApi: applyApi.getBatchExtensionDownloadFailRecord,
		executeImportApi: applyApi.batchExtensionImport,
		downloadResultFailedFileName: '预报单-批量延期设置-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchExtensionDownloadFailRecord
	},
	delayApproval: {
		title: '导入审批-延期申请',
		maxSize: 2000,
		labelText: '审批信息',
		templateName: '预报单-延期申请审批-导入模板',
		downloadFailedFileName: '预报单-延期申请审批-文件导入失败原因说明',
		templateApi: delayApi.getApprovalTemplate,
		importFileApi: delayApi.getApprovalImportFile,
		downloadFailApi: delayApi.getApprovalDownloadFailRecord,
		executeImportApi: delayApi.approvalImport,
		downloadResultFailedFileName: '预报单-延期申请审批-执行导入失败原因说明',

		getImportProgress: delayApi.getApprovalImportProgress, //进度
		stopUpload: delayApi.stopApprovalUpload, //停止
		getFinalResult: delayApi.getApprovalResult, //最终结果

		executeDownloadFailApi: delayApi.getExecuteApprovalDownloadFailRecord
	}
}

export type ImportType = keyof typeof CONFIG_MAP

interface Props {
	showImportModal: boolean
	type: '' | ImportType
	onClose: () => void
}

const PreImport: React.FC<Props> = ({ showImportModal, type, onClose }) => {
	const {
		title,
		maxSize,
		labelText,
		templateName,
		templateApi,
		importFileApi,
		downloadResultFailedFileName,
		downloadFailApi,
		executeImportApi,
		executeDownloadFailApi,

		getImportProgress,
		stopUpload,
		getFinalResult
	} = CONFIG_MAP[type]

	const progressConfig =
		getImportProgress && stopUpload
			? {
					stopImport: stopUpload,
					getImportProgress: getImportProgress
			  }
			: undefined
	const beautyStatus = (status: number) => {
		const obj: { [key: number]: { txt: string; type: string } } = {
			1: { txt: '导入中', type: 'default' },
			2: { txt: '导入成功', type: 'success' },
			3: { txt: '导入失败', type: 'danger' }
		}
		return obj[status]
	}
	const getColumns = (title: string) => {
		if (title == '导入审批-延期申请') {
			return [
				{ title: '序号', dataIndex: 'id', width: 80, render: (_: any, __: any, idx: number) => idx + 1 },
				{ title: '预报单号', dataIndex: 'code' },
				{ title: '价格编号', dataIndex: 'priceCode' },
				{
					title: '导入情况',
					dataIndex: 'importStatus',
					render: (value: number) => (
						<Typography.Link type={beautyStatus(value)?.type as BaseType}>
							{beautyStatus(value)?.txt}
						</Typography.Link>
					)
				},
				{ title: '失败原因', dataIndex: 'failReason', render: (value: string) => <>{value ? value : '--'}</> }
			]
		}
		const baseColumns = [
			{ title: '序号', dataIndex: 'id', width: 80, render: (_: any, __: any, idx: number) => idx + 1 },
			{ title: '价格编号', dataIndex: 'priceCode' },
			{ title: '失败原因', dataIndex: 'failReason', render: (value: string) => <>{value ? value : '--'}</> }
		]

		if (!title.includes('清单商品')) {
			return baseColumns
		}
		return [...baseColumns.slice(0, 2), { title: '商品编码', dataIndex: 'commodityCode' }, ...baseColumns.slice(2)]
	}
	return (
		<ImportModal
			visible={showImportModal}
			title={title}
			maxSize={maxSize}
			hasTip
			hasDangerTxt={title == '批量导入-启用整单'}
			dangerTxt={'注意：启用后，若仍在有效期结束时间内，则继续生效，否则，将直接失效。'}
			textData={{
				labelText: labelText,
				stepsTitle: ['上传文件', '导入文件', '执行导入']
			}}
			template={{
				api: templateApi,
				name: templateName
			}}
			columns={getColumns(title)}
			uploadConfig={{
				accept: '.xlsx',
				postName: 'file',
				max: 1,
				importFile: importFileApi
			}}
			downloadFailedFile={downloadFailApi}
			handleFile={executeImportApi}
			progressConfig={progressConfig}
			resultOrder={{
				3: 1, //'导入失败'
				2: 2, //'导入成功'
				1: 3 //'导入中'
			}}
			getFinalResult={getFinalResult}
			downloadResultFailedFileName={downloadResultFailedFileName}
			downloadResultFailedFile={executeDownloadFailApi}
			onClose={onClose}
		/>
	)
}

export default PreImport
