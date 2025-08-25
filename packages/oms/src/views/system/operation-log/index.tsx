
import TableRender, { TableRefProps, TableContext, TabsProps } from '@/components/table-render'
import { useMemo, useRef } from '@shared/deps/react'
import { columnsList, logSchema, systemTabs } from './config'
import { IOperationLogItem, IState } from './interface'
import { getPage } from '@/api/system/operation-log'
import dayjs from '@shared/deps/dayjs'

export default () => {
    const tabsRef = useRef<TableRefProps>(null)
    
    const tabs: Partial<TabsProps> = useMemo(() => {
        return {
            items: systemTabs.map(item => {
                return {
                    ...item,
                    query: {
                        properties: logSchema(item.key)
                    },
                    columns: columnsList(item.key),
                    onRequest: values => onRequest(item.key, values)
                }
            })
        }
    }, [])

    const onRequest = (key: string, values: Partial<IState>) => {
        console.log(key, 'keyyy');
        console.log(values, 'valuse');
        
        return new Promise<{ records: Partial<IOperationLogItem>[]; total: number }>((resolve, reject) => {
            // const {} = values
            const params = {
                ...values,
                // key传menu，1-订货平台 2-订单管理系统
                menu: key,
                operationTimeFrom: values?.operationTime?.[0] && dayjs(
                    new Date(dayjs(new Date(values?.operationTime[0])).format('YYYY-MM-DD ') + '00:00:00')
                ).format('x'),
                operationTimeTo: values?.operationTime?.[1] && dayjs(
                    new Date(dayjs(new Date(values?.operationTime[1])).format('YYYY-MM-DD ') + '23:59:59')
                ).format('x')
            }
            // resolve({ records: [{
            //     id:1
            // }], total: 1 })
            getPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
        })
    }
    return <>
        <TableRender
            type='tab'
            tabs={tabs}
            ref={tabsRef}
        />
    </>
}