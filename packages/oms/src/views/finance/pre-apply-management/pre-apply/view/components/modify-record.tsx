import { formatTime } from '@/utils/common'
import { Table } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'

export default ({ recordData, dict }: { recordData: any, dict: any }) => {
    const { state: HistoryState } = useLocation()
    const recordColumns = [
        {
            title: '序号',
            width: '80px',
            render: (text: string, record: any, index: number) => <>{index + 1}</>
        },
        {
            title: '修改类型',
            width: '120px',
            dataIndex: 'type',
            render: (text: number) => dict?.finance_price_application_modification_type?.[text] ?? ''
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
            render: (text: string) => text ? text : '--'
        },
        {
            title: '调整前',
            dataIndex: 'beforeValue',
            width: '120px',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '调整后',
            dataIndex: 'afterValue',
            width: '120px',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '修改人',
            dataIndex: 'updatedByName',
        },
        {
            title: '修改时间',
            dataIndex: 'updatedTime',
            width: '180px',
            render: (text: string) => text ? formatTime(text)  : '--'
        },
    ]
    return (
        <>
            <Table
                columns={recordColumns}
                dataSource={recordData}
                rowKey={(record) => record.id}
                pagination={false}
                scroll={{ x: 1200, y: window.innerHeight - Number(HistoryState?.type === 'approval' ? 337 : 257) }}
            >
            </Table>
        </>
    )
}