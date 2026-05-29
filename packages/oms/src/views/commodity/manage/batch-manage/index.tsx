import { Button, message, Space, Steps } from '@shared/deps/antd';
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from '@shared/deps/react';
import ImportCommodity from "./components/import-commodity";
import UpdateSeries from "./components/update-series";
import UpdateMiddlePlatform from "./components/update-middle-platform";
import UpdateInfomation from "./components/update-commodity-infomation";
import UpdateMallInfomation from "./components/update-mall-infomation";
import AutoEnable from "./components/auto-enable";
import modules from './index.module.scss'
import { handleAutoSetup, handleCommodityInfo, handleMallInfo, handleMiddleCommodity, handleSeries } from "@/api/commodity/batch";
import ResultModal from "@/components/result-modal";
import { useNavigate } from "react-router-dom";
import { Results } from "./interface";
const Index = () => {
    const ref = useRef<any>()
    const navigate = useNavigate()
    const [tableData, setTableData] = useState<any>([])
    const [ids, setIds] = useState<any>([])
    const [commodityIds, setCommodityIds] =useState<any>([])
    const [result, setResult] = useState<any>({visible: false})
    const [current, setCurrent] = useState(0);
    
    // 导入完成
    const onHandleImport = () => {
        const { getData }: { getData: Function } = ref.current
        const data = getData()
        setTableData(data)
        next()
    }
    const onHandleUpdateSeries = () => {
        const { getSeriesData }: { getSeriesData: Function } = ref.current
        getSeriesData().then((res:any) => {
            setTableData(res)
            handleSeries({ commodityList: res }).then(res => {
                formatResultData(res.data, '维护大小类系列成功')
            })
            
        })
    }
    const onHandleUpdateMiddlePlatform = () => {
        handleMiddleCommodity(ids).then(res => {
            if (res.data) {
                setCommodityIds(res.data.commodityIdList)
                formatResultData(res.data, '更新商品(中台)成功')
            }
        })
    }
    const onHandleInfomation = () => {
        const { getInfoData }: { getInfoData: Function } = ref.current
        const data = getInfoData()
        handleCommodityInfo({ commodityList: data }).then(res => {
            if (res.data) {
                formatResultData(res.data,'维护商品信息成功')
            }
        })
    }

    const onHandleMallInfo = () => {
        const { getMallData }: { getMallData: Function } = ref.current
        const data = getMallData()
        handleMallInfo({ commodityList: data}).then(res => {
            if (res.data) {
                formatResultData(res.data,'维护商城信息成功')
            }
        })
    }

    const onHandleAutoSale = () => {
        const { getAutoData }: { getAutoData: Function } = ref.current
        const data = getAutoData()
        handleAutoSetup({commodityList: data}).then((res) => {
            if (res.data) {
                
                formatResultData(res.data, '自动启用上架设置成功',() => navigate(toAdminPath('/commodity/manage')))
            }
        }).catch((err) => {
            
        });
    }
    const formatResultData = (data: Results, successText: string,func = next) => {
        if (data.failNum > 0) {
            setResult({
                visible: true,
                failList: data.failCommodityList,
                failureCount: data.failNum,
                successCount: data.successNum,
                onOk: () => {
                    setResult({ visible: false })
                    // func?.()
                }
            })
        } else {
            message.success(successText)
            func?.()
        }
    }
    const onImportSuccess = (res: any) => {
        setIds((prev: number[]) => prev.concat(res.middlePlatformCommodityIds))
        res.failNum > 0 && setResult({
            visible: true,
            failList: res.failCommodityList,
            failureCount: res.failNum,
            successCount: res.successNum,
            tableColumns: [{ title: '序号', dataIndex: 'index',render:(_:any,record: any, index: number) => index+1 },{ title: '商品编码', dataIndex: 'commodityCode' }, { title: '失败原因', dataIndex: 'failReason' }]
        })
        // formatResultData(res)
    }
    const next = () => {
        setCurrent(current + 1);
    };
    
    const prev = () => {
        setCurrent(current - 1);
    };
    const steps = useMemo(() => [
        {
            title: '导入商品',
            content: <ImportCommodity
                tableRef={ref}
                ids={ids}
                onChangeIds={(ids: number[])=> setIds(ids)}
                onImportSuccess={onImportSuccess}
            />,
            footer: [{
                label: '取消',
                key: 'cancel',
                type: 'default',
                onClick: () => navigate(toAdminPath('/commodity/manage'))
            },{
                label: '下一步',
                key: 'next',
                disabled:ids.length == 0,
                type: 'primary',
                onClick: onHandleImport
            }]
        },
        {
            title: '维护大小系列',
            content: <UpdateSeries tableRef={ref} ids={ids} fieldsData={tableData} />,
            footer: [{
                label: '上一步',
                key: 'cancel',
                type: 'default',
                onClick: () => prev()
            },{
                label: '提交商品类目，并进入下一步',
                key: 'next',
                type: 'primary',
                onClick: onHandleUpdateSeries
            }]
        },
        {
            title: '更新商品（中台）',
            content: <UpdateMiddlePlatform tableData={tableData} />,
            footer: [{
                label: '上一步',
                key: 'cancel',
                type: 'default',
                onClick: () => prev()
            },{
                label: '更新商品（中台），并进入下一步',
                key: 'next',
                type: 'primary',
                onClick:onHandleUpdateMiddlePlatform
            }]
        },
        {
            title: '维护商品信息',
            content: <UpdateInfomation tableRef={ref} tableData={tableData} ids={commodityIds } />,
            footer: [{
                label: '上一步',
                key: 'cancel',
                type: 'default',
                onClick: () => prev()
            },{
                label: '提交商品信息，并进入下一步',
                key: 'next',
                type: 'primary',
                onClick: onHandleInfomation
            }]
        },
        {
            title: '维护商城信息',
            content: <UpdateMallInfomation tableRef={ref} ids={commodityIds} tableData={tableData }/>,
            footer: [{
                label: '上一步',
                key: 'cancel',
                type: 'default',
                onClick: () => prev()
            },{
                label: '提交商城信息，并进入下一步',
                key: 'next',
                type: 'primary',
                onClick: onHandleMallInfo
            }]
        }, {
            title: '自动启用上架设置',
            content: <AutoEnable tableRef={ref} ids={commodityIds} />,
            footer: [{
                label: '上一步',
                key: 'cancel',
                type: 'default',
                onClick: () => prev()
            },{
                label: '提交自动启用上架设置，并完成',
                key: 'next',
                type: 'primary',
                onClick: onHandleAutoSale
            }]
        }
    ], [ref, tableData, current,ids]);
    const items = steps.map((item) => ({ key: item.title, title: item.title }));
    return (
        <div style={{paddingBottom: 60}}>
            <div style={{ margin: '24px 80px' }}>
                <Steps current={current} items={items} />
                </div> 
            <div >{steps[current]?.content}</div>
            <div className={modules["bottom-btn"]}>
                <Space>
                    {
                        steps[current].footer?.map(item => <Button key={item.key} disabled={ item.disabled} type={(item.type as "primary" | "default" | "link" | "text" | "dashed")} onClick={item.onClick}>{item.label}</Button>)
                    }
                </Space>

            </div>
            {result.visible && <ResultModal title={ '批量操作结果'} tableColumns={[{ title: '序号', dataIndex: 'index',render:(_:any,record: any, index: number) => index+1 }, { title: '类目', dataIndex: 'commodityPathName' },{ title: '商品编码', dataIndex: 'commodityCode' }, { title: '失败原因', dataIndex: 'failReason' }]}  onOk={() => setResult({ visible: false })} {...result} />}
        </div>
    );
}

export default Index;