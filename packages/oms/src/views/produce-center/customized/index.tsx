import useLocation from '@/hooks/use-location'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
import React, { useMemo, useRef } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { Tabs } from "@shared/deps/antd"
import { getBtnJurisdiction, ReactBus } from '@/utils/common'
import MaterialBuy from './materialBuy'
import NoPermission from '@/components/no-permission'
import TechnologyDevelop from './technologyDevelop'

import { State } from './interface'
import { MATERIA_BUY_PERMISSION, TECHNOLOGY_DEVELOP_PERMISSION } from './config'
import styles from './index.module.scss'
interface HistoryState {
    tabKey: string
    id?: number
}
export default function index() {
    const standardRef = useRef<TableRefProps>(null)
    const [state, setState] = useSetState<Partial<State>>({})
    const { state: HistoryState } = useLocation() as { state: HistoryState | null }
    console.log('HistoryState', HistoryState);

    const batchSubmit = () => {
        console.log('批量提交');

    }
    const busTabs = useMemo(() => {
        return [
            ...(getBtnJurisdiction(TECHNOLOGY_DEVELOP_PERMISSION.TECHNOLOGY_DEVELOP)
                ? [
                    {
                        label: '技术开发',
                        key: 'technologyDev',
                        children: <TechnologyDevelop />
                    }
                ]
                : []),
            ...(getBtnJurisdiction(MATERIA_BUY_PERMISSION.MATERIA_BUY)
                ? [
                    {
                        label: '物料采购',
                        key: 'materialBuy',
                        children: <MaterialBuy />
                    }
                ]
                : [])
        ]
    }, [])
    return (
        busTabs?.length ?
            <Tabs items={busTabs} className={styles['produce-center']} defaultActiveKey={HistoryState?.tabKey} onChange={e => {
                console.log(e, HistoryState);
                ReactBus.$emit('update-sub-menu', {
                    ...HistoryState,
                    tabKey: e
                })
            }
            } ></Tabs> : <NoPermission></NoPermission>
    )
}
