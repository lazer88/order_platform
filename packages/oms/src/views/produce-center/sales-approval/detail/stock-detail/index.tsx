import TitleBar from '@/components/title-bar'
import { Table } from '@shared/deps/antd'
import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { getStockColumns, stockColumns, supportingColumns } from './config'
import { MatchingAndSingleStockInfo, StockInfo } from '../interface'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { ColumnsType } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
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
    const [stockInfo, setStockInfo] = useState<Partial<StockInfo>>()
    const [matchingAndSingleStockInfo, setMatchingAndSingleStockInfo] = useState<Partial<MatchingAndSingleStockInfo>>()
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
        setStockInfo(res.data)
        setMatchingAndSingleStockInfo(res2.data)
    })
    const { wareColumns, wareData } = useMemo(() => {
        if (stockInfo) {
            let obj: Record<string, number> = {}
            let columns: Record<string, (number | string | ((val: any) => JSX.Element))>[] = []
            stockInfo?.wareHouseVOList?.map(v => {
                columns.push({
                    title: dict?.order_warehouse_info?.[v.warehouseCode]!,
                    dataIndex: v.warehouseCode,
                    align: 'right',
                    render: v.erpSellableStockQuantity > 0 ? (val: any) => <span onClick={() => getStokcDetail(v.warehouseCode)} style={{ color: '#503FA6', cursor: 'pointer' }}>{v.erpSellableStockQuantity?.toLocaleString()}</span> : (val) => <span style={{ color: '#503FA6' }}>{v.erpSellableStockQuantity?.toLocaleString()}</span>
                })
                obj[v.warehouseCode] = v.erpSellableStockQuantity
            })
            return { wareColumns: columns, wareData: [obj] }
        } else {
            return { wareColumns: [], wareData: [] }
        }
    }, [stockInfo])
    console.log(matchingAndSingleStockInfo);

    const matchingAndSingleData = useMemo(() => {
        let data: { columns: ColumnsType<any>, list: any, singleModel: string }[] = []
        if (matchingAndSingleStockInfo?.isEntiretyMachineWithSingleMachine && matchingAndSingleStockInfo?.singleErpSellableStockVOList?.length) {
            matchingAndSingleStockInfo?.singleErpSellableStockVOList?.map(v => {
                let obj: Record<string, number> = {}
                let columns: Record<string, (number | string | ((val: any) => JSX.Element))>[] = []
                v.wareHouseVOList?.map(val => {
                    columns.push({
                        title: dict?.order_warehouse_info?.[val.warehouseCode]!,
                        dataIndex: val.warehouseCode,
                        align: 'right',
                        render: val.erpSellableStockQuantity > 0 ? (item: any) => <span onClick={() => getStokcDetail(val.warehouseCode, v.singleCode)} style={{ color: '#503FA6', cursor: 'pointer' }}>{val.erpSellableStockQuantity?.toLocaleString()}</span> : (item) => <span style={{ color: '#503FA6' }}>{val.erpSellableStockQuantity?.toLocaleString()}</span>
                    })
                    obj[val.warehouseCode] = val.erpSellableStockQuantity
                })
                data.push({ columns, list: [obj], singleModel: v?.singleModel })
            })
        }
        return data

    }, [matchingAndSingleStockInfo])
    console.log('matchingAndSingleData', matchingAndSingleData);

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
            <TitleBar label={'库存情况'}></TitleBar>
            <div style={{ marginBottom: '16px', fontSize: '14px', color: '#333' }}>
                <span style={{ color: '#9D9D9D', fontWeight: 'bold', }}>商品库存：</span>
                <span>{stockInfo?.erpSellableStockQuantityTotal}</span>
            </div>
            <Table columns={wareColumns ?? []} dataSource={wareData ?? []} pagination={false}></Table>

            {
                matchingAndSingleStockInfo?.isEntiretyMachineWithSingleMachine ? <div>

                    <TitleBar style={{ marginTop: '20px' }} label={'配套关系'}></TitleBar>
                    <Table columns={supportingColumns} dataSource={matchingAndSingleStockInfo?.matchingRelationVOList ?? []} pagination={false}></Table>
                    <TitleBar style={{ marginTop: '20px' }} label={'单机库存'}></TitleBar>
                    {
                        matchingAndSingleData?.length ? matchingAndSingleData?.map(v => {
                            return <>
                                <div style={{ marginBottom: '16px', fontSize: '14px', color: '#333' }}>
                                    <span style={{ color: '#9D9D9D', fontWeight: 'bold', }}>商品型号：</span>
                                    <span>{v.singleModel}</span>
                                </div>
                                <Table columns={v.columns} dataSource={v.list} pagination={false}></Table></>
                        }) : <Table columns={[]} dataSource={[]} pagination={false}></Table>
                    }

                </div> : <></>
            }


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
