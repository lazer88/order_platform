import useLocation from '@/hooks/use-location'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import React, { useMemo, useRef } from '@shared/deps/react'
import * as standard from './config'
import { useSetState } from '@shared/deps/ahooks'
import { State } from './interface'
import { Tabs } from '@shared/deps/antd'
import { getBtnJurisdiction, ReactBus } from '@/utils/common'
import { PRODUCE_TASK_PERMISSION, MAINTENANCE_PERMISSION, ASSIGNBASE_PERMISSION } from './config'
import ProductTask from './produceTask'
import NoPermission from '@/components/no-permission'
import Maintenance from './maintenance'

import Assignbase from './assignbase'
import styles from './index.module.scss'
interface HistoryState {
    tabKey: string
    id?: number
}
export default function index() {
    const standardRef = useRef<TableRefProps>(null)
    const [state, setState] = useSetState<Partial<State>>({})
    const { state: HistoryState } = useLocation() as { state: HistoryState | null }

    const batchSubmit = () => {
        console.log('批量提交');

    }
    const busTabs = useMemo(() => {
        return [
            ...(getBtnJurisdiction(PRODUCE_TASK_PERMISSION.PRODUCETASK)
                ? [
                    {
                        label: '生产任务',
                        key: 'productTask',
                        children: <ProductTask tabKeyName="productTask" />
                    }
                ]
                : []),
            ...(getBtnJurisdiction(MAINTENANCE_PERMISSION.MAINTENANCE)
                ? [
                    {
                        label: '返包维护',
                        key: 'maintenance',
                        children: <Maintenance />
                    }
                ]
                : []),
            ...(getBtnJurisdiction(ASSIGNBASE_PERMISSION.ASSIGNBASE)
                ? [
                    {
                        label: '指派基地',
                        key: 'assignbase',
                        children: <Assignbase />
                    }
                ]
                : [])
        ]
    }, [])
    return (
        busTabs?.length ?
            <Tabs className={styles['produce-center']} items={busTabs} defaultActiveKey={HistoryState?.tabKey} onChange={e => {
                console.log(e, HistoryState);
                ReactBus.$emit('update-sub-menu', {
                    ...HistoryState,
                    tabKey: e
                })
            }
            } ></Tabs> : <NoPermission></NoPermission>
    )
}
