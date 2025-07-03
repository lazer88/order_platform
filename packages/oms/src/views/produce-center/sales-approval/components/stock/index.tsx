import { getMatchingAndSingleStockById, getStockSummaryById } from '@/api/produce-center/sales-approval'
import DrawerView from '@/components/drawer'
import TitleBar from '@/components/title-bar'
import { useBoolean } from '@/hooks'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { SetState } from 'ahooks/lib/useSetState'
import { Button, Drawer, Space, Spin, Table } from '@shared/deps/antd'
import React, { useEffect, useState } from '@shared/deps/react'
import { MatchingAndSingleStockInfo, StockInfo } from '../../detail/interface'
import StockDetail from '../../detail/stock-detail'
import styles from './index.module.scss'
import ScrollBar from '@/components/scroll-bar'
import NoData from '@/components/no-data'
type Props = {
    stockOpen: { id: number, open: boolean, machineType: number }
    setStockOpen: SetState<{
        open: boolean;
        id: number;
    }>
}
export default function index(props: Props) {
    const { stockOpen, setStockOpen } = props
    const [pageLoading, setPageLoading] = useBoolean(false)

    // const [stockInfo, setStockInfo] = useState<Partial<StockInfo>>()
    // const [matchingAndSingleStockInfo, setMatchingAndSingleStockInfo] = useState<Partial<MatchingAndSingleStockInfo>>()

    // useEffect(() => {
    //     if (stockOpen.open) {
    //         getStockInfo()
    //     }
    // }, [stockOpen.open])
    // const getStockInfo = useMemoizedFn(async () => {
    //     let res = await getStockSummaryById({ productionTaskId: stockOpen.id })
    //     let res2 = await getMatchingAndSingleStockById({ productionTaskId: stockOpen.id })
    //     console.log(res);
    //     setStockInfo(res.data)
    //     setMatchingAndSingleStockInfo(res2.data)
    // })

    return (
        <div>
            <Drawer
                width={stockOpen.machineType == 2 ? 820 : 1250}
                title={'库存&排产情况'}
                bodyStyle={{ padding: '0 16px' }}
                footer={
                    <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button type="primary" ghost onClick={() => setStockOpen({ open: false })} >
                            取消
                        </Button>
                    </Space>
                }
                open={stockOpen.open}
                onClose={() => setStockOpen({ open: false })}>

                {/* <TitleBar label={'库存情况'}></TitleBar>
                <div>商品库存：1000</div>
                <Table ></Table>
                <TitleBar label={'排产情况'}></TitleBar>
                <div>已排未完：1000</div>
                <Table ></Table>
                <TitleBar label={'生产情况'}></TitleBar>
                <Table ></Table> */}
                {
                    stockOpen.open ? stockOpen.machineType == 2 ? <StockDetail id={stockOpen.id} fromList={true}></StockDetail> :
                        <div className={styles.formDom}>
                            <div style={{ marginRight: '5px', borderRight: '1px solid #ECEBF0' }}>
                                <ScrollBar style={{ height: `100%` }}>
                                    <Spin spinning={pageLoading}>
                                        <StockDetail id={stockOpen.id} fromList={true}></StockDetail>
                                    </Spin>
                                </ScrollBar>
                            </div>
                            <div style={{ paddingLeft: '5px' }}>
                                <ScrollBar style={{ height: `100%` }}>
                                    <Spin spinning={pageLoading}>
                                        <TitleBar label={'排产情况'}></TitleBar>
                                        <NoData style={{ height: '300px' }}></NoData>
                                    </Spin>
                                </ScrollBar>
                            </div>

                        </div> : <></>

                }


            </Drawer>
        </div>

    )
}
