import { Schema } from "@/components/form-render"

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
            produceList: {
                type: 'array',
                widget: 'produceList',
                props: {
                    aaa: 'sdfasdfasdfasdfasdf',
                    produceModel: produceModel
                }
            }
        }
    }
    return schema
}
export { getSchema }