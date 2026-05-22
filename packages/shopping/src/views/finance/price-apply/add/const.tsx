import TitleBar from "@/components/title-bar"
import { getDictDetails, isImage } from "@/utils/common"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { Tooltip } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'

const dict = await getDictDetails(
    `finance_price_application_status,finance_price_application_scene_type,oppty_cross_regional_approval_result,
commodity_product_line_value,commodity_attribute,finance_price_application_modification_type,
oppty_project_type,oppty_project_status,finance_price_application_contract_option,contract_type,
contract_terms_type,contract_price_type,contract_payment_collection_condition,order_type,order_status,
finance_price_application_commodity_source,contract_performance_clause_settlement_method,contract_terms_type,
commodity_application_dimension,finance_price_application_declaration_type,finance_price_application_resource_category,
finance_price_application_import_scene_type,oppty_participation_mode,finance_forecast_quotation_scene_type,finance_forecast_quotation_status
`,
    false,
    ObjectMapStructure
)

const MODAL_TYPES = {
    SELECT: 'selectModal',
    OPERATE: 'operateModal',
    ORDER_COMMODITY: 'orderCommodityModal'
};

const detailsInfo = [
    { name: '创建人', value: 'createdByName', type: 1 },
    { name: '申请方', value: 'applicantName', type: 2 },
    { name: '受理方', value: 'receiverCompanyName', type: 2 }
]


const RegExpRules = (label: string) => {
    const required = ['工程合同总造价', '合同设备总价'].includes(label)
    return [
        {
            validator: (_: any, value: any) => {
                if (!value || !value.length) {
                    return true
                } else if (!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)) {
                    throw new Error('请输入两位小数')
                } else if (value > 999999999999.99) {
                    throw new Error('超过最大值')
                } else if (value <= 0) {
                    throw new Error('需大于0')
                } else {
                    return true
                }
            },
            required: required
        }
    ]
}

const getTakeDeliveryAddressList = (val: number) => {
    const list = val
        ? [
            Number(val.toString()?.substring(0, 2) + '0000'),
            Number(val.toString()?.substring(0, 4) + '00'),
            Number(val.toString()?.substring(0, 6)),
            Number(val)
        ]
        : undefined
    return list
}

const getTitleBar = (props: any) => (
    <TitleBar
        style={{ marginBottom: '0px' }}
        label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>{props.label}</span>}
    />
)

const SiteInput = ({ readOnly, value, ...rest }: WidgetProps) => {
    const len = rest.schema.title == '创建人' ? 5 : 12
    return value && value?.length > len ? (
        <Tooltip placement="top" title={value} color="#fff" styles={{
            body: { color: '#333' }
        }}>
            {value.slice(0, len)}...
        </Tooltip>
    ) : (
        value ?? ''
    )
}

interface FileType {
    id?: number,
    name: string,
    fileName: string,
    ossUrl: string,
    type: 1 | 2 // 1图片 2其他,
}

/**
 * 格式化文件对象用于上传/下载接口
 * @param file 单个文件或文件数组
 * @param type up: 格式化为上传所需结构；down: 格式化为下载回显结构
 * @returns 格式化后的文件对象或数组
 */
const getFileData = (file: FileType | FileType[], type: 'up' | 'down') => {
    if (!file) {
        return type === 'up' ? null : undefined
    }
    const fileData = (fileObj: FileType) => {
        return {
            id: fileObj.id,
            ossUrl: fileObj.ossUrl,
            ...(type === 'up' && {
                name: fileObj.fileName,
                type: isImage(fileObj?.fileName) ? 1 : 2
            }),
            ...(type === 'down' && {
                fileName: fileObj.name,
                type: fileObj.type
            })
        }
    }
    if (file instanceof Array) {
        return file.map(fileData)
    }
    return fileData(file)
}

export {
    dict,
    detailsInfo,
    MODAL_TYPES,
    RegExpRules,
    getTakeDeliveryAddressList,
    getTitleBar,
    SiteInput,
    getFileData
}
