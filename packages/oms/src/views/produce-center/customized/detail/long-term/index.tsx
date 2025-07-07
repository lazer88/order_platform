import TitleBar from '@/components/title-bar'
import { Table } from 'antd'
import React, { useEffect, useMemo, useState } from 'react'
import { getStockColumns, stockColumns, supportingColumns } from './config'
import { MatchingAndSingleStockInfo, StockInfo } from '../interface'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { ColumnsType } from 'antd/lib/table'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getMatchingAndSingleStockById, getMatchingAndSingleStockInfo, getStockSummaryById, getSummaryInfo, getWarehouseStockDetail } from '@/api/produce-center/sales-approval'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
type Props = {
    id: number
    fromList?: boolean
}
const dict = await DictHandler(
    'order_warehouse_info,commodity_attribute',
    {
        structure: ObjectMapStructure
    }
)
export default function index(props: Props) {
    let { id, fromList } = props
    const [modal_obj, setModal_obj] = useSetState<ModalState>({
        title: '操作确认',
        open: false,
        loading: false,
        tips: false,
        contTxt: undefined,
        children: <></>
    })
    useEffect(() => {
        getStockInfo(id)
    }, [])
    const getStockInfo = useMemoizedFn(async (id: number) => {
        let res = fromList ? await getStockSummaryById({ productionTaskId: id }) : await getSummaryInfo({ productionTaskId: id })
        let res2 = fromList ? await getMatchingAndSingleStockById({ productionTaskId: id }) : await getMatchingAndSingleStockInfo({ productionTaskId: id })

    })


    const getStokcDetail = useMemoizedFn(async (warehouseCode: string, singleCode?: string) => {
        console.log(warehouseCode, singleCode);
        let res = await getWarehouseStockDetail({ productionTaskId: id, singleCode, warehouseCode })
        console.log(res);
        setModal_obj({
            title: singleCode ? '单机库存情况' : '基地库存情况',
            open: true,
            okButtonProps: { show: false },
            contTxt: {
                txt: <div><span style={{ color: '#9D9D9D', fontSize: '14px' }}>基地名称：</span> <span>{dict?.order_warehouse_info?.[warehouseCode]}</span></div>,
                columns: getStockColumns(),
                list: res?.data ? [res?.data] : []
            }
        })
    })

    return (
        <div >
            <TitleBar label={'附件'}></TitleBar>


            <ResultModal
                onCancel={() => {
                    setModal_obj({ open: false })
                }}
                closable
                width={600}
                footer={modal_obj.footer}
                {...modal_obj}
            >
                {modal_obj.children}
            </ResultModal>

        </div>
    )
}
