import { useContext, useEffect, useMemo, useState } from "react";
import { ChangeInputType, DetailType, PREItem, StatusDataType, TodoTaskType } from "./interface";
import ApprovalInfo from "./components/approval-info";
import { useMemoizedFn, useSetState } from "ahooks";
import { dict } from "./config";
import { AContext } from "@/components/approval";
import { useLocation } from "react-router-dom";
import { associations, getApprovalDetail, getApprovalPriceList, getApprovalSummary, getContractInfo, getContractInfoDetails, getModificationHistory, getProjectInfoByParam } from "@/api/finance/price-apply";
import { lodashToFixed } from "../../price-apply/components/const";
import modules from './const.module.scss'
import { Form, Tabs } from "antd";
import PreApplayList from "./components/preapply-list";
import { todoTaskTest } from "./const";
import ModifyRecord from "../view/components/modify-record";
import ProjectInfo from "../view/components/project-info";
import ContractInfo from "../view/components/contract-info";
import AdjustPriceRecord from "./components/adjust-price-record";
import { getLatestRejectTaskByInstance } from "@/api/approval";

export default function Approval(props: any) {
    const { onUpdateConfig } = props

    const { state: HistoryState } = useLocation()
    const [rowSelect, setRowSelect] = useState<PREItem[]>([])
    const [form] = Form.useForm()

    // const hisPriceId = HistoryState?.businessKey ?? HistoryState?.id ?? 0
    const hisPriceId = 208
    const {
        taskId,
        taskKey,
        processInstanceId,
        onAsyncInit,
        getTaskInfo,
        onCancel,
        getApprovalParams,
        toggle,
    } = useContext(AContext)
    const [loading, setLoading] = useState<boolean>(false)
    const [detail, setDetail] = useState<Partial<DetailType>>({})
    const [queryData, setQueryData] = useSetState<any>({
        // data: {},
        // projectDetailState: {}, // 项目信息
        // contractDetailState: {}, // 合同信息
        // contractTable: [], // 合同履约条款
        // recordData: [], // 修改记录
    })
    const [todoTask, setTodoTask] = useState<Partial<TodoTaskType>>(todoTaskTest)
    const [statusData, setStatusData] = useSetState<StatusDataType>({
        submitLoading: false,
        valInput: {
            validityDuration: 0,
            isCompanySpecialApproval: undefined,
            contractOption: 0,
            // correspondingBusinessDept: 0,
        },
        querySelect: {
            showQuery: false,
            rowList: []
        },
        // modalData: {
        // 	visible: false,
        // 	operateType: '',
        // 	id: 0,
        // 	failData: { title: '', msg: '', warningMsg: '' }
        // },
        // paramsForSubmit: {}
    })

    const info = useMemoizedFn(async () => {
        toggle?.()
        let isNoPermission = false // 数据权限
        // 简要信息
        const queryDataObject: any = {
            data: {},
            projectDetailState: {},
            contractDetailState: {},
            todoTask: {}
        }
        hisPriceId > 0 &&
            (await getApprovalSummary(Number(hisPriceId))
                .then(async res => {
                    // 详细信息
                    await getApprovalDetail(Number(hisPriceId)).then(({ data }) => {
                        queryDataObject.data = {
                            ...data,
                            ...res.data,
                            productLineValues: dict.commodity_product_line_value[data.productLineValue] ?? ' '
                        }
                    })
                    if (res.data.projectId) {
                        // 项目信息
                        await getProjectInfoByParam({ id: res.data.projectId }).then(res_a => {
                            associations(Number(hisPriceId)).then(res_b => {
                                queryDataObject.projectDetailState = {
                                    ...res_a.data,
                                    ...res_b.data
                                }
                            })
                        })
                    }
                    if (res.data.contractId) {
                        // 合同信息
                        await getContractInfo(res.data.contractId).then(res_c => {
                            queryDataObject.contractDetailState = res_c.data
                        })
                        await getContractInfoDetails(res.data.contractId).then(res_d => {
                            queryDataObject.contractTable = res_d.data.performanceClauseList ?? []
                        })
                    }
                })
                .catch(err => {
                    if (err?.response?.data?.msg === '无此数据权限') {
                        isNoPermission = true
                    }
                }))
        if (isNoPermission) {
            toggle?.()
            return
        }
        // 价格清单
        hisPriceId > 0 &&
            (await getApprovalPriceList(Number(hisPriceId)).then(({ data }) => {
                const lists: any = {}
                const list: any = []
                data?.map((i: any) => {
                    lists[i.id] = {
                        adjustPrice: i.adjustPrice,
                        estimatedPrice: i.estimatedUnitPrice ?? '',
                        declarationType: i.declarationType?.toString(),
                        resourceCategory: i.resourceCategory?.toString(),
                        similarCode: i.similarCode,
                        similarModel: i.similarModel,
                        purchasePrice: i.formalPurchasePrice || '',
                    }
                    list.push({
                        ...i,
                        adjustPrice: i.adjustPrice,
                        estimatedPrice: i.estimatedUnitPrice,
                        totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
                        totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
                        key: i.id,
                        orderInfoId: i.orderId ?? null,
                        orderInfoCode: i.orderCode ?? null,
                        policyPriceId: i.commodityPriceId ?? '',
                        policyPriceName: i.commodityPriceName ?? '',
                        availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
                        numConfig: i.limited ?? '',
                        declarationType: i.declarationType?.toString(),
                        resourceCategory: i.resourceCategory?.toString(),
                        fixedUnitPrice: i.fixedUnitPrice,
                        purchasePrice: i.formalPurchasePrice || '',
                        priceType: 'get'
                    })
                })
                setRowSelect(list)
            }))
        // 修改记录
        hisPriceId > 0 &&
            (await getModificationHistory(Number(hisPriceId)).then(({ data }) => {
                queryDataObject.recordData = data
            }))

        setQueryData(queryDataObject)

        // 审批相关权限及数据
        if ((queryDataObject?.data?.nature === 1 && queryDataObject?.data?.status === 23) || queryDataObject?.data?.nature === 2) {
            getTaskInfo?.()
        }
        onAsyncInit?.().finally(() => {
            toggle?.()
        })
    })

    const itemsTabs = useMemo(() => {

        const list = [
            {
                key: '1',
                label: '价格清单',
                children: (
                    <PreApplayList
                        dict={dict}
                        setRowSelect={setRowSelect}
                        rowSelect={rowSelect}
                        detail={queryData?.data}
                        querySelect={statusData?.querySelect}
                        setQuerySelect={(val: any) => setStatusData({
                            querySelect: val
                        })}
                        todoTask={todoTaskTest}
                        // todoTask={todoTask}
                        form={form}
                        loading={loading}
                    />
                )
            },
            {
                key: '2',
                label: '修改记录',
                children: <ModifyRecord recordData={queryData?.recordData} dict={dict} />
            }
        ]
        // if (queryData?.data?.nature === 1 && visibleFieldTags(todoTask, 'modificationLog')) {
        //     list.push({
        //         key: '2',
        //         label: '修改记录',
        //         children: <ModifyRecord recordData={queryData?.recordData} dict={dict} />
        //     })
        // }
        if (queryData?.data?.projectId) {
            list.push({
                key: '5',
                label: '项目信息',
                children: <ProjectInfo detailState={queryData?.projectDetailState} dict={dict} />
            })
        }
        // if (['1', '2'].includes(queryData?.data?.sceneType)) {
        if (queryData?.data?.contractId) {
            list.push({
                key: '6',
                label: '合同信息',
                children: (
                    <ContractInfo
                        detail={queryData?.data}
                        detailState={queryData?.contractDetailState}
                        contractTable={queryData?.contractTable}
                        dict={dict}
                    />
                )
            })
        }
        if (todoTask?.visibleFieldTags?.includes('adjustRecord')) {
            list.push({
                key: '7',
                label: '调价记录',
                children: <AdjustPriceRecord type={1} hisPriceId={hisPriceId} />
            })
        }
        return list
    }, [rowSelect, statusData?.querySelect, todoTask, queryData, dict])

    const setOnUpdateConfig = useMemoizedFn((loading: boolean, summaryData?: any) => {
        const showTaskInfo = queryData?.data?.status === 23 ? true : false
        const params = taskKey
            ? {
                okButtonProps: {
                    onClick: onSubmit,
                    loading: loading
                },
                cancelButtonProps: {
                    value: undefined
                },
                showTaskInfo: showTaskInfo,
                getTaskListPage: showTaskInfo ? getLatestRejectTaskByInstance : void 0
            }
            : {
                okButtonProps: {
                    onClick: onSubmit,
                    show: false
                },
                cancelButtonProps: {
                    value: '关闭'
                },
                showTaskInfo: showTaskInfo,
                getTaskListPage: showTaskInfo ? getLatestRejectTaskByInstance : void 0
            }
        onUpdateConfig?.(params)
    })

    const onSubmit = useMemoizedFn(async () => {
        setStatusData({ submitLoading: true })
        // getApprovalParams?.()
        //     .then(async value => {
        //         const { actionType } = value ?? {}
        //         const businessData: any = {}
        //         const checkList: Record<string, number | string>[] = []
        //         let isAdjustPrice = 0
        //         todoTask?.editableFieldTags?.includes('correspondingBusinessDept') ? (businessData.correspondingBusinessDeptId = statusData?.valInput?.correspondingBusinessDept) : null;
        //         todoTask?.editableFieldTags?.includes('validityDuration') ? (businessData.validityDuration = statusData?.valInput?.validityDuration) : null;
        //         [2, 5].includes(queryData?.data?.sceneType) && todoTask?.editableFieldTags?.includes('contractOption') && queryData?.data?.contractOption !== 1 ? (businessData.contractOption = statusData?.valInput?.contractOption) : null;
        //         todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') ? businessData.isCompanySpecialApproval = statusData?.valInput?.isCompanySpecialApproval : null;
        //         if ([2, 5].includes(queryData?.data?.sceneType)) {
        //             businessData.industryCategory = queryData?.projectDetailState?.industryCategoryName || ''
        //             businessData.industrySegmentation = queryData?.data?.industrySegmentation || ''
        //             businessData.projectType = queryData?.data?.projectType || ''
        //             businessData.strategicParticipationMode = queryData?.data?.strategicParticipationMode || ''
        //         }
        //         businessData.priceLists = rowSelect?.map(i => {
        //             checkList.push({ id: i.id, price: queryData?.data?.nature === 1 ? i.adjustPrice : i.estimatedPrice })
        //             let priceList: Record<string, string | number> = {}
        //             priceList.id = i.id
        //             queryData?.data?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice')
        //                 ? (priceList.adjustPrice = i.adjustPrice)
        //                 : null
        //             queryData?.data?.nature === 2 && todoTask?.editableFieldTags?.includes('estimatedUnitPrice')
        //                 ? (priceList.estimatedUnitPrice = i.estimatedPrice)
        //                 : null
        //             todoTask?.editableFieldTags?.includes('declarationType')
        //                 ? (priceList.declarationType = i.declarationType ?? '')
        //                 : null
        //             todoTask?.editableFieldTags?.includes('resourceCategory')
        //                 ? (priceList.resourceCategory = i.resourceCategory ?? '')
        //                 : null
        //             todoTask?.editableFieldTags?.includes('similarModel')
        //                 ? (priceList.similarModel = i.similarModel ?? '')
        //                 : null
        //             todoTask?.editableFieldTags?.includes('similarCode')
        //                 ? (priceList.similarCode = i.similarCode ?? '')
        //                 : null
        //             todoTask?.editableFieldTags?.includes('fixedUnitPrice')
        //                 ? (priceList.fixedUnitPrice = i.adjustPrice ?? '')
        //                 : null;
        //             [5].includes(queryData?.data?.sceneType) && todoTask?.editableFieldTags?.includes('purchasePrice') ? priceList.purchasePrice = i.purchasePrice ?? '' : null
        //             return priceList
        //         })
        //         // 是否调价
        //         await getIsAdjustPrice(checkList?.map((i) => { return { id: i.id, adjustPrice: i.price } })).then(({ data }) => {
        //             isAdjustPrice = data
        //         })
        //         const params = {
        //             ...value,
        //             businessDataJson: JSON.stringify(businessData),
        //             variablesMap: {
        //                 ...(queryData?.data?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice') ? { isAdjustPrice: isAdjustPrice } : {}),
        //                 ...([2, 5].includes(queryData?.data?.sceneType) ?
        //                     {
        //                         industryCategory: queryData?.projectDetailState?.industryCategoryName || '',
        //                         industrySegmentation: queryData?.data?.industrySegmentation || '',
        //                         projectType: queryData?.data?.projectType || '',
        //                         strategicParticipationMode: queryData?.data?.strategicParticipationMode || '',
        //                     } :
        //                     {}
        //                 ),
        //             },
        //         }
        //         if (actionType === 1) {
        //             if (!statusData?.valInput?.validityDuration && todoTask?.editableFieldTags?.includes('validityDuration')) {
        //                 message.error('请填写价格有效期')
        //                 setStatusData({ submitLoading: false })
        //                 return
        //             }
        //             if (
        //                 queryData?.data?.nature === 1 &&
        //                 ![2, 5].includes(queryData?.data?.sceneType) &&
        //                 !statusData?.valInput?.correspondingBusinessDept &&
        //                 todoTask?.editableFieldTags?.includes('correspondingBusinessDept')
        //             ) {
        //                 message.error('请选择业务科室')
        //                 setStatusData({ submitLoading: false })
        //                 return
        //             }
        //             if (queryData?.data?.nature === 1 && !isNumber(statusData?.valInput?.isCompanySpecialApproval) && todoTask?.editableFieldTags?.includes('isCompanySpecialApproval')) {
        //                 message.error('请选择是否公司特批')
        //                 setStatusData({ submitLoading: false })
        //                 return
        //             }
        //             await form
        //                 ?.validateFields()
        //                 .then(val => {
        //                     // 校验-【调整单价】|【业务科室】|【项目行业分类】提示弹窗-通过
        //                     approvalsCheck({
        //                         id: Number(hisPriceId || 0),
        //                         nature: queryData?.data?.nature || 0,
        //                         sceneType: queryData?.data?.sceneType || 0,
        //                         actionType: value?.actionType || 0,
        //                         // 无权限为空
        //                         priceList: (
        //                             (queryData?.data?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice')) ||
        //                             (queryData?.data?.nature === 2 && todoTask?.editableFieldTags?.includes('estimatedUnitPrice'))
        //                         ) ? checkList : []
        //                     })
        //                         .then(res => {
        //                             onSubmitFn(params)
        //                         })
        //                         .catch(err => {
        //                             getErr(err, params)
        //                         })
        //                 })
        //                 .catch(() => {
        //                     message.error('请填写价格清单')
        //                     setStatusData({ submitLoading: false })
        //                 })
        //         } else {
        //             // 校验-【调整单价】|【业务科室】|【项目行业分类】提示弹窗-驳回
        //             approvalsCheck({
        //                 id: Number(hisPriceId || 0),
        //                 actionType: value?.actionType || 0,
        //             })
        //                 .then(res => {
        //                     onSubmitFn(params)
        //                 })
        //                 .catch(err => {
        //                     getErr(err, params)
        //                 })
        //         }
        //     })
        //     .catch(err => {
        //         err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
        //         setStatusData({ submitLoading: false })
        //     })
    })
    useEffect(() => {
        info()
    }, [])

    return (
        <div className="approval">
            <div
                style={{
                    width: '100%',
                    fontSize: '16px',
                    color: '#333',
                    fontWeight: '600',
                    borderBottom: '1px solid #f0f0f0',
                    paddingBottom: '16px',
                    marginBottom: '16px'
                }}
            >
                预报单号: {detail.code}
            </div>
            <ApprovalInfo
                detailState={queryData?.data}
                todoTask={todoTask}
                valInput={statusData?.valInput}
                setValInput={(val: StatusDataType['valInput']) => setStatusData({
                    valInput: val
                })}
                dict={dict}
            />
            <div className={modules['details-content']}>
                <Tabs defaultActiveKey="1" items={itemsTabs}></Tabs>
            </div>
        </div>
    );
}