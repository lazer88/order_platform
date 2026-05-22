import { Button, Collapse, CollapseProps, message, theme } from "antd";
import { CSSProperties, useCallback, useEffect, useState } from "react";
import { DownOutlined } from '@ant-design/icons';
import TableConfig from "@/components/table-config";
import { useLocation, useNavigate } from "react-router-dom";
import { FileType, RowListType, TableTypeRow, TotalType } from "./interface";
import { changeStatusColors, getDataAndTotal, getSummarys, getTabColumns } from "./const";
import { getChangeApplyRecord, getChangeApplyItemsById } from "@/api/finance/price-apply";
import dayjs from "dayjs";
import TitleBar from "@/components/title-bar";
import Style from '../style.module.scss'

interface IProps {
    dict: any;
    detail: any,
    isAdmin?: boolean
}

const ChangeLog: React.FC<IProps> = props => {
    const { detail, dict, isAdmin } = props;

    const { state, pathname }: { state: any; pathname: string } = useLocation()
    const [activeKey, setActiveKey] = useState<number[]>([]);
    const navigate = useNavigate();

    const [itemData, setItemData] = useState<{ data: Record<string, number | string>, listId: number[] }>({ data: {}, listId: [] })

    const [itemChildren, setItemChildren] = useState<Record<string, Partial<TableTypeRow>>>({})

    const [loading, setLoading] = useState<boolean>(false)

    const columnsMerge = useCallback((type) => {
        const param = {
            state,
            dict,
            detail,
            rowSelect: [],
            approvalConfig: {},
            setDelId: () => { },
            setDelClassIIId: () => { },
            setModalData: () => { },
            setChooseVisible: () => { },
            navigateToView,
            type,
            pathname,
        }
        const columns = getTabColumns(param)

        return columns as any ?? []
    }, [state, dict, detail])

    const navigateToView = (record: any) => {
        if (!record?.consultId) return message.error('咨询id不存在')

        const baseParams = {
            id: record.consultId,
            status: 90,
            type: 'inquiry',
            sysCRM: true,
            tabName: 'device'
        }

        let path = '';
        let params = { ...baseParams };

        switch (record.commodityClassification) {
            case 1: // 货期咨询
                path = '/consult/consult-price/device/view';
                params.tabName = 'device';
                break;

            case 2: // 价格咨询
                path = '/consult/consult-order';
                params.tabName = 'device';
                break;

            case 3: // 专用工具
            case 4: // 工程辅材
            case 5: // 备品备件
                // 根据询价类别确定子路径和标签页名称
                const inquiryCategory = record.inquiryCategory;
                const categoryPath = inquiryCategory === 2 ? 'coded' :
                    inquiryCategory === 3 ? 'uncoded' : 'device';

                path = `/consult/consult-price/${categoryPath}/view`;
                params.tabName = categoryPath;
                break;

            default:
                return; // 未知的商品分类，不进行导航
        }

        const fullPath = isAdmin ? `/admin${path}` : path;

        navigate(fullPath, { state: params });

    }

    const getItemLabel = (item: any, open: boolean) => {
        return <div style={{ marginBottom: '32px' }}>
            <div
                onClick={() => {
                    const keyList = activeKey.includes(item.id) ? activeKey.filter((i) => i !== item.id) : [...activeKey, item.id]
                    setActiveKey(keyList)
                    getItemData(keyList)
                }}
                style={{
                    backgroundColor: '#edecf6',
                    borderRadius: '8px 8px 0 0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px',
                    width: '100%'
                }}>
                <div style={{ display: 'flex' }}>
                    <div style={{ width: '300px', padding: '2px 10px 2px 0px' }}>
                        <span style={{ fontWeight: 'bold', color: '#9D9D9D' }}> 版本号：</span>
                        {item.version}{item.isInitialVersion ? ' （初始版本）' : ''}</div>
                    <div style={{ width: '250px', padding: '2px 10px', }}>
                        <span style={{ fontWeight: 'bold', color: '#9D9D9D' }}> 创建人：</span>
                        {item.createdName ?? '--'}</div>
                    <div style={{ width: '250px', padding: '2px 10px', }}>
                        <span style={{ fontWeight: 'bold', color: '#9D9D9D' }}> 创建时间：</span>
                        {item.createdTime ? dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
                    <div style={{ padding: '2px 10px' }}>
                        <span style={{ fontWeight: 'bold', color: '#9D9D9D' }}> 状态：</span>
                        <span style={{ color: changeStatusColors[item.status] ?? '' }}>{dict?.finance_price_application_change_apply_status?.[item.status] ?? '--'}</span></div>
                </div>
                <div style={{ display: 'flex' }}>
                    <div >
                        {open ? <a>收起</a> : <a>展开</a>}
                        <DownOutlined style={{ marginLeft: '4px' }} rotate={open ? 180 : 0} />
                    </div>
                </div>
            </div>
            <div
                style={{
                    border: '1px solid #F0F0F0',
                    padding: '0 16px',
                    borderRadius: '0 0 8px 8px',
                }}>
                <div style={{ margin: '16px 0px' }}>
                    <span style={{ fontWeight: 'bold', color: '#9D9D9D' }}> 变更说明：</span>
                    {item.changeDescription ?? '--'}</div>
                {
                    activeKey.includes(item.id) &&
                    getItemChildren(itemData.data?.[item.id], itemChildren?.[item.id] ?? {})
                }
            </div>
        </div>
    }

    const dataSourceDefault = useCallback((list: RowListType[], delList: RowListType[]) => {
        const total: TotalType = getSummarys(list) as TotalType
        const totalDeL: TotalType = getSummarys(delList) as TotalType
        const getList = getDataAndTotal(list, total, delList ?? [], totalDeL, state?.type)

        return getList

    }, [])

    const getItemChildren = useCallback((val: any, data: Partial<TableTypeRow>) => {
        return <div style={{ marginBottom: '16px' }}>
            <div className={Style.tableContainer}>
                <TableConfig
                    rowKey={'key'}
                    loading={loading}
                    columns={columnsMerge('default')}
                    virtual={((data?.rowListsDefault?.length || 0) + (data?.changeDefaultDel?.length || 0)) > 10}
                    tableId={pathname}
                    dataSource={dataSourceDefault(data.rowListsDefault ?? [], data.changeDefaultDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, }}
                ></TableConfig>
                <div style={{ marginBottom: '16px', marginTop: '64px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>二类</span>} />
                </div>
                <TableConfig
                    rowKey={'key'}
                    loading={loading}
                    columns={columnsMerge('classII')}
                    virtual={((data?.rowListsClassII?.length || 0) + (data?.changeClassIIDel?.length || 0)) > 10}
                    tableId={`${pathname}-calssII`}
                    dataSource={dataSourceDefault(data.rowListsClassII ?? [], data.changeClassIIDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700 }}
                ></TableConfig>
                <div style={{ marginBottom: '16px', marginTop: '64px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>专用工具</span>} />
                </div>
                <TableConfig
                    rowKey={'key'}
                    loading={loading}
                    columns={columnsMerge('tools')}
                    virtual={((data?.rowListsTools?.length || 0) + (data?.changeToolsDel?.length || 0)) > 10}
                    tableId={`${pathname}-tools`}
                    dataSource={dataSourceDefault(data.rowListsTools ?? [], data.changeToolsDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, }}
                ></TableConfig>
                <div style={{ marginBottom: '16px', marginTop: '64px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>工程辅材</span>} />
                </div>
                <TableConfig
                    rowKey={'key'}
                    loading={loading}
                    columns={columnsMerge('auxiliary')}
                    virtual={((data?.rowListsAuxiliary?.length || 0) + (data?.changeAuxiliaryDel?.length || 0)) > 10}
                    tableId={`${pathname}-auxiliary`}
                    dataSource={dataSourceDefault(data.rowListsAuxiliary ?? [], data.changeAuxiliaryDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, }}
                ></TableConfig>
                <div style={{ marginBottom: '16px', marginTop: '64px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>备品备件</span>} />
                </div>
                <TableConfig
                    rowKey={'key'}
                    loading={loading}
                    columns={columnsMerge('spareParts')}
                    virtual={((data?.rowListsAuxiliary?.length || 0) + (data?.changeSparePartsDel?.length || 0)) > 10}
                    tableId={`${pathname}-spareParts`}
                    dataSource={dataSourceDefault(data.rowListsSpareParts ?? [], data.changeSparePartsDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, }}
                ></TableConfig>
            </div>
        </div>
    }, [columnsMerge, dataSourceDefault, loading, pathname])


    useEffect(() => {
        state?.id && getChangeApplyRecord(state?.id).then((res: any) => {
            const listId: number[] = []
            const data = res.data?.reduce((acc: Record<number, Record<number, string | number>>, item: { id: number }) => {
                acc[item.id] = item;
                listId.push(item.id)
                return acc;
            }, {} as Record<number, string | number>);
            setItemData({ data, listId })
        })
    }, [])

    const getItems = useCallback(() => {
        return itemData.listId?.map((id: number) => {
            return getItemLabel(itemData.data?.[id], activeKey.includes(id))
        })
    }, [activeKey, itemData, itemChildren])

    const getItemData = async (keyList: string[]) => {
        await Promise.all(keyList.map(async (key) => {
            if (itemChildren?.[key]?.update) return
            setLoading(true)
            const rowList: RowListType[] = [] // 接口数据
            // 初始化分类数组
            const rowListsDefault: RowListType[] = [];
            const rowListsClassII: RowListType[] = [];
            const rowListsTools: RowListType[] = [];
            const rowListsAuxiliary: RowListType[] = [];
            const rowListsSpareParts: RowListType[] = [];

            // 删除分类数组
            const changeDefaultDel: RowListType[] = [];
            const changeClassIIDel: RowListType[] = [];
            const changeToolsDel: RowListType[] = [];
            const changeAuxiliaryDel: RowListType[] = [];
            const changeSparePartsDel: RowListType[] = [];
            try {
                const { data } = await getChangeApplyItemsById(Number(key))
                data.map((i: RowListType) => {
                    // 过滤掉 null、undefined 和 ''
                    const filteredI = Object.fromEntries(
                        Object.entries(i).filter(([_, value]) =>
                            value !== null && value !== undefined && value !== ''
                        )
                    );
                    const list: any = {
                        ...filteredI,
                        key: i.id.toString(),
                        updateType: 'get',
                    }
                    rowList.push(list)
                })
            } catch (error) {
                setLoading(false)
                console.error(`获取变更申请明细失败: ${error}`)
            }

            // 分类处理数据
            rowList.forEach((i: any) => {
                if (i.commodityClassification === 1) {
                    i.changeType === 3 ? changeDefaultDel.push(i) : rowListsDefault.push(i);
                } else if (i.commodityClassification === 2) {
                    i.changeType === 3 ? changeClassIIDel.push(i) : rowListsClassII.push(i);
                } else if (i.commodityClassification === 3) {
                    i.changeType === 3 ? changeToolsDel.push(i) : rowListsTools.push(i);
                } else if (i.commodityClassification === 4) {
                    i.changeType === 3 ? changeAuxiliaryDel.push(i) : rowListsAuxiliary.push(i);
                } else if (i.commodityClassification === 5) {
                    i.changeType === 3 ? changeSparePartsDel.push(i) : rowListsSpareParts.push(i);
                }
            });

            setLoading(false)
            setItemChildren(prev => ({
                ...prev,
                [key]: {
                    rowListsDefault,
                    rowListsClassII,
                    rowListsTools,
                    rowListsAuxiliary,
                    rowListsSpareParts,
                    changeDefaultDel,
                    changeClassIIDel,
                    changeToolsDel,
                    changeAuxiliaryDel,
                    changeSparePartsDel,
                    update: true
                } as any
            }))
        }))
    }

    return (
        <>
            {getItems()}
        </>
    );
}

export default ChangeLog