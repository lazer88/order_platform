import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Form, Space, Table, Tabs, Tooltip } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { getOrderStatusColor } from '../components/const'
import modules from './index.module.scss'
import HeadForm from '@/components/header-form'
import { useState, useEffect, useRef, useMemo } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import DetailConf from '../components/detailConf'
import ShooseCommodity from '../components/shoose-commodity'
import ModifyRecord from '../components/modify-record'
import { associations, getContractInfo, getContractInfoDetails, getDetail, getModificationHistory, getPriceList, getProjectInfoByParam, getSummary, getPriceApplicationUsage, getSummaryEstimate, getPriceListEstimate, getModificationHistoryEstimate, getDetailEstimate, getAssociationsEstimate } from '@/api/finance/price-apply'
import { formatTime, getBtnJurisdiction, getDictDetails, showStringByLength } from '@/utils/common'
import ProjectInformation from "../components/project-information"
import ContractInformation from "../components/contract-information"
import ChangeApplyRecord from '@shared/src/views/price-apply/change-apply-record'
import ConstModules from '../components/const.module.scss'
import { PAItem } from '../components/interface'
import { detailsInfo, dict } from './const'
import { priceListFormHead } from '@shared/src/views/price-apply/config'
import { ExclamationCircleOutlined } from '@ant-design/icons'

export default () => {
    const { state } = useLocation()
    const navigate = useNavigate()
    const headFormRef = useRef<any>(null)

    // 产品线
    const [productType, setProductType] = useState('')
    // 选择商品
    const [rowSelect, setRowSelect] = useState<PAItem[]>([])
    const [chooseVisible, setChooseVisible] = useState<boolean>(false)

    const [summary, setSummary] = useState<any>({})

    // 项目信息
    const [projectDetailState, setProjectDetailState] = useState({})
    // 合同信息
    const [contractDetailState, setContractDetailState] = useState({})
    // 合同履约条款
    const [contractTable, setContractTable] = useState<any>([])

    const tabColumnsOne = useMemoizedFn(() => {
        const colList: any = {
            col_a: [
                {
                    title: '序号',
                    render: (text: string, record: any, index: number) => <>{index + 1}</>
                }
            ],
            col_b: [
                {
                    title: '关联订单',
                    dataIndex: 'associatedOrderCode',
                    render: (text: string) => text ? text : '--'
                }
            ],
            col_c: [
                {
                    title: '关联报价单',
                    dataIndex: 'associatedQuotationCode'
                }
            ],
            col_d: [
                {
                    title: '商品型号',
                    dataIndex: 'commodityModel',
                    render: (text: string) => text ? text : '--'
                },
                {
                    title: '商品编码',
                    dataIndex: 'commodityCode',
                    render: (text: string) => text ? text : '--'
                },
                {
                    title: '规格',
                    width: '170px',
                    render: (text: string, record: any) => {
                        const tit = record.propertyPairVOList?.map((i: { propertyName: string, value: string }, index: number) => {
                            return record.propertyPairVOList?.[index + 1] ? `${i.propertyName} : ${i.value},` : `${i.propertyName} : ${i.value}`
                        })
                        return record.propertyPairVOList?.length > 0 ? <Tooltip
                            placement="topLeft"
                            title={<div style={{ padding: '12px' }}>
                                <div>{record.displayName}</div>
                                <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                                <div>{tit}</div>
                            </div>} color="#fff" styles={{
                                root: { minWidth: '300px', maxWidth: '450px' },
                                body: { color: '#333' }
                            }}>
                            {record.displayName?.length > 12 ? `${record.displayName.slice(0, 12)}...` : record.displayName}
                        </Tooltip> : '--'
                    }
                },
                {
                    title: '生产用编码',
                    width: '170px',
                    dataIndex: 'productionCode',
                    render: (text: string, record: PAItem) => <span>
                        <span style={{ marginRight: '6px' }}>{text ? text : '--'}</span>
                        {
                            ['look', 'lookEstimatedPrice', 'officialPrice'].includes(state?.type ?? '')
                                && (record.productionScheduleCode && text && record.productionScheduleCode !== record.productionCode) ?
                                <span style={{ display: 'inline-block', width: '60px', color: '#F1761C' }}>
                                    <Tooltip
                                        open
                                        title={`原编码: ${record.productionScheduleCode}`}
                                        color="#ECECEC"
                                        classNames={{ root: modules.productionCodeTooltip, }}
                                        styles={{
                                            body: { color: '#333' },
                                        }}>
                                        <ExclamationCircleOutlined color='#F1761C' />
                                        <span style={{ marginLeft: '4px' }}>已变更</span>
                                    </Tooltip>
                                </span>
                                : null
                        }
                    </span>
                },
                {
                    title: '使用订单号',
                    dataIndex: 'orderInfoCode'
                },
                {
                    title: '订单类型',
                    dataIndex: 'orderType',
                    render: (text: string) => dict.order_type[text] ?? ''
                },
                {
                    title: '使用发货号',
                    dataIndex: 'orderDeliveryInfoCode',
                    render: (text: string) => (text ? text : '--')
                },
                {
                    title: '使用数量',
                    dataIndex: 'applicationQuantity',
                },
                {
                    title: '使用时间',
                    dataIndex: 'useTime',
                    render: (text: string) => text ? formatTime(text) : ''
                },
            ],
            col_e: []
        }
        return [
            ...colList.col_a,
            ...[2, 3].includes(summary.sceneType) ? colList.col_b : colList.col_e,
            ...[4].includes(summary.sceneType) ? colList.col_c : colList.col_e,
            ...colList.col_d,
        ]

    })

    const submits = useMemoizedFn((e: { [key: string]: string }) => {
        let list: PAItem[] = []

        if (!e.code && !e.model && !e.codes) {
            setUsageQuerySelect({ showQuery: false, rowList: [] })
        } else {
            list = tabDatas?.filter((i: any) => (e.model ? i.commodityModel.toLowerCase().includes(e.model.toLowerCase()) : true) && (e.code ? i.commodityCode.includes(e.code) : true) && (e.codes ? i.orderInfoCode.includes(e.codes) : true))
            setUsageQuerySelect({ showQuery: true, rowList: list })
        }
    })
    const resetParamss = useMemoizedFn(() => {
        headFormRef.current?.current.resetFields()
        setUsageQuerySelect({ showQuery: false, rowList: [] })
    })
    const [status, setStatus] = useState(0)
    const [tabDatas, setTabDatas] = useState([])
    const [recordData, setRecordData] = useState([])
    const [detailState, setDetailState] = useSetState<{ [key: string]: string }>({})
    const [querySelect, setQuerySelect] = useState<{ showQuery: boolean, rowList: PAItem[] }>({
        showQuery: false,
        rowList: []
    })
    const [usageQuerySelect, setUsageQuerySelect] = useState<{ showQuery: boolean, rowList: PAItem[] }>({
        showQuery: false,
        rowList: []
    })
    const itemsTabs = () => {
        const children_ShooseCommodity = useMemo(() => {
            return <ShooseCommodity
                dict={dict}
                setRowSelect={setRowSelect}
                rowSelect={rowSelect}
                setChooseVisible={setChooseVisible}
                status={status}
                querySelect={querySelect}
                setQuerySelect={setQuerySelect}
                detail={summary}
            />
        }, [rowSelect, status, querySelect, summary])
        const list = [
            {
                key: '1',
                label: '价格清单',
                children: (
                    <div>
                        {children_ShooseCommodity}
                    </div>
                )
            },
            {
                key: '2',
                label: '修改记录',
                children: <ModifyRecord recordData={recordData} dict={dict} />,

            },
            {
                key: '3',
                label: '详细信息',
                children: <DetailConf detailState={detailState} dict={dict} />
            },
        ]
        const list_B = {
            key: '4',
            label: '使用情况',
            children: (
                <div>
                    <HeadForm
                        schema={priceListFormHead(1)}
                        submit={(e: { [key: string]: string }) => {
                            submits(e)
                        }}
                        reset={() => resetParamss()}
                        hasDivider={false}
                        colon={false}
                        ref={headFormRef}
                    ></HeadForm>
                    <Table
                        columns={tabColumnsOne()}
                        dataSource={usageQuerySelect.showQuery ? usageQuerySelect.rowList : tabDatas}
                        scroll={{ x: 1500 }}
                        rowKey="id"
                        pagination={false}
                    ></Table>
                </div>
            )
        }
        const list_C = {
            key: '5',
            label: '项目信息',
            children: <ProjectInformation
                detailState={projectDetailState}
                dict={dict}
                fromType='price-apply-look' />
        }
        const list_D = {
            key: '6',
            label: '合同信息',
            children: <ContractInformation detail={summary} detailState={contractDetailState} contractTable={contractTable} dict={dict} />
        }
        const list_E = {
            key: '7',
            label: '变更记录',
            children: <ChangeApplyRecord detail={summary} dict={dict} />
        }
        if (summary.nature === 2) {
            list.splice(1, 1)
        }
        if ([70, 33, 68, 39].includes(status)) {
            list.push(list_B)
        }
        if (summary.projectId || summary.sceneType == 4) { // 项目价、合同生成价
            list.push(list_C)
        }
        if (summary.contractOption || summary.contractId) {
            list.push(list_D)
        }
        if (summary.nature === 1 && summary.sceneType == 4 && summary.approvalPass) {
            list.push(list_E)
        }
        return list
    }
    // [summary, recordData, detailState, rowSelect, status, projectDetailState, contractDetailState, contractTable, usageQuerySelect, tabDatas, querySelect])
    const getHeadBtn = useMemoizedFn(() => {
        const keys = {
            1: summary.naturePriceApplicationId && summary.nature === 1,
            2: summary.naturePriceApplicationId && summary.nature === 2,
            3: summary.hasAssociatedApproval && summary.nature === 1
        }
        const values = [
            { title: '查看预估价', to: 'look-estimated-price', type: 'lookEstimatedPrice', id: summary.naturePriceApplicationId },
            { title: '查看正式价', to: 'official-price', type: 'officialPrice', id: summary.naturePriceApplicationId },
            { title: '审批单', to: 'approve', type: 'approve', id: summary.id }
        ]
        const fn = Object.values(keys).map((i: boolean, index) => {
            if (i) {
                const { id, type, to, title } = values[index]
                const btn = getBtnJurisdiction(`/finance/price-apply/${to}`)
                    ? <a
                        key={index}
                        style={{ color: '#503FA6' }}
                        onClick={() => {
                            navigate(`/finance/price-apply/${to}`, {
                                state: {
                                    id,
                                    type,
                                    processInstanceId: summary.processInstanceId,
                                }
                            })

                        }}
                    >
                        {title}
                    </a>
                    : <></>
                return btn
            } else {
                return <></>
            }
        })
        return fn
    })

    const isLookEstimatedPrice = state?.type === 'lookEstimatedPrice'
    // 使用配置表统一管理 API 选择逻辑
    const apiConfig = {
        estimate: {
            summary: getSummaryEstimate,
            priceList: getPriceListEstimate,
            history: getModificationHistoryEstimate,
            detail: getDetailEstimate,
            associations: getAssociationsEstimate,
        },
        default: {
            summary: getSummary,
            priceList: getPriceList,
            history: getModificationHistory,
            detail: getDetail,
            associations: associations,
            usage: getPriceApplicationUsage
        }
    }

    // 选择当前场景的配置
    const currentApi = isLookEstimatedPrice
        ? apiConfig.estimate
        : apiConfig.default

    const summaryFn = currentApi.summary
    const priceListFn = currentApi.priceList
    const historyFn = currentApi.history
    const detailFn = currentApi.detail
    const associationsFn = currentApi.associations
    const UsageFn =  apiConfig.default.usage

    useEffect(() => {
        // 简要信息
        summaryFn(state?.id).then(async (res) => {
            // 详细信息
            await detailFn(state?.id).then(({ data }) => {
                setDetailState(data)
                setSummary({
                    ...data,
                    ...res.data,
                    // 开始-结束时间//存在于 生效中、已失效、已禁用、已作废
                    productLineValue: dict.commodity_product_line_value[res.data.productLineValue] ?? ' ',
                    endTime: [70, 33, 68, 39].includes(res.data?.status) && res.data?.nature === 1 ? res.data?.endTime ?? ' ' : '',
                    startTime: [70, 33, 68, 39].includes(res.data?.status) && res.data?.nature === 1 ? res.data?.startTime ?? ' ' : '',
                })
            })
            setStatus(res.data.status)
            if ([70, 33, 68, 39].includes(res.data.status)) {// 使用情况
                await UsageFn(state?.id).then(({ data }) => {
                    setTabDatas(data)
                })
            }
            if (res.data.projectId) {  // 项目信息
                await getProjectInfoByParam({ id: res.data.projectId }).then((ress) => {
                    associationsFn(state?.id).then((res_a) => {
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
        priceListFn(state?.id).then(({ data }) => {
            setRowSelect(data?.map((i: any) => {
                return {
                    ...i,
                    // totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
                    // totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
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
        historyFn(state?.id).then(({ data }) => {
            setRecordData(data)
        })
    }, [])
    useEffect(() => { }, [status,])
    return (
        <>
            <div className={modules.operation} style={{ marginLeft: '16px' }}>
                <div>
                    <span className={modules.headName}>价格单号 : {`${summary.code ?? ''}`}
                        <span>
                            {summary.sceneType ? `(${dict.finance_price_application_scene_type[summary.sceneType] ?? ''})` : ''}
                        </span>
                    </span>
                    {
                        summary.nature === 2 &&
                        <span style={{ marginLeft: '6px' }} className={ConstModules.estimatedTip}>预估</span>
                    }
                    {
                        summary.status ?
                            <span className={modules.status} style={{ background: getOrderStatusColor(summary.status), color: '#ffffff', margin: '0 10px' }}>
                                {dict.finance_price_application_status[summary.status] ?? ''}
                            </span> : null
                    }
                    {
                        summary.specialApproval ?
                            <span className={modules.status} style={{ background: '#F1761C', color: '#ffffff' }}>
                                特批
                            </span> : null
                    }
                </div>
                <Space size={16}>
                    {getHeadBtn()}
                </Space>
            </div>
            <div className={modules.info}>
                {detailsInfo.map((item, index) => {
                    const info = <div className={modules.layout} key={index}>
                        <span className={modules['info-name']}>{item.name}</span>
                        <div style={{ maxWidth: '350px' }} className={modules.value}>
                            {
                                [1, 2].includes(item.type) ? showStringByLength(summary[item.value] ?? '--', item.type == 1 ? 5 : 12) : summary[item.value] ?? ''
                            }
                        </div>
                    </div>
                    return item.type === 4 ? ([70, 33, 68, 39].includes(status) && summary.nature === 1) ? info : <></> : info
                })}
            </div>
            <div className={modules['details-content']}>
                <Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
            </div>
        </>
    )
}