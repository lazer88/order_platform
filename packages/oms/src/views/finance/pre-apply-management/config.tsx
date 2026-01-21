import { SchemaBase } from '@/components/form-render'
import { formInputList } from '@shared/src/views/pre-apply/config'
import { DictHandler } from '@/utils'
import { Typography } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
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

const delayApprovalSchema = (todoTask: any)=> ({
    type: 'object',
    column: 3,
    colon: true,
    labelWidth: 140,
    displayType: 'row',
    properties: {
        title1: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '预报单'
            }
        },
        priceCode: {
            title: '价格编号',
            type: 'string',
            widget: 'viewDetail',
        },
        sceneType: {
            title: '场景类型',
            widget: 'optionView',
            props: {
                options: dict?.finance_forecast_quotation_scene_type
            }
        }, 
        replyTime: {
            title: '批复日期',
            widget: 'html',
        },
        extensionNum: {
            title: '已延期次数',
            widget: 'html',
        },
        opptyProject: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '基本信息'
            }
        },
        applicantName: {
            title: '申请人',
            type: 'string',
            widget: 'html',
        },
        applicationTime: {
            title: '申请时间',
            type: 'string',
            widget: 'html',
        },
        opptyProjectId: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '申请信息'
            }
        },
        extensionMode: {
            title: '延期方式',
            type: 'string',
            widget: 'radio',
            props: {
                options: dict?.finance_forecast_quotation_extension_application_extension_mode
            }
        },
        extensionDays: {
            title: '延期时间（天）',
            required: true,
            widget: 'inputNumber',
            type: 'number',
            max: 365,
            min: 1,
            hidden: `{{formData.extensionMode != 1}}`,
            props: {
                precision: 0,
            }
        },
        extensionDate: {
            title: '延期日期',
            widget: 'datePicker',
            required: true,
            hidden: `{{formData.extensionMode != 2}}`,
            dependencies: ['endTimeBeforeExtension'],
            props: {
                disabledDate: (current: any, ) => {
                    return current && current < dayjs().subtract(1, 'days')
                }
            }
        },
        endTimeBeforeExtension: {
            title: '延期前有效期',
            type: 'string',
            widget: 'html',
        },
        applicationReason: {
            title: '申请原因',
            type: 'string',
            widget: 'html',
            span: 24
        },
        projectCode: {
            type: 'string',
            title: '补充合同',
            widget: 'fileView',
            readonly: true,
            span: 24
        },
        extensionClassification: {
            title: '延期类别',
            type: 'string',
            widget: 'select',
            props: {

            }
        },
        extensionRemark: {
            title: '延期备注',
            type: 'string',
            widget: 'input',
            span: 16
        },
    }
})
export { EXPORT_TYPE, EXPORT_TYPE_MAP, getExportName, schemaConfig, delayApprovalSchema }
