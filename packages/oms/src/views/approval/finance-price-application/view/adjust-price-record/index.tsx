import { PaginationProps, Table, TableColumnsType } from '@shared/deps/antd'
import { tabColumns, tabColumnsExpanded } from "./config"
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'
import modules from '../index.module.scss'
import { listAdjustPriceContractInfos, listAdjustPriceInfos, listAdjustPriceInfosApproval, listAdjustPriceInfosApprovalCenter, listAdjustPriceInfosContractEstimate, listAdjustPriceInfosEstimate } from "@/api/finance/price-apply"
import { useLocation } from 'react-router-dom'


export default function Index(props: { type: number, HisPriceId: number }) {
    const { type: adjustType, HisPriceId } = props
	const { state } = useLocation()
    const [tableData, setTableData] = useSetState<any>({
        data: [],
        loading: false,
        size: 10,
        current: 1,
        total: 0
    })

    const expandedRowRender = useMemoizedFn((myprops: any) => {
        const columns = tabColumnsExpanded(adjustType)
        return <div className={modules.expandedTable}>
            <Table scroll={{ x: 1300 }} columns={columns} dataSource={myprops?.adjustPriceItems} rowKey={'id'} pagination={false} />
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
		const isContractTab = state?.tabKey === 'contract'
		const isLookEstimatedPrice = state?.type === 'lookEstimatedPrice'
        const isApprovalCenter = state?.businessKey && state?.processInstanceName
        const isApproval = state?.type === 'approve'

		const tabKey = isContractTab ? 'contract' : 'default'
		const pageType = isLookEstimatedPrice ? 'lookEstimatedPrice' : 'look'

        const key = isApprovalCenter ? 'approvalCenter' : isApproval ? 'approve' : `${tabKey}_${pageType}`
        
        const params = {
            adjustType: adjustType,
            priceApplicationId: Number(HisPriceId ?? 0)
        }   
		const apiMap: Record<string, (param: object) => Promise<any>> = {
			// 合同生成价 + 预估单
			contract_lookEstimatedPrice: (param) => listAdjustPriceInfosContractEstimate(param),
            // 合同生成价 + 查看
            contract_look: (param) => listAdjustPriceContractInfos(param),
            // 默认 + 预估单
            default_lookEstimatedPrice: (param) => listAdjustPriceInfosEstimate(param),
            // 默认 + 查看
            default_look: (param) => listAdjustPriceInfos(param),
            // 审批中心
            approvalCenter: (param) => listAdjustPriceInfosApprovalCenter(param),
            // 审批单
            approve: (param) => listAdjustPriceInfosApproval(param),
        }
        setTableData({
            loading: true,
        })
        apiMap[key](params).then(({ data }) => {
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