import modules from './index.module.scss'
import { message, Tabs } from 'antd'
import { useMemoizedFn, useSetState } from 'ahooks'
import { useCallback, useEffect, useState } from 'react'
import { BriefInfoType, PriceListType } from './interface'
import { associations, getContractInfo, getContractInfoDetails, getDetail, getModificationHistory, getPriceApplicationUsage, getPriceList, getProjectInfoByParam, getSummary } from '@/api/finance/price-apply'
import { formatTime } from '@/utils'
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
import { getPreApplyInfo } from '@/api/finance/pre-apply'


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
    // const [detailState, setDetailState] = useSetState<{ [key: string]: string }>({})
    // 项目信息
    const [projectDetailState, setProjectDetailState] = useState({})
    // 合同信息
    const [contractDetailState, setContractDetailState] = useState({})
    // 合同履约条款
    const [contractTable, setContractTable] = useState<any>([])

    const [tabDatas, setTabDatas] = useState([])

    const initFn = async () => {
        setLoading(true)
        try {
            await getPreApplyInfo({ forecastQuotationId: state?.id ?? 0 }).then(async res => {
                setDetail({
                    ...res.data,
                    // 开始/结束时间
                    productLineValue: res.data.productLineValue ? dict.commodity_product_line_value[res.data.productLineValue] : '--',
                    endTime: res.data.startTime ? formatTime(res.data.endTime) : '--',
                    startTime: res.data.startTime ? formatTime(res.data.startTime) : '--',
                })
                if (res.data.approvalPass) {// 使用情况
                    await getPriceApplicationUsage(state?.id).then(({ data }) => {
                        setTabDatas(data)
                    })
                }
                if (res.data.projectId) {  // 项目信息
                    await getProjectInfoByParam({ id: res.data.projectId }).then((ress) => {
                        associations(state?.id ?? 0).then((res_a) => {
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
            // 价格清单
            await getPriceList(state?.id ?? 0).then(({ data }) => {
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
            await getModificationHistory(state?.id ?? 0).then(({ data }) => {
                setRecordData(data)
            })
            setLoading(false)
        } catch (error: unknown) {
            setLoading(false)
            const err = error as { msg: string }
            err.msg && message.error(err.msg)
        }


    }

    const itemsTabs = useCallback(() => {
        const list = [
            {
                key: '1',
                label: '预报清单',
                children: <PriceList
                    dict={dict}
                    detail={detail}
                    rowSelect={rowSelect}
                    querySelect={querySelect}
                    setQuerySelect={setQuerySelect}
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
            children: <ExecutionArea recordData={[
                { id: 1, area: '华北地区', customerName: '张三' },
                { id: 2, area: '华南地区', customerName: '李四' },
                { id: 3, area: '华东地区', customerName: '王五' }

            ]} detailState={detail} dict={dict} />
            // children: <ExecutionArea recordData={tabDatas} detailState={detail}  dict={dict} />
        }
        const list_F = {
            key: '8',
            label: '变更记录',
            children: <ChangeApplyRecord detail={detail} dict={dict} />
        }
        if (detail.projectId) {
            list.push(list_C)
        }
        if (detail.contractId || detail.contractOption) {
            list.push(list_D)
        }
        if (detail.approvalPass) {
            list.push(list_B)
        }
        if ([2].includes(detail?.sceneType)) {
            list.push(list_E)
        }
        if (detail.approvalPass) {
            list.push(list_F)
        }
        return list
    }, [loading, detail, recordData, rowSelect, dict])
    useEffect(() => {
        console.log(dict);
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