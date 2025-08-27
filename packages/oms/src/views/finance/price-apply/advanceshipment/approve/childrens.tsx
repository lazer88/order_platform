import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import modules from './index.module.scss'
import { useState, useEffect, useContext } from '@shared/deps/react'
import { Form, Tabs, message } from '@shared/deps/antd'
import { useLocation, useNavigate } from 'react-router-dom'
import {
    associations,
    checkEstimate,
    completeTask,
    getContractInfo,
    getContractInfoDetails,
    getDetail,
    getProjectInfoByParam,
    getSummary,
    queryTaskFormFieldPermission,
    viewApproval,
    viewApprovalPriceList
} from '@/api/finance/price-apply'
import DictHandler, { ObjectMapStructure } from '@/utils/dict.handler'
import _ from '@shared/deps/lodash'
import { useSelector } from 'react-redux'
import { Item, modalDataType, todoTaskType } from '../../components/interface'
import { getOrderStatusColor, lodashToFixed, ModalTypeEnum } from '../../components/const'
import DetailConf from '../../components/detailConf'
import { showStringByLength } from '@/utils'
import ShooseCommodity from '../../components/shoose-commodity'
import ProjectInformation from '../../components/project-information'
import ContractInformation from '../../components/contract-information'
import { advanceConfig, detailsInfo, getDetailConfig } from './const'
import TitleBar from '@/components/title-bar'
import { AContext } from '@/components/approval'
import OperateModal from '../../components/operate-modal'
import Template from '@/components/template'

const dict = await DictHandler(
    `finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
commodity_attribute,finance_price_application_modification_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,
finance_price_application_declaration_type,finance_price_application_resource_category,finance_price_application_contract_record_operation
`,
    { structure: ObjectMapStructure }
)


export default (props: { onUpdateConfig: Function }) => {
    const { onUpdateConfig } = props
    const {
        taskId,
        taskKey,
        processInstanceId,
        onAsyncInit,
        toggle,
        onCancel,
        onSetApprovalState,
        onParamsHandler
    } = useContext(AContext)

    const { state: HistoryState } = useLocation()
    const HistoryStateID = HistoryState?.processKey ? Number(HistoryState?.businessKey ?? 0) : HistoryState?.id
    const { user } = useSelector((store: any) => store.counter)
    const [form] = Form.useForm()
    const navigate = useNavigate()

    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '', msg: '', warningMsg: '', table: undefined }
    })
    const [status, setStatus] = useState(0)

    // 详细信息
    const [detailState, setDetailState] = useSetState<any>({})
    // 提前发货单信息
    const [advanceState, setAdvanceState] = useSetState<any>({})
    // 项目信息
    const [projectDetailState, setProjectDetailState] = useState({})
    // 合同信息
    const [contractDetailState, setContractDetailState] = useState({})
    // 合同履约条款
    const [contractTable, setContractTable] = useState<any>([])
    // 选择商品
    const [rowSelect, setRowSelect] = useState<Item[]>([])

    const [submitLoading, setSubmitLoading] = useState<boolean>(false)

    const [querySelect, setQuerySelect] = useState<{ showQuery: boolean; rowList: Item[] }>({
        showQuery: false,
        rowList: []
    })
    const [todoTask, setTodoTask] = useSetState<todoTaskType>({})

    const itemsTabs = useMemoizedFn(() => {
        const list = [
            {
                key: '1',
                label: '申请信息',
                children: (
                    <DetailConf
                        detailState={detailState}
                        dict={dict}
                    />
                )
            },
        ]
        const list_C = {
            key: '5',
            label: '项目信息',
            children: <ProjectInformation detailState={projectDetailState} dict={dict} />
        }
        const list_D = {
            key: '6',
            label: '合同信息',
            children: (
                <ContractInformation
                    detail={detailState}
                    detailState={contractDetailState}
                    contractTable={contractTable}
                    dict={dict}
                />
            )
        }
        if (detailState.projectId) {
            list.push(list_C)
        }
        if (detailState.contractId) {
            list.push(list_D)
        }
        return list
    })

    const externalSubmit = useMemoizedFn(() => {
        setSubmitLoading(true)
        onSetApprovalState?.({ submit: true })
        onParamsHandler?.().then(value => {
            let businessData: any = {}
            const { editableFieldTags } = todoTask
            businessData = editableFieldTags?.includes('estimatedUnitPrice') ? rowSelect?.map(i => {
                let priceList: Record<string, string | number> = {};
                priceList.id = i.id;
                priceList.estimatedUnitPrice = i.estimatedPrice
                return priceList
            }) : null

            const fn = () => {
                const params = {
                    ...value,
                    businessDataJson: businessData ? JSON.stringify({ priceLists: businessData }) : businessData,
                }
                completeTask(params)
                    .then(() => {
                        message.success('提交成功')
                        onCancel?.()
                        setTimeout(() => {
                            setSubmitLoading(false)
                        }, 500);
                    })
                    .catch(err => {
                        getErr(err)
                    })
            }
            if (value.actionType === 1) {
                form?.validateFields()
                    .then(val => {
                        checkEstimate({
                            id: HistoryStateID,
                            priceLists: detailState.sceneType === 5 ? businessData : null,
                        }).then(() => fn()
                        ).catch((err) => getErr(err))
                    })
                    .catch(() => {
                        message.error('请填写价格清单')
                        setSubmitLoading(false)
                    })
            } else {
                fn()
            }
        }).catch((err) => {
            err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
            setSubmitLoading(false)
        })
    })
    const getErr = useMemoizedFn((err: any) => {
        if (err.response?.data?.popupType == 2 || err.popupType == 2) {
            setModalData({
                visible: true,
                operateType: err.data ? ModalTypeEnum.OPERATE_FAIL : ModalTypeEnum.OPERATE_FAIL_TABLE,
                failData: {
                    title: '操作失败',
                    type: '审批价格申请',
                    msg: err.data ? '以下商品无法提交，' : err.response?.data?.msg || err?.msg,
                    warningMsg: '',
                    columnsType: 'failTableColumns',
                    table: err.data ? err.data.map((i: any, index: number) => {
                        return { ...i, id: index }
                    }) : undefined
                }
            })
        }
        setSubmitLoading(false)
    })
    const setOnUpdateConfig = useMemoizedFn((loading?: boolean) => {
        const params = taskKey
            ? {
                okButtonProps: {
                    onClick: externalSubmit,
                    loading: loading
                },
                cancelButtonProps: {
                    value: undefined
                }
            }
            : {
                okButtonProps: {
                    onClick: externalSubmit,
                    show: false
                },
                cancelButtonProps: {
                    value: '关闭'
                }
            }
        onUpdateConfig?.(params)
    })
    useEffect(() => {
        // 提前发货信息
        if (HistoryStateID) {
            toggle?.()
            viewApproval(HistoryStateID).then(async (res_a) => {
                onAsyncInit?.()
                setAdvanceState(res_a.data)
                const priceApplicationId = res_a.data.priceApplicationId ?? 0
                // 简要信息
                getSummary(priceApplicationId).then(res => {
                    // 详细信息
                    getDetail(priceApplicationId).then(({ data }) => {
                        setDetailState({
                            ...data,
                            ...res.data,
                            priceApplicationId: priceApplicationId,
                            productLineValues: dict.commodity_product_line_value?.[data.productLineValue] ?? ' ',
                            createdByName: HistoryState?.type === 'estimatedPrice' ? user.nickname : data.createdByName, // 创建人
                        })
                        setStatus(res.data.status)
                    })

                    if (res.data.projectId) {
                        // 项目信息
                        getProjectInfoByParam({ id: res.data.projectId }).then(ress => {
                            associations(priceApplicationId).then(res_a => {
                                setProjectDetailState({
                                    ...ress.data,
                                    ...res_a.data
                                })
                            })
                        })
                    }
                    if (res.data.contractId) {
                        // 合同信息
                        getContractInfo(res.data.contractId).then(ress => {
                            setContractDetailState(ress.data)
                        })
                        getContractInfoDetails(res.data.contractId).then(ress => {
                            setContractTable(ress.data.performanceClauseList ?? [])
                        })
                    }
                })
                // 授予预估价-价格清单
                viewApprovalPriceList(HistoryStateID).then(({ data }) => {
                    const lists: any = {}
                    setRowSelect(
                        data?.map((i: any) => {
                            lists[`${i.id}-${i.productionCodeId || i.commodityId}`] = {
                                id: i.id,
                                adjustPrice: i.adjustPrice ?? '',
                                estimatedPrice: i.estimatedUnitPrice ? i.estimatedUnitPrice : i.applicationUnitPrice,
                            }
                            return {
                                ...i,
                                totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
                                totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
                                key: `${i.id}-${i.productionCodeId || i.commodityId}`,
                                orderInfoId: i.orderId ?? null,
                                orderInfoCode: i.orderCode ?? null,
                                policyPriceId: i.commodityPriceId ?? '',
                                policyPriceName: i.commodityPriceName ?? '',
                                availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
                                numConfig: i.limited ?? '',
                                estimatedPrice: i.estimatedUnitPrice ? i.estimatedUnitPrice : i.applicationUnitPrice,
                            }
                        })
                    )
                    form?.setFieldsValue(lists)

                })
            }).finally(() => {
                setTimeout(() => {
                    toggle?.()
                }, 100);
            })
        }
    }, [HistoryStateID])

    useEffect(() => {
        setOnUpdateConfig(submitLoading)
    }, [rowSelect, detailState, submitLoading])

    useEffect(() => {
        if (processInstanceId) {
            queryTaskFormFieldPermission({
                processInstanceId: processInstanceId,
                taskKey: taskKey
            })
                .then(({ data }) => {
                    const { invisibleFieldTags, uneditableFieldTags, visibleFieldTags, editableFieldTags } = data
                    setTodoTask({
                        taskId,
                        taskKey,
                        invisibleFieldTags,
                        uneditableFieldTags,
                        visibleFieldTags,
                        editableFieldTags,
                    })
                })
        }
    }, [processInstanceId])

    return <>
        <div style={{
            width: '100%',
            fontSize: '16px',
            color: '#000000',
            fontWeight: '600',
            borderBottom: '1px solid #f0f0f0',
            paddingBottom: '16px',
            marginBottom: '16px'
        }}>提前发货申请单审批</div>
        <div className={modules.operation}>
            <div>
                <span className={modules.headName}>价格单号 : {detailState.code ?? ''}</span>
                {detailState.status ? (
                    <span
                        className={modules.status}
                        style={{
                            background: getOrderStatusColor(detailState.status),
                            color: '#ffffff',
                            margin: '0 10px'
                        }}
                    >
                        {dict?.finance_price_application_status?.[detailState.status] ?? ''}
                    </span>
                ) : null}
            </div>
            <Template open={!!detailState?.priceApplicationId}>
                <a
                    style={{ color: '#503FA6' }}
                    onClick={() => {
                        navigate(`/admin/finance/price-apply/prices/look`, {
                            state: {
                                id: detailState?.priceApplicationId ?? 0,
                                type: 'look',
                                processInstanceId: HistoryState.processInstanceId,
                            }
                        })
                    }}>查看</a>
            </Template>
        </div>
        <div className={modules.info}>
            {detailsInfo.map((item, index) => {
                const info = (
                    <div className={modules.layout} key={index}>
                        <span className={modules['info-name']}>{item.name}</span>
                        <div style={{ maxWidth: '350px' }} className={modules.value}>
                            {item.len
                                ? showStringByLength(detailState[item.value], item.len ?? 12)
                                : detailState[item.value] ?? ''}
                        </div>
                    </div>
                )
                return info
            })}
        </div>
        <div className={modules['details-content']}>
            <Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
        </div>
        <div className={modules['details-advance']}>
            {
                getDetailConfig(advanceState, advanceConfig)
            }
        </div>
        {
            todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
                ? <div style={{ marginTop: '64px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>授予预估价</span>} />
                    <ShooseCommodity
                        dict={dict}
                        setRowSelect={setRowSelect}
                        rowSelect={rowSelect}
                        productType={0}
                        // setChooseVisible={setChooseVisible}
                        detail={detailState}
                        status={status}
                        querySelect={querySelect}
                        setQuerySelect={setQuerySelect}
                        todoTask={todoTask}
                        form={form}
                    />
                </div>
                : null

        }
        <OperateModal
            {...modalData}
            onClose={() => {
                setModalData({ visible: false, operateType: '' })
            }}
        />
    </>
}