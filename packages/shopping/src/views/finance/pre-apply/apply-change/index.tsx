import useLocation from '@/hooks/use-location'
import { useState, useRef, useEffect, useMemo, useContext } from 'react'
import { Button, message, Space, Tabs } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { detailsInfo, dict, changeApplySchema, ApplyChangeType, applyChangeApiMap, checkApplyChangeFormFn, renderSelectKey } from './const'
import { showStringByLength } from '@/utils/common'
import ApplyInfo from '@shared/src/views/pre-apply/apply-change-approve/components/apply-info'
import ProjectInfo from '@shared/src/views/pre-apply/apply-change-approve/components/project-info'
import ContractInfo from '@shared/src/views/pre-apply/apply-change-approve/components/contract-info'
import ExecutionArea from '@shared/src/views/pre-apply/apply-change-approve/components/execution-area'
import FormRender, { FormInstance } from '@/components/form-render'
import FormApplyList from './components/form-apply-list'

import { TableRefProps } from '@/components/table-render'
import { Form } from 'antd/lib'
import { createChangeApply, getChangeApplyInfo, updateChangeApply } from '@/api/finance/apply-change'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getStatusColor } from './const'
import reactBus from '@/utils/react-bus'
import Template from '@/components/template'
import useConfirmModal from '@/hooks/use-confirm-modal'
import { getChangeApplyBriefForApproval } from '@/api/finance/apply-change-approve'
import dayjs from 'dayjs'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getOpptyDetail } from '@/api/consult/price'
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

    const [projectInfo, setProjectInfo] = useState<any>()

    const { user } = useSelector((store: StoreState) => store.counter)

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
                selectedKey: renderSelectKey(i),
                isChange: true,
                declarationType: i.declarationType ? String(i.declarationType) : undefined,
                resourceCategory: i.resourceCategory ? String(i.resourceCategory) : undefined,
            }
        })
        form.setFieldsValue({
            priceList: newData,
        })
    })

    useEffect(() => {
        if (id) {
            getSummary()
            getPriceList()
            getApplyBriefInfo()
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
            changeApplyVersion: summary.changeApplyVersion,
            itemList: listVal.priceList.map((i: any, index: number) => {
                return {
                    ...i,
                    no: index + 1
                }
            })
        }
        setSubmitLoading(true)
        if (state?.changeType === 'edit') {
            updateChangeApply(params).then(res => {
                if (res.code == "00000") {
                    if (res.data.resultFlag) {
                        message.success('预报单变更申请提交成功')
                        reactBus.$emit('closeCurrentPage')
                    } else {
                        showErrorTable(res.data.failedCommodityList)
                    }

                }
            }).catch((err) => {
                const e = err?.response?.data || err
                e?.popupType == 2 && showErrorModal(e?.msg)
            }).finally(() => {
                setSubmitLoading(false)
            })
        } else {
            createChangeApply(params).then(res => {
                if (res.code == "00000") {
                    if (res.data.resultFlag) {
                        message.success('预报单变更申请提交成功')
                        reactBus.$emit('closeCurrentPage')
                    } else {
                        showErrorTable(res.data.failedCommodityList)
                    }

                }
            }).catch((err) => {
                const e = err?.response?.data || err
                e?.popupType == 2 && showErrorModal(e?.msg)
            }).finally(() => {
                setSubmitLoading(false)
            })
        }
    })

    const items = [
        {
            key: '1',
            label: '申请信息',
            children: <ApplyInfo fetchApi={applyChangeApiMap.applyInfo[ApplyChangeType.Change]} detailState={summary} type={type} id={id} dict={dict} />
        },
        summary.projectId && {
            key: '2',
            label: '项目信息',
            children: <ProjectInfo projectInfo={projectInfo} type={type} detailState={summary} dict={dict} />
        },
        summary.contractId && {
            key: '3',
            label: '合同信息',
            children: <ContractInfo detailState={summary} dict={dict} />
        },
        summary.sceneType === 2 && { // 总部经营部门申报
            key: '4',
            label: '执行区域',
            children: <ExecutionArea fetchApi={applyChangeApiMap.excutionArea[ApplyChangeType.Change]} id={id} detailState={summary} dict={dict} />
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
                        schema={changeApplySchema(type === ApplyChangeType.Approve)}
                    />
                </div>
                <FormApplyList
                    id={id}
                    detail={summary}
                    dict={dict}
                    productLineValue={summary?.productLineValue}
                    form={form}
                    type={type}
                    ref={tableRef}
                    sceneType={summary?.sceneType}
                    projectId={summary?.projectId}
                    hasExecutorUnitPrice={summary?.showFlagB}
                />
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

        </div>
    )
}
export default ApplyChange
