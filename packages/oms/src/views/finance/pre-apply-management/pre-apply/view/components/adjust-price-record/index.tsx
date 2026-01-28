import { PaginationProps, Table, TableColumnsType } from '@shared/deps/antd'
import { tabColumns, tabColumnsExpanded } from "./config"
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'
import modules from '../../index.module.scss'
import { getAdjustPrice, getApprovalAdjustPrice } from '@/api/finance/forecast/pre-apply'


export default function Index(props: { type?: string, hisPriceId: number }) {
    const { hisPriceId: HisPriceId, type } = props
    const [tableData, setTableData] = useSetState<any>({
        data: [],
        loading: false,
        size: 10,
        current: 1,
        total: 0
    })

    const expandedRowRender = useMemoizedFn((myprops: any) => {
        const columns = tabColumnsExpanded()
        return <div className={modules.expandedTable}>
            <Table scroll={{ x: 1300 }} columns={columns} dataSource={myprops?.adjustPriceItemVOList} rowKey={'id'} pagination={false} />
        </div>
    })

    const [expandedRows, setExpandedRows] = useState<number[]>([])

    const handleExpandedRowsChange = useMemoizedFn((id: number, num: number) => {
        let list: number[] = JSON.parse(JSON.stringify(expandedRows))
        tableData.data?.forEach((item: any) => {
            if (id === item.id) {
                item.expand = num > 0 ? true : false
            }
        })
        if (num > 0) {
            list.push(id)
        } else {
            list = list.filter((i) => i !== id)
        }
        setTableData({
            data: tableData.data
        })
        setExpandedRows(list)
    })


    const getInfo = useMemoizedFn(() => {
        setTableData({
            loading: true,
        })
        const infoFn = type === 'approval' ? getApprovalAdjustPrice : getAdjustPrice
        infoFn({ forecastQuotationId: Number(HisPriceId ?? 0) }).then(({ data }) => {
            setTableData({
                data: data?.map((item: {id?: number}, index: number) => {
                    return {
                        ...item,
                        id: item.id ?? index,
                    }
                }),
                loading: false,
            })
        }).finally(() => {
            setTableData({
                loading: false,
            })
        })
    })

    useEffect(() => {
        getInfo()
    }, [HisPriceId])
    return <div>
        <Table
            columns={tabColumns(handleExpandedRowsChange)}
            rowKey={record => record.id}
            dataSource={tableData.data}
            loading={tableData.loading}
            scroll={{ x: 1500 }}
            expandable={{
                expandedRowRender,
                showExpandColumn: false,
                expandedRowKeys: expandedRows,
            }}
            pagination={false}
        // pagination={{
        //     showQuickJumper: true,
        //     pageSize: tableData.size,
        //     current: tableData.current,
        //     total: tableData.total,
        //     showTotal: () => `共 ${tableData.total} 条记录`,
        //     pageSizeOptions: [10, 20, 30, 50, 100],
        //     onChange: onPaginationChange
        // }}
        />
    </div>
}