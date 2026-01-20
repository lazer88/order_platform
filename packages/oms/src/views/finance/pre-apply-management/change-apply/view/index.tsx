import { message, Spin, Table, Tabs } from "@shared/deps/antd"
// import ForecastTable from "./components/list-table";
import { PriceReviewStatus, SceneType, ForecastDataItem, ModificationRecordItem } from "../interface";
import { useEffect, useRef, useState } from "@shared/deps/react";
import ProjectInformation from "@/views/finance/price-apply/components/project-information";
// import ModificationRecordTable, { generateSampleData } from "./components/modify-record";
// import { useEffect, useRef, useState } from "@shared/deps/react";
import { getMultipleTabData } from "./service";
import ContractInformation from "@/views/finance/price-apply/components/contract-information";
// import detailInfo from "./components/detail-info";
// import projectInfo from "./components/project-info";
// import contractInfo from "./components/contract-info";
// import usageInfo from "./components/usage-info";
// import changeRecord from "./components/change-record";
interface TabConfig {
    key: string;
    label: string;
    api: () => void; // 接口函数
    component: React.ComponentType<{ data: any; sceneType: SceneType; status: number }>;
}
export default (() => {
    // const 
    const [activeKey, setActiveKey] = useState('tab1');
    // 使用 useRef 存储已加载的数据（内存缓存）
    const dataCache = useRef<Record<string, any>>({});
    // 记录已加载过的 tab，避免重复请求
    const loadedTabs = useRef<Set<string>>(new Set());
    const [loading, setLoading] = useState<boolean>(false)

    // Tab 配置
    const tabConfigs: TabConfig[] = [{
        label: '申请信息', key: 'tab1',
        api: () => { },
        component: ForecastTable
    },
    {
        label: '项目信息', key: 'list3',
        api: () => () => { },
        component: <ProjectInformation detailState={state} dict={dict} />
    },
    {
        label: '合同信息', key: 'li2st',
        api: () => () => { },
        component: <ContractInformation
            detailState={state?.detail}
            contractTable={state?.contractTable}
            dict={dict}
        />
    },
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

        try {
            setLoading(true);
            const data = await getMultipleTabData('1', [key]);
            console.log(data)
            dataCache.current[key] = data.find(i => i.key == key)?.data;
            loadedTabs.current.add(key);
        } catch (error) {
            message.error(`加载${config.label}失败`);
        } finally {
            setLoading(false);
        }
    };

    // 初始加载第一个 tab
    useEffect(() => {
        handleTabChange('tab1');
    }, []);

    const renderTabContent = () => {
        const config = tabConfigs.find(t => t.key === activeKey);
        if (!config) return null;

        const TabComponent = config.component;
        const data = dataCache.current[activeKey];

        if (!loadedTabs.current.has(activeKey)) {
            return <Spin spinning={loading} />;
        }

        return <TabComponent data={data} status={1}
            sceneType={SceneType.CHANNEL} />;
    };

    return (
        <div>
            <Tabs activeKey={activeKey} onChange={handleTabChange} items={tabConfigs}>
            </Tabs>
            <div style={{ marginTop: 20 }}>
                {renderTabContent()}
            </div>
        </div>
    )
})