import { Button, Space, Table, Tabs, Tooltip } from 'antd'
import { formHead, getOrderStatusColor, lodashToFixed } from '../components/const'
import modules from './index.module.scss'
import HeadForm from '@/components/header-form'
import { useState, useEffect, useRef, useMemo } from 'react'
import { useMemoizedFn, useSetState } from 'ahooks'
import { useLocation, useNavigate } from "react-router-dom"
import DetailConf from '../components/detailConf'
import ShooseCommodity from '../components/shoose-commodity'
import ModifyRecord from '../components/modify-record'
import { associations, getContractInfo, getContractInfoDetails, getDetail, getModificationHistory, getPriceList, getProjectInfoByParam, getSummary, getPriceApplicationUsage } from '@/api/finance/price-apply'
import { formatTime, getBtnJurisdiction, getDictDetails, showStringByLength } from '@/utils/common'
import ProjectInformation from "../components/project-information"
import ContractInformation from "../components/contract-information"
import { ObjectMapStructure } from '@/utils/dict.handler'
import ConstModules from '../components/const.module.scss'
import { PAItem } from '../components/interface'

const dict = await getDictDetails(`
finance_price_application_scene_type,finance_price_application_status,commodity_attribute,
finance_price_application_modification_type,commodity_product_line_value,order_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,finance_price_application_declaration_type,
finance_price_application_resource_category,finance_price_application_contract_record_operation
`, false, ObjectMapStructure)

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
    // 简要信息
    const detailsInfo = [
        { name: '价格编号', value: 'priceCode', type: 0 },
        { name: '所属人', value: 'ownerName', type: 1 },
        { name: '所属组织', value: 'ownerOrgName', type: 2 },
        { name: '申请方', value: 'applicantName', type: 2 },
        { name: '受理方', value: 'receiverCompanyName', type: 2 },
        { name: '产品线', value: 'productLineValue', type: 3 },
        { name: '开始时间', value: 'startTime', type: 4 },
        { name: '结束时间', value: 'endTime', type: 4 },
    ]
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
                    render: (text: string, record: PAItem) => text ? text : '--'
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
            list = tabDatas?.filter((i: any) => (e.model ? i.commodityModel.includes(e.model) : true) && (e.code ? i.commodityCode.includes(e.code) : true) && (e.codes ? i.orderInfoCode.includes(e.codes) : true))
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
    const itemsTabs = useMemo(() => {
        const list = [
            {
                key: '1',
                label: '价格清单',
                children: (
                    <div>
                        <ShooseCommodity
                            dict={dict}
                            setRowSelect={setRowSelect}
                            rowSelect={rowSelect}
                            productType={productType}
                            setChooseVisible={setChooseVisible}
                            status={status}
                            querySelect={querySelect}
                            setQuerySelect={setQuerySelect}
                            detail={summary}
                        />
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
                        schema={formHead(1)}
                        submit={(e: { [key: string]: string }) => {
                            submits(e)
                        }}
                        reset={() => resetParamss()}
                        hasDivider={false}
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
                detailState={projectDetailState} dict={dict} />
        }
        const list_D = {
            key: '6',
            label: '合同信息',
            children: <ContractInformation detail={summary} detailState={contractDetailState} contractTable={contractTable} dict={dict} />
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
        return list
    }, [summary, recordData, detailState, rowSelect, status, productType, projectDetailState, contractDetailState, contractTable, usageQuerySelect, tabDatas, querySelect])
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
    useEffect(() => {
        // 简要信息
        getSummary(state?.id).then(async (res) => {
            // 详细信息
            await getDetail(state?.id).then(({ data }) => {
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
                await getPriceApplicationUsage(state?.id).then(({ data }) => {
                    setTabDatas(data)
                })
            }
            if (res.data.projectId) {  // 项目信息
                await getProjectInfoByParam({ id: res.data.projectId }).then((ress) => {
                    associations(state?.id).then((res_a) => {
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
        getPriceList(state?.id).then(({ data }) => {
            setRowSelect(data?.map((i: any) => {
                return {
                    ...i,
                    totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
                    totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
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
        getModificationHistory(state?.id).then(({ data }) => {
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
                <Tabs defaultActiveKey="1" items={itemsTabs}></Tabs>
            </div>
        </>
    )
}