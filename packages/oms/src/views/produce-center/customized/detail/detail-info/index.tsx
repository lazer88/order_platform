import { getTabDetailInfo } from '@/api/produce-center/sales-approval'
import TitleBar from '@/components/title-bar'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { FormDetail, FormDatasColumns } from '@/views/auth-management/common-components/form-detail'
import { useMemoizedFn } from 'ahooks'
// import { FormDatas, FormDatasColumns } from '@/views/order-management/delivery/components/order-info/approve/const'
import React, { useEffect, useMemo, useState } from 'react'
import { DetailInfo } from '../interface'
import { materialProcurementDetail, techDevDetail } from '@/api/produce-center/customized'
import { useLocation } from 'react-router-dom'
type Props = {
    id: number
}
const dict = await DictHandler(
    'commodity_machine_type,commodity_attribute',
    {
        structure: ObjectMapStructure
    }
)
export default function index(props: Props) {
    // const [datas, setDatas] = useState<any>([])
    const { state }: {
        state: {
            id: number, tabType: number
        }
    } = useLocation()
    const [detailInfo, setDetailInfo] = useState<Partial<DetailInfo>>()
    let { id } = props
    useEffect(() => {
        console.log('触发几次');

        if (id) {
            getDetailInfo(id)
        }
    }, [id])
    console.log(detailInfo);
    const getDetailInfo = useMemoizedFn(async (id: number) => {
        let apiFn = state?.tabType == 1 ? techDevDetail : materialProcurementDetail
        let res = await apiFn(id)
        // res.data.longTermDevCycle = 44
        // res.data.graphicAndTextDevCycle = 44
        // res.data.longTermProcurementCycle = 44
        // res.data.isBigMachineGroup = 1
        // res.data.compressorProcurementCycle = 44
        // res.data.shellProcurementCycle = 44
        // res.data.inverterProcurementCycle = 44
        // res.data.isCompressorStock = 0
        // console.log('gaogsgsadgsadg', res.data);
        setDetailInfo(res.data)
    })
    const orderColumns = () => {
        const invoiceColumns: FormDatasColumns = [
            {
                value: 'projectName',
                label: '项目名称：',
                span: 8,
            },
            { value: 'orderCode', label: '订单编号：', span: 8 },
            { value: 'orderLineCode', label: '订单行号：', span: 8 },
            { value: 'customerName', label: '客户名称：', span: 8 },
        ]
        return invoiceColumns
    }
    const productColumns = () => {
        const invoiceColumns: FormDatasColumns = [
            { value: 'commodityModel', label: '商品型号：', span: 8 },
            { value: 'commodityCode', label: '商品编码：', span: 8 },
            { value: 'productionCode', label: '生产用编码：', span: 8 },
            { value: 'categoryBig', label: '产品大类：', span: 8 },
            { value: 'series', label: '产品系列：', span: 8 },
            { value: 'machineType', label: '单机/整机：', span: 8, render: text => text ? dict?.commodity_machine_type?.[text] : '--' },
            { value: 'attribute', label: '是否标品：', span: 8, render: text => text ? dict?.commodity_attribute?.[text] : '--' },
            { value: 'isCustomize', label: '是否定制：', span: 8, render: text => text === 0 ? '非定制' : '定制' },
            { value: 'deliveryPeriod', label: '供货周期：', span: 8, render: text => text ? text + '天' : '--' },
            { value: 'specialInquiryNumber', label: '咨询单号：', span: 8 },
            { value: 'note', label: '商品备注：', span: 8 },
        ]
        return invoiceColumns
    }
    const timeColumns = () => {
        const invoiceColumns: FormDatasColumns = [
            { value: 'longTermDevCycle', label: '长线物料开发周期：', span: 8 },
            { value: 'graphicAndTextDevCycle', label: '图文明细开发周期：', span: 8 },
            {
                value: 'longTermProcurementCycle', label: '长线采购周期：', span: 8, render: (value, data) => {
                    if (data?.isBigMachineGroup === 0) {
                        return value
                    }
                }
            },
            ...detailInfo?.isBigMachineGroup === 1 ? [
                { value: '', label: '', render: (value: any) => true },
                { value: 'compressorProcurementCycle', label: '压缩机采购周期' },
                { value: 'shellProcurementCycle', label: '壳管采购周期' },
                { value: 'inverterProcurementCycle', label: '变频器采购周期' },
                { value: 'isCompressorStock', label: '压缩机是否有库存', render: (value?: number) => value === 1 ? '有' : value === 0 ? '无' : false },
                { value: 'compressorProductionDays', label: '压缩机生产天数' },
            ] : [],
            { value: 'wholeMachineProductionCycle', label: '生产周期：', span: 8 }
        ]
        return invoiceColumns
    }
    const showTimeDom = useMemo(() => {
        let { longTermDevCycle, graphicAndTextDevCycle, longTermProcurementCycle, compressorProcurementCycle, shellProcurementCycle, inverterProcurementCycle, isCompressorStock, compressorProductionDays, wholeMachineProductionCycle } = detailInfo ?? {}

        return longTermDevCycle || graphicAndTextDevCycle || longTermProcurementCycle || compressorProcurementCycle || shellProcurementCycle || inverterProcurementCycle || isCompressorStock || compressorProductionDays || wholeMachineProductionCycle
    }, [detailInfo])
    return (
        <div>
            <TitleBar label='订单信息'></TitleBar>
            <FormDetail columns={orderColumns()} labelStyle={{ width: '135px' }} datas={detailInfo} />
            <TitleBar label='商品信息'></TitleBar>
            <FormDetail columns={productColumns()} labelStyle={{ width: '135px' }} datas={detailInfo} />
            {
                showTimeDom ? <>
                    <TitleBar label='时间节点'></TitleBar>
                    <FormDetail columns={timeColumns()} labelStyle={{ width: '135px' }} datas={detailInfo} />
                </> : <></>

            }
        </div>
    )
}
