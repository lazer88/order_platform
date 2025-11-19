import { useEffect, useRef, useState } from '@shared/deps/react'
import { Tabs, message } from '@shared/deps/antd'
import { downloadFileFromStream } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { State, formInputList, getColumns } from './const'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import useCategoryOptions from '@/views/consult/consult-order/futures/hooks'
import { pageListForTechApproval, exportReportForTechApproval } from '@/api/report-center/technology'


export default function Index() {
    const tableForm = useRef<TableRefProps>(null)
    const [cateOptions] = useCategoryOptions()
    const [columns, setColumns] = useState<any>()
    const [state, setState] = useSetState<Partial<State>>({
        loading: false,
        total: 0
    })
    const onRequest = useMemoizedFn(async params => {
        return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
            const { applicationTime, categoryIds, ...rest } = params
            const [applicationTimeStart, applicationTimeEnd] = applicationTime ?? []

            const newParams = {
                ...rest,
                categoryIdList: categoryIds?.map((i: any) => {
                    return i[i.length - 1]
                }),
                ...(applicationTimeStart
                    ? { applicationTimeFrom: new Date(dayjs(applicationTimeStart).format('YYYY-MM-DD') + ' 00:00:00').getTime() }
                    : {}),
                ...(applicationTimeEnd ? { applicationTimeTo: new Date(dayjs(applicationTimeEnd).format('YYYY-MM-DD') + ' 23:59:59').getTime() } : {}),
                statusList: [90]

            }
            setState({ loading: true })
            pageListForTechApproval(newParams)
                .then(({ data }) => {
                    const getData = data?.records?.map((item: { progressInfoList?: Array<{ progressId: number; time: number; rejectNum: number }> }) => {
                        const progressIdList = item.progressInfoList?.reduce((acc, curr) => {
                            acc[`price_approval_${curr.progressId}`] = curr.time
                            acc[`reject_num_${curr.progressId}`] = curr.rejectNum
                            return acc
                        }, {} as Record<string, number>) ?? {}

                        return {
                            ...item,
                            ...progressIdList
                        }
                    })
                    console.log(getData);
                    
                    setState({ total: data.total })

                    resolve({ ...data, records: getData })
                })
                .catch(reject)
                .finally(() => {
                    setState({ loading: false })
                })
        })
    })

    const onExport = () => {
        return new Promise<void>((resolve, reject) => {
            if (state.total) {
                setState({ loading: true })
                const formData = tableForm.current?.getParams()
                const { categoryIds, applicationTime, page, size, ...rest } = formData
                const [applicationTimeStart, applicationTimeEnd] = applicationTime ?? []
                const newParams = {
                    ...rest,
                    categoryIdList: categoryIds?.map((i: any) => {
                        return i[i.length - 1]
                    }),
                    ...(applicationTimeStart
                        ? { applicationTimeFrom: new Date(dayjs(applicationTimeStart).format('YYYY-MM-DD') + ' 00:00:00').getTime() }
                        : {}),
                    ...(applicationTimeEnd ? { applicationTimeTo: new Date(dayjs(applicationTimeEnd).format('YYYY-MM-DD') + ' 23:59:59').getTime() } : {}),
                }
                exportReportForTechApproval(newParams)
                    .then(res => {
                        const { data, headers } = res
                        const name = decodeURIComponent(headers?.['content-disposition']?.split("filename*=UTF-8''")?.[1] ?? '')
                        downloadFileFromStream(data, name)
                        setTimeout(() => {
                            setState({ loading: false })
                        }, 1500)
                    })
                    .catch(() => {
                        setState({ loading: false })
                        reject()
                    })
            } else {
                message.error('暂无可导出数据')
                reject()
            }
        })
    }
    useEffect(() => {
        const list = getColumns()
        // listByProcessKey('consult_order_erlei_submit').then((res) => {
        //     const TableColumns = res.data?.map((i: { progressName: string, id: number }) => {
        //         return {
        //             dataIndex: 'price_approval_' + i.id,
        //             title: i.progressName + '(小时)',
        //             width: (i.progressName?.length * 15) + 92,
        //             align: 'right',
        //             render: (text: number) => isNumber(text) ? text : '--'
        //         }
        //     })
        //     setColumns(list.concat(TableColumns))
        // })
        setColumns(list)

    }, [])

    return (
        <>
            <TableRender
                tableId="secondConsult"
                ref={tableForm}
                query={{ properties: formInputList(cateOptions) }}
                actions={[
                    {
                        src: `/report-center/technical-report/export`,
                        type: 'primary',
                        loading: state.loading,
                        onClick: () => onExport(),
                        text: '导出'
                    }
                ]}
                scroll={{ x: 1600 }}
                columns={columns}
                rowKey={record => JSON.stringify(record)}
                onRequest={onRequest}
            />
        </>
    )
}
