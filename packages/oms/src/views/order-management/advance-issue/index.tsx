import React, { useRef } from '@shared/deps/react'
import TableRender, { TableRefProps } from '@/components/table-render'
import { properties, columns, pagination } from './config'
import { Columns } from './interface'
import { getApplicationPage } from '@/api/order-management/less-than-truckload'

const Index: React.FC = () => {
    const form = useRef<TableRefProps>(null)

    const onRequest = (values: Partial<{ date: string[] }>) => {
        return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
            const { date: createdTime, ...rest } = values
            const [timeStart, timeEnd] = createdTime ?? []
            const params = {
                ...rest,
                createTimeStart: timeStart ? new Date(timeStart) : null,
                createTimeEnd: timeEnd ? new Date(timeEnd) : null
            }
            getApplicationPage(params)
                .then(({ data }) => {
                    resolve(data)
                })
                .catch(reject)
        })
    }

    return (
        <TableRender id='advance' ref={form} query={{ properties }} columns={columns} scroll={{ x: 2500 }} onRequest={onRequest} />
    )
}

export default Index
