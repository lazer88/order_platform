import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useState, useRef, useEffect, useMemo, useContext } from 'react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Button, message, Space, Tabs, Typography } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { detailsInfo, dict, changeApplySchema, ApplyChangeType, applyChangeApiMap, checkApplyChangeFormFn } from './const'
import FormRender, { FormInstance } from '@/components/form-render'
import FormApplyList from './components/form-apply-list'

import { TableRefProps } from '@/components/table-render'
import { Form } from 'antd/lib'
import { useMemoizedFn } from 'ahooks'
import useConfirmModal from '@/hooks/use-confirm-modal'
import dayjs from 'dayjs'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getApprovalApplyInfo, getApprovalBrief, getApprovalSummary, getSummary } from '@/api/finance/forecast/change-apply'
import { showStringByLength } from '@/utils/common'
import { getProjectDetailById } from '@/api/consult/order'
import ApplyInfo from './components/apply-info'
import ProjectInfo from './components/project-info'
import ContractInfo from './components/contract-info'
import ExecutionArea from './components/execution-area'
import { getStatusColor } from '@shared/src/views/pre-apply/apply-change-approve/const'
import AuthWrapper from '@/components/auth-wrapper'

interface IProps {
    type: ApplyChangeType
}

const ApplyChange = ({type = ApplyChangeType.View}: IProps) => {
    const { state } = useLocation()
    const tableRef = useRef<TableRefProps>(null)
    const navigate = useNavigate();
    const formRef = useRef<FormInstance>(null)
    const [form] = Form.useForm()
    const [summary, setSummary] = useState<any>({})

    const [projectInfo, setProjectInfo] = useState<any>()

    const [brief, setBrief] = useState<{id: number, applicationName?: string, applicationTime?: string, version?: string }>()
    const id = useMemo(() => {
        return state?.id
    }, [type])

    const getSummaryInfo = useMemoizedFn(async () => {
        const { data } = await getSummary(id)
        setSummary({
            ...data,
        })
        if (data.projectId) {
            getProjectInfo(data.projectId)
        }
    })
    const navigateToView = () => {
            navigate('/finance/pre-apply-management/pre-apply/view', { state: { id: summary?.id } })
        }
    const getPriceList = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap?.priceList[type](id)
        const newData = data.map((i: any) => {
            return {
                ...i,
                isChange: true,
                declarationType: String(i.declarationType),
                resourceCategory: String(i.resourceCategory),
            }
        })

        form.setFieldsValue({
            priceList: newData,
        })
    })

    useEffect(() => {
        if (id) {
            getSummaryInfo()
            getPriceList()
            getApplyBrief()
        }
    }, [id])

    const getApplyBrief = useMemoizedFn(async () => {
        const { data } = await applyChangeApiMap?.brief[type](id)
        if (data) {
            formRef.current?.setValues({
                ...data,
                applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD HH:mm:ss'),
            })
            setBrief(data)
        }
    })

    const getProjectInfo = useMemoizedFn(async (projectId: number) => {
        const { data } = await applyChangeApiMap?.projectInfo?.[type](id)
        const projectRes = await getProjectDetailById({
            id: projectId
        })
        const newData = {
            ...(data || {}),
            ...(projectRes?.data || {}),
        }
        console.log('newData', newData)
        setProjectInfo(newData)
    })

    const items = [
        {
            key: '1',
            label: '申请信息',
            children: <ApplyInfo type={type} id={id} dict={dict} />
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
            children: <ExecutionArea id={id} type={type} detailState={summary} dict={dict} />
        }
    ].filter(Boolean)

    return (
        <>
            <div className={modules.operation} style={{ marginLeft: '16px' }}>
                <div>
                    <span className={modules.headName}>预报单号 : {`${summary.code ?? ''}`}
                        <span>
                            {summary.sceneType ? `(${dict.finance_forecast_quotation_scene_type?.[summary.sceneType] ?? ''})` : ''}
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
                                {dict?.finance_forecast_quotation_status?.[summary.status] ?? ''}
                            </span> : null
                    }
                    {
                        summary.isSpecialApproval ?
                            <span className={modules.status} style={{ background: '#F1761C', color: '#ffffff' }}>
                                特批
                            </span> : null
                    }
                    
                </div>
                <AuthWrapper permissionId='/finance/pre-apply-management/pre-apply/view'>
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
                    return info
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
                        schema={changeApplySchema(true)}
                    />
                </div>
                <FormApplyList sceneType={summary.sceneType} id={id} type={type} detail={summary} dict={dict} productLineValue={summary?.productLineValue} form={form} ref={tableRef} />
            </div>
        </>
    )
}
export default ApplyChange
