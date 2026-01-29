import modules from './index.module.scss'
import { message, Tabs } from 'antd'
import { useMemoizedFn, useSetState } from 'ahooks'
import { useCallback, useEffect, useState } from 'react'
import { PriceListType } from './interface'
import { getContractInfo, getContractInfoDetails, getProjectInfoByParam } from '@/api/finance/price-apply'
import { formatTime, getBtnJurisdiction } from '@/utils/common'
import { dict } from './config'
import BriefInfo from './components/brief-info'
import PriceList from './components/preapply-list'
import { useLocation } from 'react-router-dom'
import ModifyRecord from './components/modify-record'
import DetailInfo from './components/detail-info'
import ProjectInfo from './components/project-info'
import ContractInfo from './components/contract-info'
import UsageInfo from './components/usage-record'
import ExecutionArea from './components/execution-area'
import ChangeApplyRecord from './components/change-apply-record'
import { getAssociatedProjects, getDetail, getModificationHistory, getPreApplyInfo, getPriceCatalog, getUsage } from '@/api/finance/forecast/pre-apply'
import { lodashToFixed } from '@/views/finance/price-apply/components/const'
import AdjustPriceRecord from './components/adjust-price-record'


export default () => {
    const { state } = useLocation()

    const [detail, setDetail] = useState<any>({})
    const [rowSelect, setRowSelect] = useState<PriceListType[]>([])
    const [querySelect, setQuerySelect] = useState<{ showQuery: boolean, rowList: PriceListType[] }>({
        showQuery: false,
        rowList: []
    })
    const [loading, setLoading] = useState(false)

    const [recordData, setRecordData] = useState([])
    // 项目信息
    const [projectDetailState, setProjectDetailState] = useState({})
    // 合同信息
    const [contractDetailState, setContractDetailState] = useState({})
    // 合同履约条款
    const [contractTable, setContractTable] = useState<any>([])

    const [tabDatas, setTabDatas] = useState([])

    const initFn = async () => {
        setLoading(true)
        const ID = { forecastQuotationId: state?.id ?? 0 }
        try {
            await getPreApplyInfo(ID).then(async res => {
                // 详细信息
                await getDetail(ID).then(({ data }) => {
                    setDetail({
                        ...data,
                        ...res.data,
                        // 开始/结束时间
                        productLineValue: res.data.productLineValue ? dict?.commodity_product_line_value?.[res.data.productLineValue] : '--',
                        endTime: res.data.startTime ? formatTime(res.data.endTime) : '--',
                        startTime: res.data.startTime ? formatTime(res.data.startTime) : '--',
                        sceneType: data?.sceneType || '',
                        priceSceneType: res?.data?.sceneType || '',
                        applicationReason: data?.applicationReason || '',
                    })
                })
                if (res.data.isApprovalPass) {// 使用情况
                    await getUsage(ID).then(({ data }) => {
                        setTabDatas(data)
                    })
                }
                if (res.data.projectId) {  // 项目信息
                    await getProjectInfoByParam({ id: res.data.projectId }).then((ress) => {
                        getAssociatedProjects(ID).then((res_a) => {
                            setProjectDetailState({
                                ...ress.data,
                                ...res_a.data,
                            })
                        })
                    })
                }
                if (res.data.contractId) {  // 合同信息
                    await getContractInfo(res.data.contractId).then((ress) => {
                        setContractDetailState(ress.data)
                    })
                    await getContractInfoDetails(res.data.contractId).then((ress) => {
                        setContractTable(ress.data.performanceClauseList ?? [])
                    })
                }
            })
            // 预报清单
            await getPriceCatalog(ID).then(({ data }) => {
                setRowSelect(data?.map((i: any) => {
                    return {
                        ...i,
                        key: i.id,
                        orderInfoId: i.orderLineId ?? null,
                        orderInfoCode: i.orderCode ?? null,
                        policyPriceId: i.commodityPriceId ?? '',
                        policyPriceName: i.commodityPriceName ?? '',
                        availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
                        numConfig: i.limited ?? '',
                        estimatedPrice: i.estimatedUnitPrice,
                        priceType: 'get',
                    }
                }))
            })
            // 修改记录
            await getModificationHistory(ID).then(({ data }) => {
                setRecordData(data)
            })
            setLoading(false)
        } catch (error: unknown) {
            setLoading(false)
            const err = error as { msg: string }
            err.msg && message.error(err.msg)
        }
    }

    const updatePriceList = useMemoizedFn(() => {
        setLoading(true)
        getPriceCatalog({ forecastQuotationId: state?.id ?? 0 })
            .then(({ data }) => {
                setRowSelect(
                    data?.map((i: any) => {
                        return {
                            ...i,
                            totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
                            totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
                            key: i.id,
                            orderInfoId: i.orderId ?? null,
                            orderInfoCode: i.orderCode ?? null,
                            policyPriceId: i.commodityPriceId ?? '',
                            policyPriceName: i.commodityPriceName ?? '',
                            availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
                            numConfig: i.limited ?? '',
                            estimatedPrice: i.estimatedUnitPrice
                        }
                    })
                )
            })
            .finally(() => setLoading(false))
    })

    const itemsTabs = useCallback(() => {
        const list = [
            {
                key: '1',
                label: '预报清单',
                children: <PriceList
                    type='view'
                    dict={dict}
                    detail={detail}
                    rowSelect={rowSelect}
                    querySelect={querySelect}
                    setQuerySelect={setQuerySelect}
                    updatePriceList={updatePriceList}
                    loading={loading}
                />
            },
            {
                key: '2',
                label: '修改记录',
                children: <ModifyRecord recordData={recordData} dict={dict} />
            },
            {
                key: '3',
                label: '详细信息',
                children: <DetailInfo detailState={detail} dict={dict} />
            }
        ]
        const list_B = {
            key: '4',
            label: '使用情况',
            children: <UsageInfo recordData={tabDatas} detailState={detail} dict={dict} />
        }
        const list_C = {
            key: '5',
            label: '项目信息',
            children: <ProjectInfo detailState={projectDetailState} dict={dict} />
        }
        const list_D = {
            key: '6',
            label: '合同信息',
            children: (
                <ContractInfo
                    detail={detail}
                    detailState={contractDetailState}
                    contractTable={contractTable}
                    dict={dict}
                />
            )
        }
        const list_E = {
            key: '7',
            label: '执行区域',
            children: <ExecutionArea detailState={detail} dict={dict} />
        }
        const list_F = {
            key: '8',
            label: '调价记录',
            children: <AdjustPriceRecord hisPriceId={state?.id} />
        }
        const list_G = {
            key: '9',
            label: '变更记录',
            children: <ChangeApplyRecord detail={detail} dict={dict} />
        }
        if (detail.projectId) {
            list.push(list_C)
        }
        if ([1, 3].includes(detail?.sceneType)) {
            list.push(list_D)
        }
        if (detail.isApprovalPass) {
            list.push(list_B)
        }
        if ([2].includes(detail?.sceneType)) {
            list.push(list_E)
        }
        if (getBtnJurisdiction(`/finance/pre-apply-management/pre-apply/view`) && getBtnJurisdiction(`/finance/pre-apply-management/pre-apply/adjust-price-records`)) {
            list.push(list_F)
        }
        if (detail.isApprovalPass) {
            list.push(list_G)
        }
        return list
    }, [loading, detail, recordData, rowSelect, dict, querySelect])

    useEffect(() => {
        // 获取数据
        initFn()

    }, [])
    return <>
        <BriefInfo
            briefInfo={detail}
        />
        <div className={modules['details-content']}>
            <Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
        </div>
    </>
}