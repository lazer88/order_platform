import { Table } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'

export default ({ recordData, dict }: { recordData: any, dict: any }) => {
    const { state: HistoryState } = useLocation()
    const recordColumns = [
        {
            title: '序号',
            render: (text: string, record: any, index: number) => <>{index + 1}</>
        },
        {
            title: '修改类型',
            dataIndex: 'type',
            render: (text: number) => dict.finance_price_application_modification_type[text] ?? ''
        },
        {
            title: '商品型号',
            dataIndex: 'commodityModel',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            render: (text: string, record: any) => text ? text : '--' 
        },
        {
            title: '调整前',
            dataIndex: 'beforeValue',
            align: 'right',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '调整后',
            align: 'right',
            dataIndex: 'afterValue',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '修改人',
            dataIndex: 'updatedByName',
        },
        {
            title: '修改时间',
            dataIndex: 'updatedTime',
        },
    ]
    return (
        <>
            <Table
                columns={recordColumns as any}
                dataSource={recordData}
                rowKey={(record) => record.id}
                pagination={false}
                scroll={{x: 1250 , y: window.innerHeight - Number(['approve'].includes(HistoryState?.type) ? 262 : 197)}}
            >
            </Table>
        </>
    )
}
