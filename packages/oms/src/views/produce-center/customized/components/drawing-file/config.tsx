import { Schema } from "@/components/form-render"
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"

const dict = await DictHandler(
    'order_type,order_production_task_detail_production_type,',
    {
        structure: ObjectMapStructure
    }
)
const getSchema = (machineType: number) => {
    let schema: Schema = {
        type: 'object',
        column: 1,
        labelCol: 4,
        fieldCol: 20,
        displayType: 'row',
        colon: false,
        properties: {
            title: {
                widget: 'titleBar',
                props: {
                    label: '生产文件'
                }
            },
            productionFileCode: {
                type: 'string',
                title: '生产文号',
                placeholder: '请输入',
                rules: [{ required: true, message: '请输入生产文号' }]
            },
            productionCode: {
                type: 'string',
                title: '生产用编码',
                placeholder: '请输入',
                disabled: true,
            },
            diffFileCode: {
                type: 'string',
                title: '差异文号',
            },
            techServiceFileCode: {
                type: 'string',
                title: '技服文号',
            },
            ...(machineType == 1 ? null : {
                productionType: {
                    type: 'string',
                    title: '生产类型',
                    placeholder: '请选择',
                    widget: 'select',
                    props: {
                        options: dict?.map?.order_production_task_detail_production_type ?? []
                    }
                }
            }),
            lubricatingOil: {
                type: 'number',
                title: '润滑油(L)',
                placeholder: '请输入',
                max: 999999999.99,
                rules: [{
                    validator: (_: any, value: string) => {
                        console.log('value', value);
                        if (!/^\d+(\.\d{1,3})?$/.test(value)) {
                            throw new Error('只可输入数字，精准至小数点后3位。')
                        }
                        return true
                    }
                }, { required: true, message: '' }],
            },
            title2: {
                widget: 'titleBar',
                props: {
                    label: '包装尺寸'
                }
            },

            ...(machineType == 1 ? {
                productionArr: {
                    widget: 'produceList',
                    type: 'array',
                }
            } : {
                productions: {
                    type: 'object',
                    widget: 'CommonForm',
                    props: {
                        formKey: 'productions'
                    }
                }
            }),
        }
    }
    return schema
}

export { getSchema }