import { Schema } from "@/components/form-render"
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import dayjs from '@shared/deps/dayjs'
const dict = await DictHandler(
    'order_type,order_production_task_detail_production_type,commodity_production_info_prod_base_value',
    {
        structure: ObjectMapStructure
    }
)
const getSchema = () => {
    const schema: Schema = {
        type: 'object',
        column: 1,
        labelCol: 4,
        fieldCol: 20,
        displayType: 'row',
        properties: {
            title1: {
                widget: 'titleBar',
                props: {
                    label: '生产信息'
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
                // disabled: true,
            },
            commodityModel: {
                type: 'string',
                title: '商品型号',
                disabled: true,
            },
            productionBase: {
                type: 'string',
                title: '生产基地',
                widget: 'select',
                placeholder: '请选择',
                readOnly: true,
                rules: [{ required: true, message: '请选择指定基地' }],
                props: {
                    options: dict?.map?.commodity_production_info_prod_base_value ?? []
                }
            },
            productionNum: {
                type: 'string',
                title: '生产数量',
                disabled: true,
                rules: [{ required: true, message: '请输入生产数量' }],
            },
            productionType: {
                type: 'string',
                title: '生产类型',
                rules: [{ required: true, message: '请选择生产类型' }],
                placeholder: '请选择',
                widget: 'select',
                props: {
                    options: dict?.map?.order_production_task_detail_production_type ?? []
                }
            },
            planTime: {
                type: 'string',
                title: '计划时间',
                rules: [{ required: true, message: '请选择计划时间' }],
                widget: 'datePicker',
                props: {
                    disabledDate: (current: dayjs.Dayjs) => {
                        // Can not select days before today and today
                        return current && current < dayjs().endOf('day')
                    }
                }
            },

        }
    }
    return schema
}
export { getSchema }