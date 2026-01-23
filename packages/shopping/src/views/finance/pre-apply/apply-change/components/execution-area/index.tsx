import { getRegionScopeForChangeApply } from '@/api/finance/apply-change'
import { IGetRegionScopeForChangeApplyUsingGET1Res } from '@/interface/finance/apply-change'
import { Table } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import { useMemoizedFn } from 'ahooks'
import { applyChangeApiMap, ApplyChangeType } from '../../const'


export interface ExecutionAreaProps {
    detailState?: any
    dict?: any
    type: ApplyChangeType
}



const ExecutionArea = (props: ExecutionAreaProps) => {
    const { detailState, dict, type } = props
    const [regionList, setRegionList] = useState<IGetRegionScopeForChangeApplyUsingGET1Res[]>([])
    const getRegion = useMemoizedFn(async () => {
        if (detailState?.id) {
            const res = await applyChangeApiMap.excutionArea[type](detailState.id)
            setRegionList(res?.data || [])
        }
    })
    useEffect(() => {
        if (detailState?.id) {
            getRegion()
        }
    }, [detailState?.id])



    const columns: ColumnsType<IGetRegionScopeForChangeApplyUsingGET1Res> = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            width: 80,
            render: (_: any, __: any, index: number) => index + 1,
        },
        {
            title: '商用区域所在地',
            dataIndex: 'commercialAreaLocation',
            key: 'commercialAreaLocation',
        },
        {
            title: '客户名称',
            dataIndex: 'channelOutletsName',
            key: 'channelOutletsName',
        },
    ]

    return (
        <div style={{ padding: '16px', backgroundColor: '#fff' }}>
            <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', fontSize: '14px' }}>
                <span style={{ fontWeight: 500, marginRight: '8px', color: '#333' }}>区域范围: {dict?.finance_forecast_quotation_region_scope_config?.[detailState?.regionScopeConfig] ?? ''}</span>
                <span style={{ color: '#666' }}>{detailState?.regionScope}</span>
            </div>
            <Table
                columns={columns}
                dataSource={regionList}
                rowKey={'channelOutletsId'}
                pagination={false}
                bordered={false}
            />
        </div>
    )
}

export default ExecutionArea
