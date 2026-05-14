import { useState, useRef, useEffect, useMemo, useContext } from 'react'
import { message, Tabs, Typography } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { detailsInfo, dict, changeApplySchema, ApplyChangeType, applyChangeApiMap, checkApplyChangeFormFn, getStatusColor } from './const'
import { showStringByLength } from '@shared/src/utils/common'
import ApplyInfo from './components/apply-info'
import ProjectInfo from './components/project-info'
import ContractInfo from './components/contract-info'
import ExecutionArea from './components/execution-area'
import FormRender, { FormInstance } from '@/components/form-render'
import FormApplyList from './components/form-apply-list'
import { useLocation, useNavigate } from 'react-router-dom'
import { TableRefProps } from '@/components/table-render'
import { Form } from 'antd/lib'
import { useMemoizedFn, useSetState } from 'ahooks'
import { AContext } from '@/components/approval'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import useConfirmModal from '@/hooks/use-confirm-modal'
import { getChangeApplyBriefForApproval } from '@/api/finance/apply-change-approve'
import dayjs from 'dayjs'
import { getOpptyDetail } from '@/api/consult/price'
import { completeTask } from '@/api/finance/price-apply'
import ResultModal, { IProps } from '@/components/result-modal'
import AuthWrapper from '@/components/auth-wrapper'
import { renderSelectKey } from './components/form-apply-list/const'

interface IApplyChangeProps {
    type?: ApplyChangeType
    onUpdateConfig?: (config: any) => void
    isAdmin?: boolean
}

const ApplyChange = (props: IApplyChangeProps) => {
    const { type = ApplyChangeType.Approve, onUpdateConfig, isAdmin = false } = props
    const { state } = useLocation()
    const navigate = useNavigate()
    const tableRef = useRef<TableRefProps>(null)
    const formRef = useRef<FormInstance>(null)
    const [form] = Form.useForm()
    const [summary, setSummary] = useState<any>({})
    const [modal, ModalDOM] = useConfirmModal()
    const [loading, setLoading] = useState(false)
    const {
        taskId,
        taskKey,
        processInstanceId,
        onAsyncInit,
        onCancel,
        getApprovalParams,
        onParamsHandler,
        toggle,
    } = useContext(AContext)

    const [projectInfo, setProjectInfo] = useState<any>()

    const [todoTask, setTodoTask] = useState<any>()
    const [brief, setBrief] = useState<{ applicationName?: string, applicationTime?: string, version?: string, isApprovalPass?: number }>()
    const id = useMemo(() => {
        if (type === ApplyChangeType.Approve) {
            return state?.businessKey
        }
        return state?.id
    }, [type])
    
    const [resultData, setResultData] = useSetState<Omit<IProps, 'onOk'>>({
        visible: false,
        single: true,
        // width: 500,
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
    const navigateToView = () => {
            navigate(isAdmin? `/admin/finance/pre-apply-management/pre-apply/view`: `/finance/pre-apply/view`, { state: { id: summary?.id } })
        }
    const getSummary = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap.brief[ApplyChangeType.Approve](id)
        setSummary({
            ...data,
        })
        if (data.projectId) {
            getProjectInfo(data.projectId)
        }
    })

    const getPriceList = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap.priceList[ApplyChangeType.Approve](id)

        const newData = data.map((i: any) => {
            return {
                ...i,
                selectedKey: renderSelectKey(i),
                isChange: true,
                declarationType: i.declarationType ? String(i.declarationType) : undefined,
                resourceCategory: i.resourceCategory ? String(i.resourceCategory) : undefined,
                adjustPrice: i.adjustPrice ?? i.applicationUnitPrice, // 为空时，默认填入变更单价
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
            const submitFunc =  isAdmin? onParamsHandler: getApprovalParams
            submitFunc?.().then(async params => {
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
                    const checkPermissionType = ['declarationType', 'resourceCategory',  'similarModel', 'similarCode']

                    // 假如有调整单价编辑权限
                    if (todoTask?.editableFieldTagsMap?.['adjustPrice']) {
                        returnData.adjustPrice = i.adjustPrice
                        // 调整单价 !=变更单价
                        if (i.adjustPrice !== i.applicationUnitPrice) {
                            isAdjustPrice = 1
                        }
                    }
                
                    if (todoTask?.editableFieldTagsMap?.['fixedUnitPrice']) {
                        returnData.fixedUnitPrice = i?.adjustPrice ?? i.fixedUnitPrice  // 没有值，则是没有adjustPrice权限的时候，默认传回数据的值
                    }
                    returnData.id = i.id
                    checkPermissionType.forEach((type) => {
                        if (todoTask?.editableFieldTagsMap?.[type]) {
                            returnData[type] = i[type]
                        }
                    })
                    // if (isAdmin) {
                    //     returnData.fixedUnitPrice =  i?.adjustPrice
                    // }
                    return returnData
                })
                const validParams:any = {}
                if (projectInfo?.projectBusinessParameters?.includes('industryCategoryId')) {
                    validParams.industryCategory = projectInfo?.industryCategoryName
                }
                if (projectInfo?.projectBusinessParameters?.includes('industrySegmentationId')) {
                    validParams.industrySegmentation = projectInfo?.industrySegmentationName
                }
                if (projectInfo?.projectBusinessParameters?.includes('strategicContractCode')) {
                    validParams.strategicParticipationMode = projectInfo?.strategicProjectParticipationMode
                }
                const variablesMap = {
                    isSpecialApproval: summary?.isSpecialApproval,
                    sceneType: summary?.sceneType,
                    isAdjustPrice,
                    isRenovationProject: projectInfo?.isRenovationProject,
                    projectType: projectInfo?.projectType,
                    ...validParams
                }

                const businessData = {
                    isRenovationProject: projectInfo?.isRenovationProject,
                    projectType: projectInfo?.projectType,
                    priceLists: actionType === 1 ? submitPriceList : undefined,
                    ...validParams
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
                        content: <>关联项目的行业分类（包括对口业务科室）已发生变更</>,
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
            })
                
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
            toggle?.()
            onAsyncInit?.().finally(() => {
                toggle?.()
            })
        }
    }, [id])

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
        const { data } = await applyChangeApiMap.projectInfo[ApplyChangeType.Approve]?.(id)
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

    const items = [
        {
            key: '1',
            label: '申请信息',
            children: <ApplyInfo fetchApi={applyChangeApiMap.applyInfo[ApplyChangeType.Approve]} todoTask={todoTask} detailState={summary} type={ApplyChangeType.Approve} id={id} dict={dict} />
        },
        summary.projectId && {
            key: '2',
            label: '项目信息',
            children: <ProjectInfo projectInfo={projectInfo} type={ApplyChangeType.Approve} detailState={summary} dict={dict} />
        },
        summary.contractId && (todoTask?.visibleFieldTagsMap?.['contractOption']) && {
            key: '3',
            label: '合同信息',
            children: <ContractInfo detailState={summary} dict={dict} />
        },
        summary.sceneType === 2 && { // 总部经营部门申报
            key: '4',
            label: '执行区域',
            children: <ExecutionArea fetchApi={applyChangeApiMap.excutionArea[ApplyChangeType.Approve]} id={id} detailState={summary} dict={dict} />
        }
    ].filter(Boolean)

    return (
        <div className={modules.applyChange}>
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
                                    background: getStatusColor(summary.status) ?? '#000',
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
                <AuthWrapper permissionId={isAdmin ? '/finance/pre-apply-management/pre-apply/view': '/finance/pre-apply/view'}>
                    <Typography.Link onClick={navigateToView}>查看</Typography.Link>
                    </AuthWrapper>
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
            <div className={modules.tabs}>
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
                        schema={changeApplySchema(true)}
                    />
                </div>
                <FormApplyList isAdmin={isAdmin} id={id} todoTask={todoTask} detail={summary} dict={dict} productLineValue={summary?.productLineValue} hasExecutorUnitPrice={summary?.showFlagB} sceneType={summary?.sceneType} form={form} ref={tableRef} isApprovalPass={!!brief?.isApprovalPass} />
            </div>

            <ResultModal
                {...resultData}
                onOk={() => {
                    setResultData({ visible: false })
                }}
            />
            {ModalDOM}

        </div>
    )
}
export default ApplyChange
