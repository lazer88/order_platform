import * as applyApi from '@/api/finance/forecast/pre-apply'
import * as delayApi from '@/api/finance/forecast/delay-apply'
import * as changeApi from '@/api/finance/forecast/change-apply'
import ImportModal from '@/components/import-modal'

// import ImportModal from '@/views/commodity-management/monthly-plan-commodity/components/import-modal'

const CONFIG_MAP = {
	enableCommodity: {
		title: '批量导入-启用预报清单商品',
		labelText: '商品数据',
		templateName: '预报单-批量启用预报清单商品-导入模板',
		downloadResultFailedFileName: '预报单-批量启用预报清单商品-执行导入失败原因说明',
		templateApi: applyApi.getBatchEnableCommodityTemplate,
		importFileApi: applyApi.batchEnableCommodityImportFile,
		downloadFailApi: applyApi.getBatchEnableCommodityDownloadFailRecord,
		executeImportApi: applyApi.batchEnableCommodityImport,
		executeDownloadFailApi: applyApi.getExecuteBatchEnableCommodityDownloadFailRecord
	},
	disableCommodity: {
		title: '批量导入-禁用预报清单商品',
		labelText: '商品数据',
		templateName: '预报单-批量禁用预报清单商品-导入模板',
		templateApi: applyApi.getBatchDisableCommodityTemplate,
		importFileApi: applyApi.batchDisableCommodityImportFile,
		downloadFailApi: applyApi.getBatchDisableCommodityDownloadFailRecord,
		executeImportApi: applyApi.batchDisableCommodityImport,
		downloadResultFailedFileName: '预报单-批量禁用预报清单商品-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchDisableCommodityDownloadFailRecord
	},

	enableList: {
		title: '批量导入-启用整单',
		labelText: '预报单',
		templateName: '预报单-批量启用整单-导入模板',
		downloadFailedFileName:'预报单-批量启用整单-文件导入失败原因说明',
		templateApi: applyApi.getBatchEnableTemplate,
		importFileApi: applyApi.batchEnableImportFile,
		downloadFailApi: applyApi.getBatchEnableDownloadFailRecord,
		executeImportApi: applyApi.batchEnableImport,
		downloadResultFailedFileName: '预报单-批量启用整单-执行导入失败原因说明',
		executeDownloadFailApi: applyApi.getExecuteBatchEnableDownloadFailRecord
	},
	disableList: {
		title: '批量导入-禁用整单',
		labelText: '预报单',
		templateName: '预报单-批量禁用整单-导入模板',
		templateApi: applyApi.getBatchDisableTemplate,
		importFileApi: applyApi.batchDisableImportFile,
		downloadFailApi: applyApi.getBatchDisableDownloadFailRecord,
		executeImportApi: applyApi.batchDisableImport,
		downloadResultFailedFileName: '预报单-批量禁用整单-执行导入失败原因说明',

		executeDownloadFailApi: applyApi.getExecuteBatchDisableDownloadFailRecord
	}

	// batchDelay: {
	// 	title: '批量导入-延期设置',
	// 	labelText: '预报单',
	// 	templateName: '预报单-批量延期设置-导入模板',
	// 	downloadResultFailedFileName: '预报单-批量延期设置-执行导入失败原因说明',
	// 	templateApi: applyApi.getBatchExtensionTemplate,
	// 	importFileApi: applyApi.batchExtensionImportFile,
	// 	downloadFailApi: applyApi.getBatchExtensionDownloadFailRecord,
	// 	executeImportApi: applyApi.batchExtensionImport,
	// 	executeDownloadFailApi:

	// }
} as const

export type ImportType = keyof typeof CONFIG_MAP

interface Props {
	showImportModal: boolean
	type: '' | ImportType
	handleClose: () => void
	onClose: () => void
}

const PreImport: React.FC<Props> = ({ showImportModal, type, handleClose, onClose }) => {
	const {
		title,
		labelText,
		templateName,
		templateApi,
		importFileApi,
		downloadResultFailedFileName,
		downloadFailApi,
		executeImportApi,
		executeDownloadFailApi
	} = CONFIG_MAP[type || 'enableCommodity']

	console.log(showImportModal, '-------111111111111-------')

	if (!showImportModal) {
		return null
	}
	return (
		<ImportModal
			visible={showImportModal}
			title={title}
			hasTip
			textData={{
				labelText: labelText,
				stepsTitle: ['上传文件', '导入文件', '执行导入']
			}}
			template={{
				api: templateApi,
				name: templateName
			}}
			columns={[
				{ title: '序号', dataIndex: 'id', width: 80, render: (_, __, idx) => idx + 1 },
				{ title: '价格编号', dataIndex: 'priceCode' },
				{ title: '失败原因', dataIndex: 'failReason' }
			]}
			uploadConfig={{
				accept: '.xlsx',
				postName: 'file',
				max: 1,
				importFile: importFileApi
			}}
			downloadFailedFile={downloadFailApi}
			handleFile={executeImportApi}
			downloadResultFailedFileName={downloadResultFailedFileName}
			downloadResultFailedFile={executeDownloadFailApi}
			onClose={onClose}
			// handleClose={handleClose}
		/>
	)
}

export default PreImport
