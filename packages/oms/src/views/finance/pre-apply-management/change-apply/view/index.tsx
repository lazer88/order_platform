import { Descriptions, Typography, Spin, Table, Tabs } from "@shared/deps/antd"
import { useCallback, useEffect, useRef, useState } from "@shared/deps/react";
import { getApplyInfo, getBrief, getChangeApplyList, getSummary } from "@/api/finance/forecast/change-apply";
import OppoInfo from '@shared/src/views/pre-apply/components/oppoty-info'
import ContractInfo from '@shared/src/views/pre-apply/components/contract-info'
import { useLocation, useNavigate } from "react-router-dom";
import { DictHandler, formatTime } from "@/utils";
import { STRUCTURE } from "@/utils/dict.handler";
import ApplyInfo from "./components/apply-info";
import TitleBar from "@/components/title-bar";
import dayjs from "@shared/deps/dayjs";
import TableConfig from "@/components/table-config";
import { changeApplyTableColumns } from "../../config";
import DetailInfo from "../../pre-apply/view/components/detail-info";
import BriefInfo from "../../pre-apply/view/components/brief-info";
import { BriefInfoType } from "../../pre-apply/view/interface";
import { DescriptionsItemType } from "antd/lib/descriptions";
import { getDataAndTotal } from "../../pre-apply/view/components/change-apply-record/const";
import { getSummarys } from "@/views/finance/price-apply/components/change-apply-record/const";
import { RowListType, TotalType } from "../../pre-apply/view/components/change-apply-record/interface";

const dict = await DictHandler(
    `consult_order_delivery_status,finance_forecast_quotation_scene_type,commodity_product_line_value,consult_product_type,finance_price_application_status`,
    { structure: STRUCTURE.OBJECT_MAP }
)

interface TabConfig {
    key: string;
    label: string;
    children: React.ComponentType<{ data: any; status: number }>;
}
export default (() => {
    // const 
    const { state } = useLocation()
    const navigate = useNavigate();
    const [activeKey, setActiveKey] = useState('tab1');
    const loadedTabs = useRef<Set<string>>(new Set());
    const [loading, setLoading] = useState<boolean>(false)
    const [detail, setDetail] = useState<{
        projectId?: number; contractId?: number; changeList: RowListType[]; changeInfo: any;
        briefInfo: BriefInfoType;
    }>()
    const getInfomation = async () => {
        const res = await getSummary(state.id)
        const applyRes = await getApplyInfo(state.id)
        const changeBriefRes = await getBrief(state.id)
        const changeListRes = await getChangeApplyList(state.id)
        setDetail({
            ...res.data,
            briefInfo: {
                ...res.data,
                productLineValue: res.data.productLineValue ? dict?.commodity_product_line_value?.[res.data.productLineValue] : '--',
                        endTime: res.data.startTime ? formatTime(res.data.endTime) : '--',
                        startTime: res.data.startTime ? formatTime(res.data.startTime) : '--',
            },
            applyInfo: applyRes.data,
            changeInfo: changeBriefRes.data,
            changeList: changeListRes.data
        })
        console.log({changeInfo: changeBriefRes.data,})
    }   
    useEffect(() => {
        state?.id && getInfomation()
    }, [state?.id])
    
    // Tab 配置
    const tabConfigs = [{
        label: '申请信息', key: 'tab1',
        children: <ApplyInfo id={ state.id} dict={dict} />
    },
    ... !!detail?.projectId ? [{
        label: '项目信息', key: 'list3',
        children: <OppoInfo id={detail.projectId} dict={dict} />
    }]:[],
    ... !!detail?.contractId ? [{
        label: '合同信息', key: 'li2st',
        children: <ContractInfo
            id={detail.contractId}
            dict={dict}
        />
    }]:[],
        // ... 其他 6 个 tab 配置
    ];
    // 切换 Tab 时加载数据
    const handleTabChange = async (key: string) => {
        setActiveKey(key);

        // 如果已经加载过，直接返回
        if (loadedTabs.current.has(key)) {
            return;
        }

        const config = tabConfigs.find(t => t.key === key);
        if (!config) return;

        
    };
        const dataSourceDefault = useCallback((list: RowListType[], delList: RowListType[]) => {
            const total: TotalType = getSummarys(list) as TotalType
            const totalDeL: TotalType = getSummarys(delList) as TotalType
            const getList = getDataAndTotal(list, total, delList ?? [], totalDeL, state?.type)
    
            return getList as (RowListType | TotalType)[]
    
        }, [])
    const navigateToView = (path: string, params: Object) => {
                navigate(path, { state: params })
            }
    const applicationConfig = [{
        label: '申请人', key: 'applicantName',
    }, {
        label: '申请时间', key: 'applicationTime', render: (_: number) => _? dayjs(_).format('YYYY-MM-DD hh:mm:ss'): '--'
        }, {
        label: '变更说明', key: 'changeDescription', span: 3
    }]
    // 初始加载第一个 tab
    useEffect(() => {
    }, []);
    return (
        <div>
            {detail && <BriefInfo briefInfo={detail.briefInfo} btn={<Typography.Link onClick={() => navigateToView('/admin/finance/pre-apply-management/pre-apply/view', {id: detail.briefInfo.id})}>查看</Typography.Link>} />}
            <Tabs activeKey={activeKey} onChange={handleTabChange} items={tabConfigs}>
            </Tabs>

            <div>
                <TitleBar label='变更申请' extra={<span>版本号{ detail?.changeInfo.version}</span> } />
                <Descriptions column={3} items={applicationConfig.map(o => ({...o,children: o.render? o.render(detail?.changeInfo?.[o.key]):detail?.changeInfo?.[o.key] })) as DescriptionsItemType[]}></Descriptions>
                
                <TableConfig
                    columns={changeApplyTableColumns(dict, navigateToView)}
                    dataSource={dataSourceDefault(detail?.changeList.filter((o: any) => o.changeType !== 3) || [],detail?.changeList.filter((o: any) => o.changeType == 3) ??[]) as any}
                    scroll={{ y: 700, x: 4700 }}
                    pagination={false}
                />
            </div>
        </div>
    )
})