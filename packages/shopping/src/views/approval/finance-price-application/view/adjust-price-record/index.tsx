import { PaginationProps, Table, TableColumnsType } from '@shared/deps/antd'
import { tabColumns, tabColumnsExpanded } from "./config"
import { useSetState } from '@shared/deps/ahooks'
import { tableDataType } from "../interface"
import { useEffect, useState } from '@shared/deps/react'
import { deepCopy } from "@/utils/common"
import modules from '../index.module.scss'
import { listAdjustPriceInfos, listAdjustPriceInfosForApproval, listAdjustPriceInfosForApprovalCenter } from "@/api/finance/price-apply"
import { useLocation } from 'react-router-dom'


export default function Index(props: { type: number, hisPriceId: number }) {
    const { type: adjustType, hisPriceId } = props
    const { state } = useLocation()
    const [tableData, setTableData] = useSetState<tableDataType>({
        data: [],
        loading: false,
        size: 10,
        current: 1,
        total: 0
    })

    const expandedRowRender = (myprops: any) => {
        const columns = tabColumnsExpanded(adjustType)
        return <div className={modules.expandedTable}>
            <Table scroll={{ x: 1300 }} columns={columns} dataSource={myprops?.adjustPriceItems} rowKey={'id'} pagination={false} />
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

        const params = {
            adjustType: adjustType,
            priceApplicationId: Number(hisPriceId ?? 0)
        }

        // 根据状态选择对应的 API
        let apiCall
        if (state?.businessKey && state?.processInstanceName) {
            apiCall = listAdjustPriceInfosForApprovalCenter(params)
        } else if (state?.type === 'approval') {
            apiCall = listAdjustPriceInfosForApproval(params)
        } else {
            apiCall = listAdjustPriceInfos(params)
        }

        apiCall.then(({ data }) => {
            setTableData({
                data: data,
                loading: false,
            })
        })
            .finally(() => {
                setTableData({
                    loading: false,
                })
            })
    }

    useEffect(getInfo, [hisPriceId])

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