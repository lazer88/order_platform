import { Collapse, CollapseProps, theme } from "antd";
import { CSSProperties, useCallback, useEffect, useState } from "react";
import { DownOutlined } from '@ant-design/icons';
import TableConfig from "@/components/table-config";
import { useLocation, useNavigate } from "react-router-dom";
import { FileType, RowListType, TotalType } from "./interface";
import { changeStatusColors, getDataAndTotal, getSummarys, getTabColumns, titleBar } from "./const";
import { getChangeApplyRecord, getChangeApplyItemsById } from "@/api/finance/price-apply";
import dayjs from "dayjs";

interface IProps {
    dict: any;
    detail: any
}

const ChangeLog: React.FC<IProps> = props => {
    const { detail, dict } = props;

    const { token } = theme.useToken();
    const { state, pathname }: { state: any; pathname: string } = useLocation()
    const [activeKey, setActiveKey] = useState<string[]>([]);
    const navigate = useNavigate();
    const panelStyle: React.CSSProperties = {
        // marginBottom: 24,
        background: '#ffffff',
        borderRadius: token.borderRadiusLG,
        border: 'none',
    };

    const [itemData, setItemData] = useState<Record<string, Record<string, number | string>>>({})
    const [itemChildren, setItemChildren] = useState<Record<string, { update: boolean, rowListsDefault: RowListType[], changeDefaultDel: RowListType[], rowListsClass: RowListType[], changeCalssIIDel: RowListType[], }>>({})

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
            navigateToView: (path: string, params: Object) => {
                navigate(path, { state: params })
            },
            type,
            pathname,
        }
        const columns = getTabColumns(param)

        return columns as any ?? []
    }, [state, dict, detail])

    const getItemLabel = (item: { version: string, createdName: string, createdTime: number, status: number, isInitialVersion: boolean }, open: boolean) => {
        return <div
            style={{
                backgroundColor: '#e8f4ff',
                borderRadius: '4px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '15px',
                width: '100%'
            }}>
            <div style={{ display: 'flex' }}>
                <div style={{ width: '300px', padding: '2px 10px', borderRadius: '4px', backgroundColor: '#c9e6ff', }}>版本号：{item.version}{item.isInitialVersion ? ' （初始版本）' : ''}</div>
                <div style={{ marginLeft: '40px', padding: '2px 10px', }}>创建人：{item.createdName ?? '--'}</div>
                <div style={{ marginLeft: '40px', padding: '2px 10px', }}>创建时间：{item.createdTime ? dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
                <div style={{ marginLeft: '40px', padding: '2px 10px' }}>状态：<span style={{ color: changeStatusColors[item.status] ?? '' }}>{dict?.finance_price_application_change_apply_status?.[item.status] ?? '--'}</span></div>
            </div>
            <div style={{ display: 'flex' }}>
                {/* <div style={{ marginRight: '16px' }}>
                    {item.status === 1 ? <a>审批单</a> : <></>}
                </div> */}
                <div >
                    {open ? <a>收起</a> : <a>展开</a>}
                    <DownOutlined style={{ marginLeft: '4px' }} rotate={open ? 180 : 0} />
                </div>
            </div>
        </div>
    }

    const dataSourceDefault = useCallback((list: RowListType[], delList: RowListType[]) => {
        const total: TotalType = getSummarys(list) as TotalType
        const totalDeL: TotalType = getSummarys(delList) as TotalType
        const getList = getDataAndTotal(list, total, delList ?? [], totalDeL, state?.type)

        return getList

    }, [])

    const getItemChildren = useCallback((val: { changeDescription: string, loading: boolean }, data: { rowListsDefault: RowListType[], changeDefaultDel: RowListType[], rowListsClass: RowListType[], changeCalssIIDel: RowListType[], }) => {

        return <div
            style={{
                padding: '0px 15px 15px 25px',
                border: '1px solid #e8f4ff',
                position: 'relative',
                top: '-20px',
            }}>
            <div style={{ margin: '16px 0px' }}>变更说明：{val.changeDescription}</div>
            <div>
                <TableConfig
                    rowKey={'key'}
                    loading={val?.loading}
                    columns={columnsMerge('default')}
                    // virtual={val?.rowSelect?.length > 20}
                    tableId={pathname}
                    dataSource={dataSourceDefault(data.rowListsDefault ?? [], data.changeDefaultDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700, }}
                ></TableConfig>
                <div style={{ marginBottom: '16px' }}>
                    {titleBar({ label: '二类', marginTop: '64px' })}
                </div>
                <TableConfig
                    rowKey={'key'}
                    loading={val?.loading}
                    columns={columnsMerge('classII')}
                    // virtual={val?.rowSelectClassII?.length > 20}
                    tableId={`${pathname}-calssII`}
                    dataSource={dataSourceDefault(data.rowListsClass ?? [], data.changeCalssIIDel ?? [])}
                    pagination={false}
                    scroll={{ y: 700 }}
                ></TableConfig>
            </div>
        </div>
    }, [])

    const getItems: () => CollapseProps['items'] = useCallback(() => {
        return Object.values(itemData)?.map((item: any) => {
            return {
                key: item.id,
                label: getItemLabel(item, activeKey.includes(item.id + '')),
                children: getItemChildren(item, itemChildren?.[item.id] ?? {}),
                style: panelStyle,
                showArrow: false,
            }
        })
    }, [activeKey, itemData, itemChildren])


    useEffect(() => {
        state?.id && getChangeApplyRecord(state?.id).then((res: any) => {
            const data = res.data?.reduce((acc: Record<number, Record<number, string | number>>, item: { id: number }) => {
                acc[item.id] = item;
                return acc;
            }, {} as Record<number, string | number>);
            setItemData(data)
            console.log(data);
        })
    }, [])



    const getItemData = async (keyList: string[]) => {
        keyList.map(async (key) => {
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
        <Collapse
            bordered={false}
            activeKey={activeKey}
            onChange={(key) => {
                setActiveKey(key as string[])
                getItemData(key)
            }}
            style={{ background: '#ffffff', color: '#e8f4ff' }}
            items={getItems()}
        />
    );
}

export default ChangeLog