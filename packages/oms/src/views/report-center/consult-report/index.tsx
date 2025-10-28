import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Space, Tabs } from '@shared/deps/antd'
import { deepCopy, downloadFileFromStream, getBtnJurisdiction, ReactBus } from '@/utils'
import { useLocation } from 'react-router-dom'
import { getColumns, getProperties, priceApplyReportsTabs } from './config'
import { getParamsTime, } from '@/views/finance/price-apply/config'
import { HistoryState } from './interface'
import { IResponseData } from '@/interface/api'
import { approvalMonitoringReportPageList, exportApprovalMonitoringReport, fullOrderTrackingReportExport, listByProcessKey, managerPriceDetailReportExport } from '@/api/report-center/price-apply-reports'
import { isNumber } from '@shared/deps/lodash'
import UsedQty from '@shared/src/views/price-apply/used-qtys'
import Style from '@shared/src/views/price-apply/style.module.scss'
import useCategoryOptions from '@/views/consult/consult-order/futures/hooks'
import { consultApprovalExport, consultExportNormal, consultExportWater, pageListForCommonMachineReport, pageListForWaterMachineReport, pageListMachineForApproval } from '@/api/report-center/consult'
import dayjs from '@shared/deps/dayjs'

export default function index() {
    const tableRef = useRef<TableRefProps>(null)
    const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>('CustomePageSize')

    const { state: HistoryState } = useLocation() as { state: HistoryState | null }

    const timeObject = ['applicationTime', 'startTime']
    const [cateOptions] = useCategoryOptions()

    const getParamsTimeObject = useMemoizedFn((key, values) => {
        const val = deepCopy(values)
        timeObject.map((i: string) => {
            if (val[i]) {
                val[`${i}From`] = getParamsTime(val[i][0])
                val[`${i}To`] = getParamsTime(val[i][1], true)
                delete val[i]
            }
        })
        if (key === 'common-machine') {
            val.rule ? val.unusedQtyRule = val.rule : null
            isNumber(val.num) ? val.unusedQty = val.num : null
            delete val.rule
            delete val.num
        }
        val.categoryIds = val.categoryIds?.map((i: any) => {
            return i[i.length - 1]
        })
        val.createdTimeStart = val?.consultTime?.[0] ? dayjs(val?.consultTime?.[0]).valueOf() : void 0
        val.createdTimeEnd = val?.consultTime?.[1] ? dayjs(val?.consultTime?.[1]).valueOf() : void 0
        return val
    })

    const priceReport: Record<string, (data: object) => Promise<IResponseData<any>>> = {
        'common-machine': pageListForCommonMachineReport,
        'water-machine': pageListForWaterMachineReport,
        'futures-consult': pageListMachineForApproval,
    }

    const onRequest = useMemoizedFn((key, values) => {
        const params = getParamsTimeObject(key, values)
        return new Promise<Partial<{}>>((resolve, reject) => {
            priceReport[key]?.(params)
                .then(({ data }) => {
                    setCustomePageSize(data?.size)
                    if (key === 'futures-consult') {
                        const getData = data?.records?.map((item: { progressInfoList?: Array<{ progressId: number; time: number }> }) => {
                            const progressIdList = item.progressInfoList?.reduce((acc, curr) => {
                                acc[`price_approval_${curr.progressId}`] = curr.time
                                return acc
                            }, {} as Record<string, number>) ?? {}

                            return {
                                ...item,
                                ...progressIdList
                            }
                        })
                        resolve({
                            ...data,
                            records: getData
                        })
                    } else {
                        resolve(data)
                    }
                })
                .catch(reject)
        })
    })

    const [columns, setColumns] = useState<any>()

    const [exportLoading, setExportLoading] = useSetState<Record<string, boolean>>({
        'common-machine': false,
        'water-machine': false,
        'futures-consult': false,
    })

    const getExport: Record<string, (data: object) => Promise<IResponseData<any>>> = {
        'common-machine': consultExportNormal,
        'water-machine': consultExportWater,
        'futures-consult': consultApprovalExport,
    }

    const ExportFn = (tabKey: string) => {
        const params = getParamsTimeObject(tabKey, HistoryState?.tab?.[tabKey]?.params)
        getExport?.[tabKey](params)
            .then((res: any) => {
                const { data, headers } = res
                console.log(headers?.['content-disposition']);

                // const name = '货期咨询单报表-' + priceApplyReportsTabs?.find(v => v.key == tabKey)?.label + dayjs().format('YYYYMMDDHHmmss') + '.xlsx'
                const name = decodeURIComponent(headers?.['content-disposition']?.split("filename*=UTF-8''")?.[1] ?? '')
                downloadFileFromStream(data, name)
                setTimeout(() => {
                    setExportLoading({ [tabKey]: false })
                }, 1500)
            })
            .catch(() => setExportLoading({ [tabKey]: false }))
    }

    const actionsOperate = (key: string) => {

        return (
            <Space size={16}>
                {getBtnJurisdiction(`/report-center/consult-report/${key}/export`) ? (
                    <Button
                        type="primary"
                        loading={exportLoading[key] ?? false}
                        onClick={() => {
                            setExportLoading({ [key]: true })
                            ExportFn(key)
                        }}
                    >
                        导出
                    </Button>
                ) : (
                    <></>
                )}
            </Space>
        )
    }

    const tabs: Partial<TabsProps> = useMemo(() => {
        const tabItems = priceApplyReportsTabs.filter((i, index) => getBtnJurisdiction(`/report-center/consult-report/${i.key}`))
        console.log(tabItems);

        return {
            items: tabItems.map(item => {
                return {
                    ...item,
                    ref: tableRef,
                    query: {
                        properties: getProperties(item.key, cateOptions),
                        widgets: { UsedQty }
                    },
                    virtual: false,
                    columns: item.key === 'futures-consult' ? columns : getColumns(item.key),
                    onRequest: values => onRequest(item.key, values),
                    actions: actionsOperate(item.key),
                }
            })
        }
    }, [HistoryState, exportLoading, columns])

    useEffect(() => {
        const list = getColumns('futures-consult')
        listByProcessKey('consult_order_delivery').then((res) => {
            const TableColumns = res.data?.map((i: { progressName: string, id: number }) => {
                return {
                    dataIndex: 'price_approval_' + i.id,
                    title: i.progressName + '时长(小时)',
                    width: (i.progressName?.length * 15) + 92,
                    align: 'right',
                    render: (text: number) => isNumber(text) ? text : '--'
                }
            })
            setColumns(list.concat(TableColumns))
        })

    }, [])
    return <div className={Style['price-apply-reports']}>
        <TableRender tabs={tabs} />
    </div>
}
