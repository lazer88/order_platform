import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Collapse, CollapseProps, Spin, theme } from "antd";
import { BASE_PATH, toPath, stripPath } from '@/const'
import { CSSProperties, useCallback, useEffect, useState } from "react";
import { DownOutlined } from '@ant-design/icons';
import TableConfig from "@/components/table-config";
;
import { FileType, RowListType, TotalType } from "./interface";
import { changeStatusColors, getDataAndTotal, getSummarys, getTabColumns } from "./const";
import { getChangeApplyItemsById, getChangeApplyRecord } from "@/api/finance/pre-apply";
import dayjs from "dayjs";
import TitleBar from "@/components/title-bar";
import Style from '../../index.module.scss'
import NoData from "@/components/no-data";
import { useMemoizedFn } from "ahooks";
import { showStringByLength } from "@/utils/common";

interface IProps {
    dict: any;
    detail: any
}

const ChangeLog: React.FC<IProps> = props => {
    const { detail, dict } = props;

    const { token } = theme.useToken();
    const { state, pathname }: { state: any; pathname: string } = useLocation()
    const [activeKey, setActiveKey] = useState<number[]>([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState<boolean>(true);

    const [itemData, setItemData] = useState<{ data: Record<string, number | string>, listId: number[] }>({ data: {}, listId: [] })
    const [itemChildren, setItemChildren] = useState<Record<string, { update: boolean, rowListsDefault: RowListType[], changeDefaultDel: RowListType[], rowListsClass: RowListType[], changeCalssIIDel: RowListType[], }>>({})

    const toNavigate = useMemoizedFn((val) => {
        if (val.type === 5) {
            navigate('/consult/consult-price/device/view', {
                state: {
                    id: val.id,
                    status: 90,
                    type: 'inquiry',
                    tabName: 'device',
                }
            })
        } else {
            navigate('/consult/consult-second-order', {
                state: {
                    id: val.id,
                    sysCRM: true,
                }
            })
        }
    })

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
            navigateToView: toNavigate,
            type,
            pathname,
        }
        const columns = getTabColumns(param)

        return columns as any ?? []
    }, [state, dict, detail])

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
                        <span style={{ color: changeStatusColors[item.status] ?? '' }}>{dict?.finance_quotation_change_apply_status?.[item.status] ?? '--'}</span>
                        {item.status === 22 && <span
                            style={{
                                color: '#9D9D9D',
                            }}>
                            ({showStringByLength(item.processInstanceName ?? '', 12)})
                        </span>}
                    </div>
                </div>
                <div style={{ display: 'flex' }}>
                    <div style={{ marginRight: '16px' }}>
                        {item.status === 23 ? <a onClick={() => {
                            navigate('/finance/pre-apply/apply-change', { state: { ...state, changeType: 'edit' } })
                        }}>编辑</a> : <></>}
                    </div>
                    <div style={{ marginRight: '16px' }}>
                        {item.actionList?.includes('审批单') ? <a onClick={() => {
                            navigate('/finance/pre-apply/apply-change-approve', {
                                state: {
                                    ...state,
                                    businessKey: item.id,
                                    processInstanceId: item.processInstanceId,
                                    taskId: item.taskId,
                                }
                            })
                        }}>审批单</a> : <></>}
                    </div>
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

    const getItemChildren = useCallback((val: any, data: { rowListsDefault: RowListType[], changeDefaultDel: RowListType[], rowListsClass: RowListType[], changeCalssIIDel: RowListType[], }) => {
        return <div style={{ marginBottom: '16px' }}>
            <div className={Style.tableContainer}>
                <TableConfig
                    rowKey={'key'}
                    loading={val?.loading}
                    columns={columnsMerge('default')}
                    virtual={val?.rowSelect?.length > 20}
                    tableId={pathname}
                    dataSource={dataSourceDefault(data.rowListsDefault ?? [], data.changeDefaultDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, x: 4700 }}
                    rowClassName={(record: any) => {
                        if (record?.isDelete) {
                            return 'del-row'
                        } 
                        return ''
                    }}
                ></TableConfig>
                <div style={{ marginBottom: '16px', marginTop: '64px' }}>
                    <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>二类</span>} />
                </div>
                <TableConfig
                    rowKey={'key'}
                    loading={val?.loading}
                    columns={columnsMerge('classII')}
                    virtual={val?.rowSelectClassII?.length > 20}
                    tableId={`${pathname}-calssII`}
                    dataSource={dataSourceDefault(data.rowListsClass ?? [], data.changeCalssIIDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, x: 4700 }}
                    rowClassName={(record: any) => {
                        if (record?.isDelete) {
                            return 'del-row'
                        } 
                        return ''
                    }}
                ></TableConfig>
            </div>
        </div>
    }, [])

    useEffect(() => {
        if (state?.id) {
            getChangeApplyRecord(state?.id ?? 0).then((res: any) => {
                const listId: number[] = []
                const data = res.data?.reduce((acc: Record<number, Record<number, string | number>>, item: { id: number }) => {
                    acc[item.id] = item;
                    listId.push(item.id)
                    return acc;
                }, {} as Record<number, string | number>);
                setItemData({ data, listId })
                setLoading(false)
            }).catch(() => {
                setLoading(false)
            })
        }
        setLoading(false)
    }, [])

    const getItems = useCallback(() => {
        if (loading) return <Spin style={{ height: 300, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }} spinning={loading}></Spin>
        if (itemData?.listId?.length) {
            return itemData.listId?.map((id: number) => {
                return getItemLabel(itemData.data?.[id], activeKey.includes(id))
            })
        } else {
            return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '64px' }}>
                <NoData style={{
                    height: 250,
                }} />
            </div>
        }
    }, [loading, activeKey, itemData, itemChildren])

    const getItemData = async (keyList: string[]) => {
        keyList?.map(async (key) => {
            if (itemChildren?.[key]?.update) return
            const rowList: RowListType[] = [] // 接口数据
            const rowListsDefault: RowListType[] = [] // 默认清单商品
            const rowListsClass: RowListType[] = [] // 二类清单商品
            // 变更类型 = 删除
            const changeDefaultDel: RowListType[] = []
            const changeCalssIIDel: RowListType[] = []
            await getChangeApplyItemsById(Number(key)).then(({ data }) => {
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
            })
            rowList?.map(i => {
                // 区分默认和二类
                if (i.commodityClassification === 1) {
                    i.changeType === 3 ? changeDefaultDel.push(i) : rowListsDefault.push(i)
                } else {
                    i.changeType === 3 ? changeCalssIIDel.push(i) : rowListsClass.push(i)
                }
            })
            setItemChildren({
                ...itemChildren,
                [key]: {
                    rowListsDefault,
                    rowListsClass,
                    changeDefaultDel,
                    changeCalssIIDel,
                    update: true
                } as any
            })
        })
    }

    return (
        <>
            {getItems()}
        </>
    );
}

export default ChangeLog