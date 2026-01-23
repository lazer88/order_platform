import { useState, useRef, useEffect, useMemo, useContext } from 'react'
import { Button, message, Space, Tabs } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { detailsInfo, dict, changeApplySchema, ApplyChangeType, applyChangeApiMap } from './const'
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
import { createChangeApply, getPriceCatalogForChangeApply, getSummaryInfoForChangeApply } from '@/api/finance/apply-change'
import { useMemoizedFn } from 'ahooks'
import { getStatusColor } from '../view/config'
import reactBus from '@/utils/react-bus'
import useConfirmModal from '@/hooks/use-comfirm-modal'
import Template from '@/components/template'
import { AContext } from '@/components/approval'
import { queryTaskFormFieldPermission } from '@/api/order'

interface IProps {
    type: ApplyChangeType
    onUpdateConfig?: (config: any) => void
}

const ApplyChange = (props: IProps) => {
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

    const [todoTask, setTodoTask] = useState<any>()

    const id = useMemo(() => {
        if (type === ApplyChangeType.Approve) {
            return state?.businessKey
        }
        return state?.id
    }, [type])



    const getSummary = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap.brief[type](id)
        setSummary({
            ...data,
        })
    })

    const getPriceList = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap.priceList[type](type === ApplyChangeType.Change ? {
            forecastQuotationId: id,
            operationType: state?.changeType === 'edit' ? 2 : 1,
        } : id)

        const newData = data.map((i) => {
            return {
                isChange: true,
                ...i
            }
        })
        // TODO: 需要区分type
        form.setFieldsValue({
            priceList: newData,
        })
    })

    const onApproveSubmit = useMemoizedFn(async () => {
        setLoading(true)
        getApprovalParams?.().then((value) => {

        }).catch(() => {
            setLoading(false)
        })
    })

    const getTodoTask = useMemoizedFn(() => {
        console.log('processInstanceId', processInstanceId)
        if (processInstanceId) {
            queryTaskFormFieldPermission({
                processInstanceId,
                taskKey
            }).then(({ data }) => {
                const { invisibleFieldTags, uneditableFieldTags, visibleFieldTags, editableFieldTags } = data
                console.log('data', data)
                setTodoTask({
                    taskId,
                    taskKey,
                    invisibleFieldTags,
                    uneditableFieldTags,
                    visibleFieldTags,
                    editableFieldTags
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
            }
        }
    }, [id])

    useEffect(() => {
        if (processInstanceId) {
            getTodoTask()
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

    const onSubmit = useMemoizedFn(async () => {
        const changeVal = await formRef.current?.validateFields()
        const listVal = await form.validateFields()
        const parmas = {
            changeDescription: changeVal.changeDescription,
            forecastQuotationId: state?.id,
            itemList: listVal.priceList.map((i: any, index: number) => {
                return {
                    ...i,
                    no: index + 1
                }
            })
        }
        if (state?.type === 'edit') {

        } else {
            createChangeApply(parmas).then(res => {
                if (res.code == "00000") {
                    message.success('新增预报单成功')
                    reactBus.$emit('closeCurrentPage')
                }
            }).catch(({ code, msg, data, popupType }) => {
                popupType == 2 && modal.open({
                    title: '新增失败',
                    description: '新增预报申请',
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
        }
    })

    const items = [
        {
            key: '1',
            label: '申请信息',
            children: <ApplyInfo type={type} detailState={summary} dict={dict} />
        },
        summary.projectCode && {
            key: '2',
            label: '项目信息',
            children: <ProjectInfo type={type} detailState={summary} dict={dict} />
        },
        summary.contractId && {
            key: '3',
            label: '合同信息',
            children: <ContractInfo detailState={summary} dict={dict} />
        },
        summary.sceneType === 2 && { // 总部经营部门申报
            key: '4',
            label: '执行区域',
            children: <ExecutionArea type={type} detailState={summary} dict={dict} />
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
                <TitleBar label="变更申请" />
                <div style={{ marginTop: '16px' }}>
                    <FormRender
                        ref={formRef}
                        schema={changeApplySchema(false)}
                    />
                </div>
                <FormApplyList todoTask={todoTask} dict={dict} productLineValue={summary?.productLineValue} form={form} type={type} ref={tableRef} />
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
            {ModalDOM}
        </>
    )
}
export default ApplyChange
