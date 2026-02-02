import { PaginationProps, Table } from '@shared/deps/antd'
import { tabColumns, tabColumnsExpanded } from "./config"
import { useSetState } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'
import { deepCopy } from "@/utils/common"
import modules from './index.module.scss'
import { getAdjustPriceForChangeApply } from '@/api/finance/apply-change-approve'


export default function AdjustPriceRecord(props: { id?: number }) {
    const { id } = props
    const [tableData, setTableData] = useSetState<{
        data: any,
        loading: boolean,
        size: number,
        current: number,
        total: number
    }>({
        data: [],
        loading: false,
        size: 10,
        current: 1,
        total: 0
    })

    const expandedRowRender = (myprops: any) => {
        const columns = tabColumnsExpanded()
        return <div className={modules.expandedTable}>
            <Table scroll={{ x: 1300 }} columns={columns} dataSource={myprops?.adjustPriceItemVOList} rowKey={'id'} pagination={false} />
        </div>
    }

    const [expandedRows, setExpandedRows] = useState<number[]>([])

    const handleExpandedRowsChange = (id: number, num: number) => {
        let list: number[] = deepCopy(expandedRows)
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
    }

    const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
        setTableData({
            loading: true,
            size: size,
            current
        })
    }

    const getInfo = () => {
        setTableData({
            loading: true,
        })
        getAdjustPriceForChangeApply(id ?? 0).then(({ data }) => {
            setTableData({
                data: data,
                loading: false,
            })
            // setAdjustPriceInfo(data)
        }).finally(() => {
            setTableData({
                loading: false,
            })
        })
    }

    useEffect(getInfo, [id])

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
        />
    </div>
}