import { Descriptions, message, Spin, Table, Tabs } from "@shared/deps/antd"
import { useEffect, useRef, useState } from "@shared/deps/react";
import { getApplyInfo, getBrief, getChangeApplyList, getSummary } from "@/api/finance/forecast/change-apply";
import OppoInfo from '@shared/src/views/pre-apply/components/oppoty-info'
import ContractInfo from '@shared/src/views/pre-apply/components/contract-info'
import { useLocation, useNavigate } from "react-router-dom";
import { DictHandler } from "@/utils";
import { STRUCTURE } from "@/utils/dict.handler";
import ApplyInfo from "./components/apply-info";
import TitleBar from "@/components/title-bar";
import dayjs from "@shared/deps/dayjs";
import TableConfig from "@/components/table-config";
import { changeApplyTableColumns } from "../../config";

const dict = await DictHandler(
    `consult_order_delivery_status,finance_forecast_quotation_scene_type,oppty_participation_mode,consult_product_type,finance_price_application_status`,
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
    // 使用 useRef 存储已加载的数据（内存缓存）
    const dataCache = useRef<Record<string, any>>({});
    // 记录已加载过的 tab，避免重复请求
    const loadedTabs = useRef<Set<string>>(new Set());
    const [loading, setLoading] = useState<boolean>(false)
    const [detail, setDetail] = useState<{ projectId?: number; contractId?: number; changeList: any; changeInfo: any;}>()
    const getInfomation = async () => {
        const res = await getSummary(state.id)
        const applyRes = await getApplyInfo(state.id)
        const changeBriefRes = await getBrief(state.id)
        const changeListRes = await getChangeApplyList(state.id)
        setDetail({
            ...res.data,
            applyInfo: applyRes.data,
            changeInfo: changeBriefRes.data,
            changeList: changeListRes.data
        })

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
    const navigateToView = (path: string, params: Object) => {
                navigate(path, { state: params })
            }
    const applicationConfig = [{
        label: '申请人', key: 'applicantName',
    }, {
        label: '申请时间', key: 'applicationTime', render: (_: number) => _? dayjs(_).format('YYYY-MM-DD hh:mm:ss'): '--'
        }, {
        label: '变更说明', key: 'changeDescription'
    }]
    // 初始加载第一个 tab
    useEffect(() => {
    }, []);
    return (
        <div>

            <Tabs activeKey={activeKey} onChange={handleTabChange} items={tabConfigs}>
            </Tabs>

            <div>
                <TitleBar label='变更申请' />
                <Descriptions items={applicationConfig.map(o => ({...o,children: o.render? o.render(detail?.changeInfo?.[o.key]):detail?.changeInfo?.[o.key] })) }></Descriptions>
                <TableConfig
                    columns={changeApplyTableColumns(dict, navigateToView)}
                    dataSource={detail?.changeList || []}
                    scroll={{ y: 700, x: 4700 }}
                />
            </div>
        </div>
    )
})