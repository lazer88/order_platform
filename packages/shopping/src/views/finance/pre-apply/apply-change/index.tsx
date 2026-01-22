import { useState, useRef, useEffect } from 'react'
import { Tabs } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'
import { detailsInfo, dict, changeApplySchema } from './const'
import { showStringByLength } from '@/utils/common'
import { getOrderStatusColor } from '../../price-apply/components/const'
import ApplyInfo from './components/apply-info'
import ProjectInfo from './components/project-info'
import ContractInfo from './components/contract-info'
import ExecutionArea from './components/execution-area'
import FormRender, { FormInstance } from '@/components/form-render'
import FormApplyList from './components/form-apply-list'
import { useLocation } from 'react-router-dom'
import { TableRefProps } from '@/components/table-render'
import { Form } from 'antd/lib'
import { getSummaryInfoForChangeApply } from '@/api/finance/apply-change'
import { useMemoizedFn } from 'ahooks'
import { getStatusColor } from '../view/config'

const ApplyChange = () => {
    const { state } = useLocation()
    const tableRef = useRef<TableRefProps>(null)
    const formRef = useRef<FormInstance>(null)
    const [form] = Form.useForm()

    const [summary, setSummary] = useState<any>({})

    const getSummary = useMemoizedFn(async () => {
        const { data } = await getSummaryInfoForChangeApply(state.id)
        setSummary({
            ...data,
            productLineValue: dict.commodity_product_line_value?.[data.productLineValue!] ?? data?.productLineValue,
        })
    })

    useEffect(() => {
        if (state?.id) {
            getSummary()
        }

    }, [state?.id])
    // useEffect(() => {
    //     formRef.current?.setValues(summary)
    // }, [summary])

    const items = [
        {
            key: '1',
            label: '申请信息',
            children: <ApplyInfo detailState={summary} dict={dict} />
        },
        summary.projectCode && {
            key: '2',
            label: '项目信息',
            children: <ProjectInfo detailState={summary} dict={dict} />
        },
        summary.contractId && {
            key: '3',
            label: '合同信息',
            children: <ContractInfo detailState={summary} dict={dict} />
        },
        summary.sceneType === 2 && { // 总部经营部门申报
            key: '4',
            label: '执行区域',
            children: <ExecutionArea detailState={summary} dict={dict} />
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
                        summary.nature === 2 &&
                        <span style={{ marginLeft: '6px' }}>预估</span>
                    }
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
                                [1, 2].includes(item.type) ? showStringByLength(summary[item.value] ?? '--', item.type == 1 ? 5 : 12) : summary[item.value] ?? ''
                            }
                        </div>
                    </div>
                    return item.type === 4 ? ([70, 33, 68, 39].includes(summary.status) && summary.nature === 1) ? info : <></> : info
                })}
            </div>
            <div style={{ background: '#fff', padding: '0 16px' }}>
                <Tabs items={items} />
            </div>
            <div style={{ background: '#fff', padding: '16px', marginTop: '16px' }}>
                <TitleBar label="变更申请" />
                <div style={{ marginTop: '16px' }}>
                    <FormRender
                        ref={formRef}
                        schema={changeApplySchema(false)}
                    />
                </div>
            </div>
            <FormApplyList form={form} type={state?.type} ref={tableRef} />
        </>
    )
}
export default ApplyChange
