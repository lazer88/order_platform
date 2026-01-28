import { useState, useRef, useEffect, useMemo, useContext } from 'react'
import { Button, message, Space, Tabs } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { detailsInfo, dict, changeApplySchema, ApplyChangeType, applyChangeApiMap, checkApplyChangeFormFn } from './const'
import { showStringByLength } from '@/utils/common'
import ApplyInfo from './components/apply-info'
import ProjectInfo from './components/project-info'
import ContractInfo from './components/contract-info'
import ExecutionArea from './components/execution-area'
import FormRender, { FormInstance } from '@/components/form-render'
import FormApplyList from './components/form-apply-list'
import { useLocation } from 'react-router-dom'
import { TableRefProps } from '@/components/table-render'
import { Form } from 'antd/lib'
import { createChangeApply, getChangeApplyInfo, updateChangeApply } from '@/api/finance/apply-change'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getStatusColor } from '../view/config'
import reactBus from '@/utils/react-bus'
import Template from '@/components/template'
import { AContext } from '@/components/approval'
import { queryTaskFormFieldPermission } from '@/api/order'
import useConfirmModal from '@/hooks/use-confirm-modal'
import { getChangeApplyBriefForApproval } from '@/api/finance/apply-change-approve'
import dayjs from 'dayjs'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getOpptyDetail } from '@/api/consult/price'
import { completeTask } from '@/api/finance/price-apply'
import ResultModal, { IProps } from '@/components/result-modal'

interface IApplyChangeProps {
    type: ApplyChangeType
    onUpdateConfig?: (config: any) => void
}

const ApplyChange = (props: IApplyChangeProps) => {
    const { type = ApplyChangeType.Change, onUpdateConfig } = props
    const { state } = useLocation()
    const tableRef = useRef<TableRefProps>(null)
    const formRef = useRef<FormInstance>(null)
    const [form] = Form.useForm()
    const [submitLoading, setSubmitLoading] = useState(false)
    const [summary, setSummary] = useState<any>({})
    const [modal, ModalDOM] = useConfirmModal()
    const [loading, setLoading] = useState(false)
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

    const [projectInfo, setProjectInfo] = useState<any>()

    const { user } = useSelector((store: StoreState) => store.counter)

    const [todoTask, setTodoTask] = useState<any>()
    const [brief, setBrief] = useState<{ applicationName?: string, applicationTime?: string, version?: string }>()
    const id = useMemo(() => {
        if (type === ApplyChangeType.Approve) {
            return state?.businessKey
        }
        return state?.id
    }, [type])

    const [resultData, setResultData] = useSetState<Omit<IProps, 'onOk'>>({
        visible: false,
        single: true,
        width: 500,
        contentTitle: '申请变更预报单',
        description: '以下商品无法提交，',
        warnMsg: '操作失败，请检查！',
        tableColumns: [
            {
                title: '商品型号',
                dataIndex: 'model',
                render: (_: any, __: any, index: number) => index + 1
            },
            {
                title: '商品编码',
                dataIndex: 'code',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '生产用编码',
                dataIndex: 'productionCode',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '失败原因',
                dataIndex: 'reason',
                render: (text: string) => (text ? text : '--')
            }
        ],
        title: '提交失败'
    })

    const getSummary = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap.brief[type](id)
        setSummary({
            ...data,
        })
        if (data.projectId) {
            getProjectInfo(data.projectId)
        }
    })

    const getPriceList = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap.priceList[type](type === ApplyChangeType.Change ? {
            forecastQuotationId: id,
            operationType: state?.changeType === 'edit' ? 2 : 1,
        } : id)

        const newData = data.map((i: any) => {
            return {
                ...i,
                selectedKey: i.forecastQuotationPriceListId,
                isChange: true,
                declarationType: i.declarationType ? String(i.declarationType) : undefined,
                resourceCategory: i.resourceCategory ? String(i.resourceCategory) : undefined,
            }
        })
        form.setFieldsValue({
            priceList: newData,
        })
    })

    const setCompleteTask = useMemoizedFn((params: any) => {
        setLoading(true)
        completeTask(params)
            .then((res) => {
                message.success('提交成功')
                onCancel?.()
            }).catch((err) => {
                if (err.response?.data?.popupType == 2 || err.popupType == 2) {
                    modal.open({
                        title: '操作失败',
                        description: '提交审批',
                        content: err.response?.msg || err?.msg,
                        warningMsg: '操作失败，请检查',
                        footer: [
                            {
                                key: 'submit',
                                type: 'primary',
                                onClick: () => modal.close(),
                                btnText: '确定'
                            }]
                    })

                }
            }).finally(() => {
                setLoading(false)
            })
    })

    const onApproveSubmit = useMemoizedFn(async () => {
        setLoading(true)
        try {
            const params = await getApprovalParams?.()

            const { actionType } = params ?? {}
            let priceList = []
            if (actionType === 1) {
                const values = await form.validateFields()
                priceList = values.priceList || []
                // 虚拟化后需要每个字段都进行检测
                const checkSuccess = checkApplyChangeFormFn(todoTask, priceList)
                if (!checkSuccess) {
                    message.error('存在未填写商品信息，请检查！')
                    return
                }
            }

            const next = () => {
                let isAdjustPrice = 0
                const submitPriceList = priceList.map((i: any) => {
                    const returnData: any = {}
                    const checkPermissionType = ['declarationType', 'resourceCategory', 'fixedUnitPrice', 'similarModel', 'similarCode']

                    // 假如有调整单价编辑权限
                    if (todoTask?.editableFieldTagsMap?.['adjustPrice']) {
                        returnData.adjustPrice = i.adjustPrice
                        // 调整单价 !=变更单价
                        if (i.adjustPrice !== i.applicationUnitPrice) {
                            isAdjustPrice = 1
                        }
                    }
                    if (todoTask?.editableFieldTagsMap?.['fixedUnitPrice']) {
                        returnData.fixedUnitPrice = i.fixedUnitPrice ?? i?.adjustPrice // 没有值，则是没有adjustPrice权限的时候，默认传回数据的值
                    } else {
                        returnData.fixedUnitPrice = i?.adjustPrice
                    }
                    returnData.id = i.id
                    checkPermissionType.forEach((type) => {
                        if (todoTask?.editableFieldTagsMap?.[type]) {
                            returnData[type] = i[type]
                        }
                    })
                    return returnData
                })

                const variablesMap = {
                    isSpecialApproval: summary?.isSpecialApproval,
                    sceneType: summary?.sceneType,
                    isAdjustPrice,
                    industryCategory: projectInfo?.industryCategory,
                    industrySegmentation: projectInfo?.industrySegmentation,
                    projectType: projectInfo?.projectType,
                    strategicParticipationMode: projectInfo?.strategicParticipationMode,
                }

                const businessData = {
                    industryCategory: variablesMap?.industryCategory,
                    industrySegmentation: variablesMap?.industrySegmentation,
                    projectType: variablesMap?.projectType,
                    strategicParticipationMode: variablesMap?.strategicParticipationMode,
                    priceLists: actionType === 1 ? submitPriceList : undefined
                }

                const businessDataJson = JSON.stringify(businessData)

                const newParams = actionType === 1 ? {
                    ...params,
                    variablesMap,
                    businessDataJson
                } : {
                    ...params,
                    businessDataJson
                }
                setCompleteTask(newParams)
            }

            if ([1, 3].includes(summary?.sceneType) && actionType === 1 && projectInfo) {
                if (summary?.correspondingBusinessDeptId !== projectInfo?.correspondingBusinessDept) {
                    setLoading(false)
                    modal.open({
                        title: '提示',
                        content: '关联项目的行业分类（包括对口业务科室）已发生变更',
                        footer: [
                            {
                                key: 'cancel',
                                btnText: '取消',
                                onClick: () => {
                                    modal.close()
                                }
                            },
                            {
                                key: 'submit',
                                type: 'primary',
                                btnText: '继续提交',
                                onClick: () => {
                                    modal.close()
                                    setLoading(true)
                                    next()
                                }
                            }
                        ]
                    })
                    return
                }
            }
            next()
        } catch (error) {
            setLoading(false)
        }
    })

    const getTodoTask = useMemoizedFn(() => {
        if (processInstanceId) {
            queryTaskFormFieldPermission({
                processInstanceId,
                taskKey
            }).then(({ data }) => {
                const { invisibleFieldTags, uneditableFieldTags, visibleFieldTags, editableFieldTags } = data
                const visibleFieldTagsMap = visibleFieldTags?.reduce((prev: any, cur: any) => {
                    prev[cur] = true
                    return prev
                }, {})
                const editableFieldTagsMap = editableFieldTags?.reduce((prev: any, cur: any) => {
                    prev[cur] = true
                    return prev
                }, {})
                setTodoTask({
                    taskId,
                    taskKey,
                    invisibleFieldTags,
                    uneditableFieldTags,
                    visibleFieldTags,
                    editableFieldTags,
                    visibleFieldTagsMap,
                    editableFieldTagsMap
                    // editableFieldTags: totalTodotask,
                    // visibleFieldTags: totalTodotask,
                })

            })
        }
    })

    useEffect(() => {
        if (id) {
            getSummary()
            getPriceList()
            if (type === ApplyChangeType.Approve) {
                toggle?.()
                onAsyncInit?.().finally(() => {
                    toggle?.()
                })
            } else {
                getApplyBriefInfo()
            }
        }
    }, [id])
    const getApplyBriefInfo = useMemoizedFn(async () => {
        if (state?.changeType === 'edit') {
            const res = await getChangeApplyInfo(id)
            const data = res?.data || {}
            formRef.current?.setValues({
                applicantName: data?.applicantName,
                applicationTime: dayjs(data?.applicationTime).format('YYYY-MM-DD HH:mm:ss'),
                changeDescription: data?.changeDescription
            })
            setBrief(data)
        } else {
            formRef.current?.setValues({
                applicantName: user?.nickname,
            })
        }

    })
    const getApplyBriefForApprove = useMemoizedFn(async () => {
        const { data } = await getChangeApplyBriefForApproval(id)
        if (data) {
            formRef.current?.setValues({
                ...data,
                applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD HH:mm:ss'),
            })
            setBrief(data)
        }
    })

    const getProjectInfo = useMemoizedFn(async (projectId: number) => {
        const { data } = await applyChangeApiMap.projectInfo[type]?.(id)
        const projectRes = await getOpptyDetail({
            id: projectId
        })
        const newData = {
            ...(data || {}),
            ...(projectRes?.data || {}),
        }
        setProjectInfo(newData)
    })

    useEffect(() => {
        if (processInstanceId) {
            getTodoTask()
            getApplyBriefForApprove()
            const params = taskKey
                ? {
                    okButtonProps: {
                        onClick: onApproveSubmit,
                        loading: loading
                    },
                    cancelButtonProps: {
                        value: undefined
                    },
                }
                : {
                    okButtonProps: {
                        onClick: onApproveSubmit,
                        show: false
                    },
                    cancelButtonProps: {
                        value: '关闭'
                    },
                }
            onUpdateConfig?.(params)
        }
    }, [processInstanceId, taskKey])

    const showErrorModal = useMemoizedFn((msg: string) => {
        modal.open({
            title: '操作失败',
            description: '申请变更预报单',
            content: msg,
            warningMsg: '操作失败，请检查',
            footer: [
                {
                    key: 'submit',
                    type: 'primary',
                    onClick: () => modal.close(),
                    btnText: '确定'
                }]
        })
    })

    const showErrorTable = useMemoizedFn((commodityList) => {
        setResultData({
            visible: true,
            failList: commodityList
        })
    })

    const onSubmit = useMemoizedFn(async () => {
        const changeVal = await formRef.current?.validateFields()
        const listVal = await form.validateFields()
        const params = {
            changeDescription: changeVal.changeDescription,
            forecastQuotationId: state?.id,
            itemList: listVal.priceList.map((i: any, index: number) => {
                return {
                    ...i,
                    no: index + 1
                }
            })
        }
        if (state?.changeType === 'edit') {
            updateChangeApply(params).then(res => {
                if (res.code == "00000") {
                    if (res.data.resultFlag) {
                        message.success('更新预报单成功')
                        reactBus.$emit('closeCurrentPage')
                    } else {
                        showErrorTable(res.data.failedCommodityList)
                    }

                }
            }).catch(({ code, msg, data, popupType }) => {
                popupType == 2 && showErrorModal(msg)
            })
        } else {
            createChangeApply(params).then(res => {
                if (res.code == "00000") {
                    if (res.data.resultFlag) {
                        message.success('新增预报单成功')
                        reactBus.$emit('closeCurrentPage')
                    } else {
                        showErrorTable(res.data.failedCommodityList)
                    }

                }
            }).catch(({ code, msg, data, popupType }) => {
                popupType == 2 && showErrorModal(msg)
            })
        }
    })

    const items = [
        {
            key: '1',
            label: '申请信息',
            children: <ApplyInfo todoTask={todoTask} detailState={summary} type={type} id={id} dict={dict} />
        },
        summary.projectId && {
            key: '2',
            label: '项目信息',
            children: <ProjectInfo projectInfo={projectInfo} type={type} detailState={summary} dict={dict} />
        },
        summary.contractId && (type !== ApplyChangeType.Approve ? true : todoTask?.visibleFieldTagsMap?.['contractOption']) && {
            key: '3',
            label: '合同信息',
            children: <ContractInfo detailState={summary} dict={dict} />
        },
        summary.sceneType === 2 && { // 总部经营部门申报
            key: '4',
            label: '执行区域',
            children: <ExecutionArea id={id} type={type} detailState={summary} dict={dict} />
        }
    ].filter(Boolean)

    return (
        <>
            <div className={modules.operation} style={{ marginLeft: '16px' }}>
                <div>
                    <span className={modules.headName}>预报单号 : {`${summary.code ?? ''}`}
                        <span>
                            {summary.sceneType ? `(${dict.finance_forecast_quotation_scene_type[summary.sceneType] ?? ''})` : ''}
                        </span>
                    </span>
                    {
                        summary.status ?
                            <span
                                className={modules.status}
                                style={{
                                    background: getStatusColor(summary.status),
                                    color: '#ffffff',
                                    margin: '0 10px'
                                }}
                            >
                                {dict.finance_forecast_quotation_status[summary.status] ?? ''}
                            </span> : null
                    }
                    {
                        summary.isSpecialApproval ?
                            <span className={modules.status} style={{ background: '#F1761C', color: '#ffffff' }}>
                                特批
                            </span> : null
                    }
                </div>
            </div>
            <div className={modules.info}>
                {detailsInfo.map((item, index) => {
                    const info = <div className={modules.layout} key={index}>
                        <span className={modules['info-name']}>{item.name}</span>
                        <div style={{ maxWidth: '350px' }} className={modules.value}>
                            {
                                [1, 2].includes(item.type) ? showStringByLength(summary?.[item.value] ?? '--', item.type == 1 ? 5 : 12) : item.render ? item.render?.(summary) : summary[item.value] ?? ''
                            }
                        </div>
                    </div>
                    return item.type === 4 ? ([70, 33, 68, 39].includes(summary.status)) ? info : <></> : info
                })}
            </div>
            <div style={{ background: '#fff', padding: '0 16px' }}>
                <Tabs items={items as any} />
            </div>
            <div style={{ background: '#fff', padding: '16px', marginTop: '16px', marginBottom: 32 }}>
                <TitleBar label={<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>变更申请 {brief?.version ? <div style={{ background: '#eef4ff', height: '32px', lineHeight: '32px', padding: '0 8px', borderRadius: '4px' }}>
                    <span style={{ color: '#9D9D9D' }}>版本号: </span>
                    {brief?.version || '--'}
                </div> : undefined}</div>} />
                <div style={{ marginTop: '16px' }}>
                    <FormRender
                        ref={formRef}
                        schema={changeApplySchema(type === ApplyChangeType.Approve)}
                    />
                </div>
                <FormApplyList id={id} todoTask={todoTask} detail={summary} dict={dict} productLineValue={summary?.productLineValue} form={form} type={type} ref={tableRef} />
            </div>

            <Template open={type !== ApplyChangeType.Approve}>
                <div style={{ display: 'flex', justifyContent: 'center', position: 'fixed', borderTop: '1px solid #ecebf0', zIndex: 1000, bottom: 0, left: 0, right: 0, background: 'white', paddingTop: '12px' }}>
                    <Space size={16} direction="horizontal" align="center">
                        <Button key="back" onClick={() => reactBus.$emit('closeCurrentPage')}>
                            取消
                        </Button>

                        <Button key="submit" type="primary" loading={submitLoading} onClick={onSubmit}>
                            提交
                        </Button>
                    </Space>
                </div>
            </Template>
            <ResultModal
                {...resultData}
                onOk={() => {
                    setResultData({ visible: false })
                }}
            />
            {ModalDOM}

        </>
    )
}
export default ApplyChange
