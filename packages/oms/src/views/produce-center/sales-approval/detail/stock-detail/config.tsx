import { ColumnsType } from '@shared/deps/antd';

const stockColumns: ColumnsType<{
    erpSellableStockQuantity: number
    warehouseCode: string
}> = [
        {
            title: '珠海基地',
            dataIndex: 'zhuhai'
        },
        {
            title: '合肥基地',
            dataIndex: 'hefei'
        },
        {
            title: '长沙基地',
            dataIndex: 'changsha'
        },
        {
            title: '石家庄基地',
            dataIndex: 'shijiazhuang'
        },
        {
            title: '南京基地',
            dataIndex: 'nanjing'
        },
        {
            title: '洛阳基地',
            dataIndex: 'luoyang'
        },
    ]
const supportingColumns: ColumnsType<{ num: number, singleCode: string, singleModel: string }> = [
    {
        width: 70,
        title: '序号',
        dataIndex: 'index',
        render: (value, record, index) => {
            return index + 1
        }
    },
    {
        title: '商品型号',
        dataIndex: 'singleModel'
    },
    {
        title: '商品编码',
        dataIndex: 'singleCode'
    },
    {
        title: '配套数量',
        width: 100,
        dataIndex: 'num'
    },
]
const getStockColumns = (type?: number) => {
    let columns: ColumnsType<any> = [
        {
            width: 70,
            title: '序号',
            dataIndex: 'index',
            render: (value, record, index) => {
                return index + 1
            }
        },
        {
            title: '批次号',
            dataIndex: 'batch'
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode'
        },
        {
            title: '库存',
            dataIndex: 'stockNum'
        },
    ]
    return columns

}
export { stockColumns, supportingColumns, getStockColumns }