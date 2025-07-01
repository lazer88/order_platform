import { Schema } from "@/components/form-render"

const getBaseSchema = () => {
    const schema: Schema = {
        type: 'object',
        column: 1,
        labelCol: 5,
        fieldCol: 19,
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
                title: '物料代码',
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
                    label: '配套关系'
                }
            },
            tableData: {
                type: 'html',
                widget: 'tableDom',
                span: 24,
                fieldCol: 23
            }
        }
    }
    return schema
}
const getSchema = (produceModel: number[], produceModelOptions: { value: number, label: string }[]) => {
    const schema: Schema = {
        type: 'object',
        column: 1,
        labelCol: 4,
        fieldCol: 24,
        displayType: 'row',
        properties: {
            title: {
                widget: 'titleBar',
                props: {
                    label: '商品信息'
                }
            },
            produceModel: {
                type: 'array',
                widget: 'checkboxes',
                rules: [
                    { required: true, message: '请选择' }
                ],
                props: {
                    options: produceModelOptions
                }
            },
            title3: {
                widget: 'titleBar',
                props: {
                    label: '生产信息'
                }
            },
            ...(Boolean(produceModel?.length) ? {
                produceList: {
                    type: 'array',
                    widget: 'produceList',
                    props: {
                        produceModel: produceModel,
                        labelCol: 6
                    }
                }
            } : {
                notSelectDom: {
                    type: 'html',
                    widget: 'noData',
                    props: {
                        tips: '请选择商品信息',
                        tipsStyle: { fontSize: '14px', color: '#9D9D9D' },
                        style: { height: '300px' }
                    }
                }
            }),

        }
    }
    return schema
}
export { getSchema, getBaseSchema }