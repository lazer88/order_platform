import FileShow from "@/components/file-show"
import Template from "@/components/template"
import { uncodedMaterialColumn } from '@shared/src/views/consult-price/config'
import { Space, Typography, Tooltip, Table } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import OverLine from "@/components/overLine"
import { downLoadFileFromID } from "@/utils"
import { downLoadfile } from "@/api/consult/price/uncoded"

export const StatusColorConfig: { [key: number]: string } = {
    21: '#F3B617', // 待提交
    90: '#45AF2E', // 已完结
    23: '#F03C3C', // 已驳回
    165: '#503FA6', // 答复中
    130: '#503FA6' // 已接单
}


export const querySchema: {[key: string]: object} = {
    'device': {
        model: {
            type: 'string',
            title: '商品型号',
            max: 100,
            placeholder: '请输入商品型号'
        },
        commodityCode: {
            type: 'string',
            title: '商品编码',
            max: 100,
            placeholder: '请输入商品编码'
        }
    },
    'coded': {
        model: {
            type: 'string',
            title: '商品型号',
            max: 100,
            placeholder: '请输入商品型号'
        },
        commodityCode: {
            type: 'string',
            title: '商品编码',
            max: 100,
            placeholder: '请输入商品编码'
        },
        commodityProductionCode: {
            type: 'string',
            title: '生产用编码',
            max: 100,
            placeholder: '请输入生产用编码'
        }
    },
    'uncoded': {
        materialName: {
            type: 'string',
            title: '物料名称',
            max: 100,
            placeholder: '请输入物料名称'
        },
    }
}
const handleDownloadFile = ((fileId: number, data: any) => {
    downLoadFileFromID(fileId, data.attachmentFileName, downLoadfile)
})
