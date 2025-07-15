import { Schema } from "@/components/form-render"
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
const dict = await DictHandler(
    'commodity_production_info_prod_base_value,',
    {
        structure: ObjectMapStructure
    }
)
const getSchema = (produceModel: number[]) => {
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
                    label: '商品信息'
                }
            },
            commodityModel: {
                type: 'string',
                title: '商品型号',
                readOnly: true,
            },
            commodityCode: {
                type: 'string',
                title: '商品编码',
                readOnly: true,
            },
            productionCode: {
                type: 'string',
                title: '生产用编码',
                readOnly: true,
            },
            title2: {
                widget: 'titleBar',
                props: {
                    label: '生产信息'
                }
            },
            productionNum: {
                type: 'string',
                title: '生产数量',
                readOnly: true,
            },
            productionType: {
                type: 'string',
                title: '生产类型',
                readOnly: true,
            },
            title3: {
                widget: 'titleBar',
                props: {
                    label: '基地信息'
                }
            },
            productionBase: {
                type: 'string',
                widget: 'select',
                title: '生产基地',
                placeholder: '请选择',
                rules: [{ required: true, message: '请选择生产基地' }],
                props: {
                    options: dict?.map?.commodity_production_info_prod_base_value ?? []
                }
            }
        }
    }
    return schema
}
export { getSchema }