import { SchemaBase } from '@/components/form-render'
import { formInputList } from '@shared/src/views/pre-apply/config'
import { DictHandler, showStringByLength } from '@/utils'

export const dict = await DictHandler('finance_forecast_quotation_extension_application_extension_mode,finance_forecast_quotation_scene_type', {valueToNumber: true})

enum EXPORT_TYPE {
    APPROVAL = 1,
    PART = 2,
    ALL = 3
}

const itemsList = [
	{
		label: '预报申请',
		key: 'pre-apply'
	},
	{
		label: '延期申请',
		key: 'delay-apply'
	},
	{
		label: '变更申请',
		key: 'change-apply'
	}
]
// 导出类型 1-待我审批 2-已选择 3-全部
const getExportName = (key: string, type: number) => {
	const text = itemsList?.find(item => item.key == key)?.label
	const typeTxt = EXPORT_TYPE_MAP[type as 1 | 2 | 3]
	return `${text}-导出-${typeTxt}`
}

const EXPORT_TYPE_MAP = {
    [EXPORT_TYPE.APPROVAL]: '待我审批',
    [EXPORT_TYPE.PART]: '已选择',
    [EXPORT_TYPE.ALL]: '全部',
}

const schemaConfig: any = {
    'pre-apply': {
        ...formInputList(false),
        'owner': {
            type: 'string',
            placeholder: '请输入所属人',
            title: '所属人'
        }
    },
    'delay-apply': {
        status: {
            title: '状态',
            placeholder: '请选择',
            widget: 'select',
            props: {
            }
        },
        applyTime: {
            type: 'array',
            title: '申请时间',
            widget: 'dateRangePlus',
            props: {
                allowClear: true,
            }
        }, codeAllLike: {
            type: 'string',
            title: '预报单号',
            placeholder: '请输入预报单号',
            widget: 'input',
            props: {
                maxLength: 100
            }
        }, priceCodeLike: {
            type: 'string',
            title: '价格编号',
            placeholder: '请输入价格编号',
            widget: 'input',
            props: {
                maxLength: 100
            }
        },
        projectCategory: {
            title: '场景类型',
            placeholder: '请选择',
            widget: 'select',
            type: 'number',
            props: {
                mode: 'multiple',
                options: []
            }
        },
        applyLike: {
            type: 'string',
            title: '申请人',
            placeholder: '请输入申请人',
            widget: 'input',
            props: {
                maxLength: 100
            }
        },
        applyLike1: {
            type: 'string',
            title: '申请方',
            placeholder: '请输入申请方',
            widget: 'input',
            props: {
                maxLength: 100
            }
        },
        delayTime: {
            type: 'array',
            title: '延期有效时间',
            widget: 'dateRangePlus',
            props: {
                allowClear: true,
            }
        },
    },
    'change-apply': formInputList(true),
}


export { EXPORT_TYPE, EXPORT_TYPE_MAP, getExportName, schemaConfig }
