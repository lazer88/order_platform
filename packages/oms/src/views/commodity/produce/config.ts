export const formInputList = (treeData: any, options: any) => ({
    deliveryPeriod: {
        title: '供货期',
        widget: 'dayRange',
        type: 'string',
    },
    prodBaseList: {
        title: '生产基地',
        type: 'array',
        widget: 'select',
        placeholder: '请选择生产基地',
        props: {
            mode: 'multiple',
            allowClear: true,
            options: options.commodity_production_info_prod_base_value
        }
    },
    modelAllLike: {
        title: '型号',
        widget: 'input',
        placeholder: '请输入型号',
        type: 'string',
        max: 100,
        props: {
            allowClear: true
        }
    },
    codeAllLike: {
        title: '商品编码',
        widget: 'input',
        type: 'string',
        placeholder: '请输入商品编码',
        max: 100,
        props: {
            allowClear: true
        }
    },
    time: {
        title: '更新时间',
        type: 'array',
        widget: 'dateRange',
        labelSpan: 6
    },
    categoryIdList: {
        title: '类目',
        widget: 'cascader',
        type: 'array',
        placeholder: '请选择类目',
        span: 12,
        props: {
            multiple: true,
            options: treeData,
            showSearch: true,
            fieldNames: {
                label: 'name',
                value: 'key',
                children: 'children'
            },
            style: { width: '100%' },
            showCheckedStrategy: 'SHOW_CHILD',
            maxTagCount: 'responsive',
            displayRender: (label: string[]) => label.join('/')
        }
    }
})
export const detailConf = [
        {
            label: '类目',
            key: 'categoryPathName'
        },
        {
            label: '型号',
            key: 'model'
        },
        {
            label: '编码',
            key: 'code'
        },
        {
            label: '供货期(天)',
            key: 'deliveryPeriod'
        },
        {
            label: '生产基地',
            key: 'productionBase'
        },
]