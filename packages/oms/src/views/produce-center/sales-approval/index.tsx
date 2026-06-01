import useLocation from '@/hooks/use-location'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import React, { useMemo, useRef } from '@shared/deps/react'
import * as standard from './config'
import { useSetState } from '@shared/deps/ahooks'
import { State } from './interface'
import { Tabs } from '@shared/deps/antd'
import { getBtnJurisdiction, ReactBus } from '@/utils/common'
import { NO_STANDARD_SALES_APPROVAL_PERMISSION, STANDARD_SALES_APPROVAL_PERMISSION } from './config'
import StandardOrder from './standard-order'
import NostandardOrder from './nostandard-order'

import NoPermission from '@/components/no-permission'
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
            ...(getBtnJurisdiction(STANDARD_SALES_APPROVAL_PERMISSION.STANDARD_ORDER!)
                ? [
                    {
                        label: '标准订单',
                        key: 'standardOrder',
                        children: <StandardOrder />
                    }
                ]
                : []),
            ...(getBtnJurisdiction(NO_STANDARD_SALES_APPROVAL_PERMISSION.NOSTANDARD_ORDER!)
                ? [
                    {
                        label: '非标订单',
                        key: 'noStandardOrder',
                        children: <NostandardOrder />
                    }
                ]
                : [])
        ]
    }, [])
    return (busTabs?.length ?
        <Tabs items={busTabs} className={styles['produce-center']} defaultActiveKey={HistoryState?.tabKey} onChange={e => {
            console.log(e, HistoryState);
            ReactBus.$emit('update-sub-menu', {
                ...HistoryState,
                tabKey: e
            })
        }
        }></Tabs > : <NoPermission></NoPermission>
    )
}
