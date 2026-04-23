import { useContext, useEffect, useMemo, useState } from "react";
import { StatusDataType, TodoTaskType } from "./interface";
import ApprovalInfo from "./components/approval-info";
import { useMemoizedFn, useSetState } from "ahooks";
import { dict } from "./config";
import { AContext } from "@/components/approval";
import { useLocation } from "react-router-dom";
import { completeTask, getContractInfo, getContractInfoDetails, getProjectInfoByParam, queryTaskFormFieldPermission } from "@/api/finance/price-apply";
import modules from './const.module.scss'
import { Form, message, Tabs } from "antd";
import PreApplayList from "./components/preapply-list";
import ModifyRecord from "../view/components/modify-record";
import ProjectInfo from "../view/components/project-info";
import ContractInfo from "../view/components/contract-info";
import { lodashToFixed, ModalTypeEnum } from "@/views/finance/price-apply/components/const";
import { PriceListType } from "../view/interface";
import { getApprovalSummaryInfo, getApprovalDetail, getApprovalAssociatedProjects, getApprovalPriceCatalog, getApprovalModificationHistory } from "@/api/finance/pre-apply";
import AdjustPriceRecord from "./components/adjust-price-record";
import { modalDataType } from "@/views/finance/price-apply/components/interface";
import OperateModal from "@/views/finance/price-apply/components/operate-modal";
import { isNumber } from "lodash";
import TitleBar from "@/components/title-bar";
import ExecutionArea from "../view/components/execution-area";
import { getLatestRejectTaskByInstance } from "@/api/approval";
import dayjs from "dayjs";

export default function Approval(props: any) {
    const { onUpdateConfig } = props
    const {
        taskId,
        taskKey,
        processInstanceId,
        onAsyncInit,
        onCancel,
        toggle,
        getApprovalParams,
        getTaskInfo
    } = useContext(AContext)

    const { state: HistoryState } = useLocation()
    const [rowSelect, setRowSelect] = useState<PriceListType[]>([])
    const [form] = Form.useForm()

    const hisPriceId = HistoryState?.businessKey ?? HistoryState?.id ?? 0
    const [loading, setLoading] = useState<boolean>(false)
    const [paramsForSubmit, setParamsForSubmit] = useState({})

    const [queryData, setQueryData] = useSetState<any>({
        data: {},
        projectDetailState: {}, // 项目信息
        contractDetailState: {}, // 合同信息
        contractTable: [], // 合同履约条款
        recordData: [], // 修改记录
    })
    const [todoTask, setTodoTask] = useState<Partial<TodoTaskType>>({})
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

    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '', msg: '', warningMsg: '', table: undefined }
    })

    const info = useMemoizedFn(async () => {
        toggle?.(true)
        const ID = { forecastQuotationId: Number(hisPriceId) }
        let isNoPermission = false // 数据权限
        // 简要信息
        const queryDataObject: any = {
            data: {},
            projectDetailState: {},
            contractDetailState: {},
            todoTask: {}
        }
        hisPriceId > 0 &&
            (await getApprovalSummaryInfo(ID) // 简要信息
                .then(async res => {
                    // 详细信息
                    await getApprovalDetail(ID).then(({ data }) => {
                        queryDataObject.data = {
                            ...data,
                            ...res.data,
                            sceneType: data?.sceneType || '',
                            priceSceneType: res?.data?.sceneType || '',
                            applicationReason: data?.applicationReason || '',
                            productLineValues: data.productLineValue ? dict.commodity_product_line_value?.[data.productLineValue] : ' ',
                            applicationTimes: data.applicationTime ? dayjs(data.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '',
                            createdTimes: data.createdTime ? dayjs(data.createdTime).format('YYYY-MM-DD HH:mm:ss') : '',
                        }
                    })
                    if (res.data.projectId) {
                        // 项目信息
                        await getProjectInfoByParam({ id: res.data.projectId }).then(res_a => {
                            getApprovalAssociatedProjects(ID).then(res_b => {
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
                    if (err?.response?.data?.msg === '没有此预报单的权限') {
                        isNoPermission = true
                    }
                }))
        if (isNoPermission) {
            toggle?.(false)
            return
        }
        // 预报清单
        hisPriceId > 0 &&
            (await getApprovalPriceCatalog(ID).then(({ data }) => {
                const lists: any = {}
                const list: any = []
                data?.map((i: any) => {
                    lists[i.id] = {
                        adjustPrice: i.adjustPrice ? i.adjustPrice : i.applicationUnitPrice,
                        declarationType: i.declarationType?.toString(),
                        resourceCategory: i.resourceCategory?.toString(),
                        similarCode: i.similarCode,
                        similarModel: i.similarModel,
                        purchasePrice: i.formalPurchasePrice || '',
                    }
                    list.push({
                        ...i,
                        adjustPrice: i.adjustPrice ? i.adjustPrice : i.applicationUnitPrice,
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
            (await getApprovalModificationHistory(ID).then(({ data }) => {
                queryDataObject.recordData = data
            }))

        setQueryData(queryDataObject)

        // 审批相关权限及数据
        onAsyncInit?.().finally(() => {
            toggle?.(false)
        })
    })

    const itemsTabs = useMemo(() => {

        const list = [
            {
                key: '1',
                label: '预报清单',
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
                        todoTask={todoTask}
                        form={form}
                        loading={loading}
                    />
                )
            },
        ]
        if (todoTask?.visibleFieldTags?.includes('modificationLog')) {
            list.push({
                key: '2',
                label: '修改记录',
                children: <ModifyRecord recordData={queryData?.recordData} dict={dict} />
            })
        }
        if (queryData?.data?.projectId) {
            list.push({
                key: '5',
                label: '项目信息',
                children: <ProjectInfo detailState={queryData?.projectDetailState} dict={dict} />
            })
        }
        if ([1, 3].includes(queryData?.data?.sceneType) && queryData?.data?.contractId && todoTask?.visibleFieldTags?.includes('contractOption')) {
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
                children: <AdjustPriceRecord type={'approval'} hisPriceId={hisPriceId} />
            })
        }
        return list
    }, [rowSelect, statusData?.querySelect, todoTask, queryData, dict])

    const setOnUpdateConfig = useMemoizedFn((loading?: boolean) => {
        const showTaskInfo = queryData?.data?.status === 23 ? true : false

        const params = taskKey
            ? {
                okButtonProps: {
                    onClick: externalSubmit,
                    loading: loading
                },
                cancelButtonProps: {
                    value: undefined
                },
                showTaskInfo: showTaskInfo,
                getTaskListPage: getLatestRejectTaskByInstance
            }
            : {
                okButtonProps: {
                    onClick: externalSubmit,
                    show: false
                },
                cancelButtonProps: {
                    value: '关闭'
                },
                showTaskInfo: showTaskInfo,
                getTaskListPage: getLatestRejectTaskByInstance
            }
        onUpdateConfig?.(params)
    })

    const externalSubmit = useMemoizedFn(async () => {
        setStatusData({ submitLoading: true })
        getApprovalParams?.()
            .then(async value => {
                setStatusData({ submitLoading: true })

                const businessData: any = {}
                const { editableFieldTags } = todoTask
                let isAdjustPrice = 0
                editableFieldTags?.includes('validityDuration')
                    ? (businessData.validityDuration = statusData?.valInput?.validityDuration)
                    : null
                editableFieldTags?.includes('isCompanySpecialApproval')
                    ? (businessData.isCompanySpecialApproval = (statusData?.valInput?.isCompanySpecialApproval || queryData?.data?.isCompanySpecialApproval) ? 1 : 0)
                    : null

                todoTask?.editableFieldTags?.includes('contractOption') ?
                    businessData.contractOption = statusData?.valInput?.contractOption || queryData?.data?.contractOption || null : null
                const validParams:any = {}
                if (queryData?.projectDetailState?.projectBusinessParameters.includes('industryCategoryId')) {
                    validParams.industryCategory = queryData?.projectDetailState?.industryCategoryName
                }
                if (queryData?.projectDetailState?.projectBusinessParameters.includes('industrySegmentationId')) {
                    validParams.industrySegmentation = queryData?.projectDetailState?.industrySegmentationName
                }
                if (queryData?.projectDetailState?.projectBusinessParameters.includes('strategicContractCode')) {
                    validParams.strategicParticipationMode = queryData?.projectDetailState?.strategicProjectParticipationMode
                }
                if (queryData?.data?.projectId) {
                    businessData.projectType = queryData?.projectDetailState?.projectType || null
                    businessData.isRenovationProject = queryData?.projectDetailState?.isRenovationProject || null
                }
                businessData.priceLists = rowSelect?.map(i => {
                    let priceList: Record<string, string | number> = {}
                    if (i.adjustPrice != i.applicationUnitPrice) {
                        isAdjustPrice = 1
                    }
                    priceList.id = i.id
                    editableFieldTags?.includes('declarationType')
                        ? (priceList.declarationType = i.declarationType ?? '')
                        : null
                    editableFieldTags?.includes('resourceCategory') && i.resourceCategory
                        ? (priceList.resourceCategory = i.resourceCategory)
                        : null
                    editableFieldTags?.includes('adjustPrice') ? (priceList.adjustPrice = i.adjustPrice) : null
                    editableFieldTags?.includes('fixedUnitPrice')
                        ? (priceList.fixedUnitPrice = i.adjustPrice ?? '')
                        : null
                    editableFieldTags?.includes('similarModel') && i.similarModel ? (priceList.similarModel = i.similarModel) : null
                    editableFieldTags?.includes('similarCode') && i.similarCode ? (priceList.similarCode = i.similarCode) : null
                    return priceList
                })

                // console.log("** ~~ businessData:", editableFieldTags?.includes('isCompanySpecialApproval') ? 1 : '11', businessData)
                const params = {
                    ...value,
                    businessDataJson: JSON.stringify({ ...businessData ,...validParams}),
                    variablesMap: {
                        isSpecialApproval: (statusData?.valInput?.isCompanySpecialApproval || queryData?.data?.isCompanySpecialApproval) ? 1 : 0,
                        sceneType: queryData?.data?.sceneType,
                        isAdjustPrice: editableFieldTags?.includes('adjustPrice') ? isAdjustPrice : 0,
                        projectType: queryData?.projectDetailState?.projectType || null,
                        isRenovationProject: queryData?.projectDetailState?.isRenovationProject || null,
                        ...validParams
                    }
                }

                if (value.actionType === 1) {
                    if (!statusData?.valInput?.validityDuration && todoTask?.editableFieldTags?.includes('validityDuration')) {
                        message.error('请填写价格有效期')
                        setStatusData({ submitLoading: false })
                        return
                    }
                    if (!isNumber(statusData?.valInput?.isCompanySpecialApproval) && todoTask?.editableFieldTags?.includes('isCompanySpecialApproval')) {
                        message.error('请选择是否公司特批')
                        setStatusData({ submitLoading: false })
                        return
                    }
                    form?.validateFields()
                        .then(async (val) => {
                            // 校验-【业务科室】提示弹窗
                            if ([1, 3].includes(queryData?.data?.sceneType) && queryData?.data?.correspondingBusinessDeptId !== queryData?.projectDetailState?.correspondingBusinessDept) {
                                setParamsForSubmit(params)
                                setModalData({
                                    visible: true,
                                    operateType: ModalTypeEnum.CURRENT,
                                    failData: {
                                        title: '审批确认',
                                        descriptionTitle: '提交审批',
                                        msg: '关联项目的行业分类（包括对口业务科室）已发生变更',
                                        warningMsg: '请确认，是否继续',
                                        cancelButtonProps: {
                                            show: true
                                        },
                                        okButtonProps: {
                                            show: true,
                                            value: '继续提交'
                                        }
                                    }
                                })
                            } else {
                                onSubmitFn(params)
                            }
                        })
                        .catch((err) => {
                            message.error('请填写预报清单')
                            setStatusData({ submitLoading: false })
                        })
                } else {
                    onSubmitFn(params)
                }
            }).catch((err) => {
                err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
                setStatusData({ submitLoading: false })
            })
    })


    const onSubmitFn = useMemoizedFn((params: object) => {
        completeTask(params)
            .then(() => {
                message.success('提交成功')
                onCancel?.()
                setTimeout(() => {
                    setStatusData({ submitLoading: false })
                }, 500)
            })
            .catch(err => {
                getErr(err, params)
            })
    })

    const getErr = useMemoizedFn(async (err: any, params?: any) => {
        setStatusData({ submitLoading: false })
        if (err.response?.data?.popupType == 2 || err.popupType == 2) {
            if (err.code === 'G2871') {
                const { type, msg, failedCommodityList = [] } = err.data ?? {}
                if (type === 1) {
                    setModalData({
                        visible: true,
                        operateType:
                            failedCommodityList?.length > 0
                                ? ModalTypeEnum.OPERATE_FAIL
                                : ModalTypeEnum.OPERATE_FAIL_TABLE,
                        failData: {
                            type: '操作',
                            title: '提交审批',
                            msg: msg,
                            warningMsg: '',
                            table:
                                failedCommodityList?.length > 0
                                    ? failedCommodityList?.map((i: any, index: number) => {
                                        return { ...i, id: index }
                                    })
                                    : ''
                        }
                    })
                    if (failedCommodityList?.length) {
                        const commodList =
                            failedCommodityList
                                ?.filter((i: { reason: string }) => i.reason === '调整单价不能小于出厂价')
                                ?.map((i: { priceListId: number }) => ({
                                    name: [i.priceListId, 'adjustPrice'],
                                    errors: ['不能小于出厂价']
                                })) || []
                        if (commodList.length > 0) {
                            form?.setFields(commodList)
                        }
                    }
                }
                if (type === 2) {
                    setParamsForSubmit(params)
                    setModalData({
                        visible: true,
                        operateType: ModalTypeEnum.CURRENT,
                        failData: {
                            title: '审批确认',
                            descriptionTitle: '提交审批',
                            msg: msg,
                            warningMsg: '请确认，是否继续',
                            cancelButtonProps: {
                                show: true
                            },
                            okButtonProps: {
                                show: true,
                                value: '继续提交'
                            }
                        }
                    })
                }
                if (type === 3) {
                    setModalData({
                        visible: true,
                        operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
                        failData: {
                            title: '提交审批',
                            msg: err.data?.msg || err.response?.data?.msg || err?.msg || ''
                        }
                    })
                }
            } else {
                setModalData({
                    visible: true,
                    operateType: err.data ? ModalTypeEnum.OPERATE_FAIL : ModalTypeEnum.OPERATE_FAIL_TABLE,
                    failData: {
                        title: '操作失败',
                        type: '提交审批',
                        msg: err.data ? '以下商品无法提交，' : err.response?.data?.msg || err?.msg,
                        warningMsg: '',
                        table: err.data
                            ? err.data.map((i: any, index: number) => {
                                return { ...i, id: index }
                            })
                            : undefined
                    }
                })
            }
        }
    })

    useEffect(() => {
        info()
    }, [])

    useEffect(() => {
        setOnUpdateConfig(statusData.submitLoading)
    }, [statusData.valInput, rowSelect, todoTask, statusData.submitLoading, queryData, processInstanceId])

    useEffect(() => {
        if (processInstanceId && Object.keys(queryData?.data).length > 0) {
            if (queryData?.data?.status === 23) {
                getTaskInfo?.()
            }
        }
    }, [processInstanceId, queryData])

    useEffect(() => {
        if (processInstanceId) {
            queryTaskFormFieldPermission({
                processInstanceId,
                taskKey
            }).then(({ data }) => {
                const { invisibleFieldTags, uneditableFieldTags, visibleFieldTags, editableFieldTags } = data
                setTodoTask({
                    taskId,
                    taskKey,
                    invisibleFieldTags,
                    uneditableFieldTags,
                    visibleFieldTags,
                    editableFieldTags
                })
            })
        }
    }, [processInstanceId])

    return (
        <div className="approval">
            <div
                style={{
                    width: '100%',
                    fontSize: '16px',
                    color: '#333',
                    fontWeight: '600',
                    marginBottom: '16px',
                    marginLeft: '16px',
                }}
            >
                预报单号: {queryData?.data?.code ?? ''}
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
            {
                queryData?.data?.sceneType === 2 &&
                <div style={{ marginTop: '32px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>执行区域</span>} />
                    <ExecutionArea detailState={queryData?.data} dict={dict} />
                </div>
            }
            <div className={modules['details-content']}>
                <Tabs defaultActiveKey="1" items={itemsTabs}></Tabs>
            </div>
            <OperateModal
                {...modalData}
                onClose={() => {
                    setModalData({ visible: false, operateType: '', num: undefined })
                    setStatusData({ submitLoading: false })
                }}
                submit={() => {
                    onSubmitFn(paramsForSubmit)
                }}
            />
        </div>
    );
}