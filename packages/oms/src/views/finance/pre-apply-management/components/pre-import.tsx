import ImportModal from '@/views/commodity-management/monthly-plan-commodity/components/import-modal'
import * as api from '@/api/commodity-management/monthly-plan-commodity'

const CONFIG_MAP = {
    enable: {
        text: '批量导入-启用整单',
        templateApi: api.getChannelAddTemplate,
        importFileApi: api.channelAddImportFile,
        downloadFailApi: api.channelAddDownloadFailRecord,
        executeImportApi: api.channelAddExecuteImport
    },
    disable: {
        text: '批量导入-禁用整单',
        templateApi: api.getChannelMoveOutTemplate,
        importFileApi: api.channelMoveOutImportFile,
        downloadFailApi: api.channelMoveOutDownloadFailRecord,
        executeImportApi: api.channelMoveOutExecuteImport
    }
} as const

type ImportType = keyof typeof CONFIG_MAP

interface Props {
    showImportModal: boolean
    type: '' | ImportType
    handleClose: () => void
    onClose: () => void
}

const PreImport: React.FC<Props> = ({ showImportModal, type, handleClose, onClose }) => {
    const { text, templateApi, importFileApi, downloadFailApi, executeImportApi } = CONFIG_MAP[type || 'enable']
    return (
        <ImportModal
            visible={showImportModal}
            title={text}
            hasTip
            textData={{
                labelText: '月计划机型清单',
                stepsTitle: ['上传文件', '导入文件', '导入结果']
            }}
            template={{
                api: templateApi,
                name: `月计划机型-商品导入${text}模版`
            }}
            columns={[
                { title: '序号', dataIndex: 'id', width: 80, render: (_, __, idx) => idx + 1 },
                { title: '商品型号', dataIndex: 'commodityModel' },
                { title: '商品编码', dataIndex: 'commodityCode' },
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
            onClose={onClose}
            handleClose={handleClose}
        />
    )
}

export default PreImport
