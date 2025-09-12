import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Space, Tabs } from '@shared/deps/antd'
import { downloadFileFromStream, eventBus, getBtnJurisdiction } from '@/utils'
import { useLocation } from 'react-router-dom'
import { getColumns, getParamsTime, getProperties, priceApplyReportsTabs } from './config'
import { HistoryState } from './interface'
import { IResponseData } from '@/interface/api'
import { priceDetailReportPageListForClient, clientPriceDetailReportExport } from '@/api/report-center/price-apply-reports'
import { deepCopy } from '@/utils/common'
import UsedQty from '@shared/src/views/price-apply/used-qtys'
import { isNumber } from '@shared/deps/lodash'
import Style from '@shared/src/views/price-apply/style.module.scss'

export default function index() {
    const tableRef = useRef<TableRefProps>(null)
    const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>('CustomePageSize')

    const { state: HistoryState } = useLocation() as { state: HistoryState | null }


    const timeObject = ['applicationTime', 'startTime']

    const getParamsTimeObject = useMemoizedFn((key, values) => {
        const val = deepCopy(values)
        timeObject.map((i: string) => {
            if (val[i]) {
                val[`${i}From`] = getParamsTime(val[i][0])
                val[`${i}To`] = getParamsTime(val[i][1], true)
                delete val[i]
            }
        })
        if (key === 'price-details') {
            val.rule ? val.unusedQtyRule = val.rule : null
            isNumber(val.num) ? val.unusedQty = val.num : null
            delete val.rule
            delete val.num
        }
        return val
    })

    const priceReport: Record<string, (data: object) => Promise<IResponseData<any>>> = {
        'price-details': priceDetailReportPageListForClient,
    }

    const onRequest = useMemoizedFn((key, values) => {
        const params = getParamsTimeObject(key, values)
        return new Promise<Partial<{}>>((resolve, reject) => {
            priceReport[key]?.(params)
                .then(({ data }) => {
                    setCustomePageSize(data?.size)
                    resolve(data)
                })
                .catch(reject)
        })
    })

    const [exportLoading, setExportLoading] = useSetState<Record<string, boolean>>({
        'price-details': false,
    })

    const getExport: Record<string, (data: object) => Promise<IResponseData<any>>> = {
        'price-details': clientPriceDetailReportExport,
    }

    const ExportFn = (tabKey: string) => {
        const params = getParamsTimeObject(tabKey, HistoryState?.tab?.[tabKey]?.params)
        getExport?.[tabKey](params)
            .then((res: any) => {
                const { data, headers } = res
                const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
                    'attachment; filename=',
                    ''
                )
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
                {getBtnJurisdiction(`/report-center/price-apply-reports/${key}/export`) ? (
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
        const tabItems = priceApplyReportsTabs.filter((i, index) => getBtnJurisdiction(`/report-center/price-apply-reports/${i.key}`))
        return {
            items: tabItems.map(item => {
                return {
                    ...item,
                    ref: tableRef,
                    query: {
                        properties: getProperties(item.key),
                        widgets: { UsedQty }
                    },
                    virtual: false,
                    columns: getColumns(item.key),
                    onRequest: values => onRequest(item.key, values),
                    actions: actionsOperate(item.key),
                }
            })
        }
    }, [HistoryState, exportLoading])

    useEffect(() => {
        if (HistoryState?.tabKey !== 'price-details') {
            // 单个tabs用,多个删除
            eventBus.$emit('update-sub-menu', { ...HistoryState, tabKey: 'price-details' })
        }
    }, [HistoryState])

    return <div className={Style['price-apply-reports']}>
        <TableRender tabs={tabs} />
    </div>
}
