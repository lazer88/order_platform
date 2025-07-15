import HeaderForm from '@/components/header-form'
import { Col, Descriptions, Row, Space, Table, Tabs, Tag, Tooltip, Typography } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { TableColumnsType } from '@shared/deps/antd'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import dayjs from '@shared/deps/dayjs'
import modules from './index.module.scss'
import { PriceConsultCommodityItem, PriceConsultDetailHeader } from '@/interface/price-consult'
import { ConsultInfo, querySchema, StatusColorConfig, viewConsultColumn } from './config'
import OpptyInfo from '@shared/src/views/consult-price/components/oppty-info'
import OperationFactory from '../../operationFactory'

interface state {
    code?: string
    model?: string
}
interface ExpandedDataType {
    commodityCode: string
    commodityProductionCode: string
    consultOrderPriceId: number
    consultOrderPriceItemId: number
    id: number
    modelOrName: string
    qty: number
    type: number
}

const dict = await getDictInfo(
    'consult_order_price_status,consult_price_wbm_inquiry_type,consult_adjustment_type,oppty_project_type,oppty_cross_regional_approval_result',
    false,
    ObjectMapStructure
)
interface PriceDetail extends PriceConsultDetailHeader {
    commodityList: PriceConsultCommodityItem[]
}
export default () => {
    const searchParams = new URLSearchParams(location.search)
    const { state }: any = useLocation()
    const tabName = state?.tabName
    const navigate = useNavigate()
    const [data, setData] = useState<PriceDetail>()
    const [commodityList, setCommodityList] = useState<PriceConsultCommodityItem[]>()
    const [param, setParam, resetParam] = useResetState<state>({})
    const onChange = (key: string) => {
        console.log(key)
    }
    const [tabs, setTabs] = useSetState<{
        expandedRowKeys: number[]
    }>({ expandedRowKeys: [] })
    const typeApis = OperationFactory.getApis(tabName);
    const expandedRowRender = (record: PriceConsultCommodityItem) => {
        const columns: TableColumnsType<ExpandedDataType> = [
            {
                title: '类型',
                dataIndex: 'type',
                render: _ => {
                    return dict['consult_adjustment_type'][_]
                }
            },
            // { title: '编码', dataIndex: 'commodityCode', key: 'name' },
            { title: '生产用编码', dataIndex: 'commodityProductionCode', render: (_, record, index) => _ || '--' },
            {
                title: '型号/名称',
                dataIndex: 'modelOrName'
            },
            {
                title: '商品编码(顶层码)',
                dataIndex: 'commodityCode',
                render: (_, record, index) => _ || '--'
            },
            {
                title: '单位',
                dataIndex: 'unit',
                render: (_, record, index) => _ || '--'
            },
            {
                title: '数量',
                dataIndex: 'qty'
            }
        ]
        return <Table columns={columns} dataSource={record.materialDetailList} pagination={false} />
    }

    const getConsultInfo = async (id: number) => {
        const res = await typeApis.getOrderConsultDetail({ id:state.id, status: state.status })
        const commodityList = await getCommodityList(state?.type, res.data)
        setData({ ...res.data, attachmentFile:res.data.attachmentFileName && [{fileName: res.data.attachmentFileName, fileUrl: res.data.attachmentFileName, id: state.id}],commodityList })
    }
    const getCommodityList = async (type: string, data: PriceConsultDetailHeader) => {
        let res: any = {}
        if (type == 'consult') {
            res = await typeApis.getCommodityListByConsultCode({ code: data.code, status: state.status })
        } else {
            res = await typeApis.getCommodityListByInquiryId({ id: state.id, status: state.status })
        }
        setCommodityList(res.data)
        return Promise.resolve(res.data)
    }
    useEffect(() => {
        state?.id && getConsultInfo(state?.id)
        // if (searchParams.get('openRouterState')) {
        // 	const { id } = JSON.parse(searchParams.get('openRouterState') ?? '')
        // 	navigate('/admin/consult/consult-price/detail', { state: { id: id, type: 'inquiry' } })
        // }
    }, [state])

    const multiFilter = (filters: any, array?: any[]) => {
        const filterKeys = Object.keys(filters)
        // filters all elements passing the criteria
        return array?.filter(item => {
            // dynamically validate all filter criteria
            return filterKeys.every(key => {
                //ignore when the filter is empty Anne
                if (!filters[key as any]) return true
                return item[key]?.toLowerCase().indexOf(filters[key]?.trim().toLowerCase()) > -1
            })
        })
    }

    useEffect(() => {
        if (Object.values(param).filter(Boolean).length>0) {
            setCommodityList(
                multiFilter(
                    param,
                    data?.commodityList
                )
            )
        } else {
            setCommodityList(data?.commodityList)
        }
    }, [param])

    const toApprove = () => {
        navigate(`/admin/consult/consult-price/${tabName}/approval`, {
            state: { businessKey: state.id, processInstanceId: data?.processInstanceId,tabName: tabName }
        })
    }

    const HeaderInfo = () => {
        const conf: { label: string; key: keyof PriceDetail; render: (e: any) => void }[] = [
            {
                label: '所属人',
                key: 'ownName',
                render: (_: string) => showStringByLength(_, 5)
            },
            {
                label: '所属组织',
                key: 'orgName',
                render: (_: string) => showStringByLength(_, 12)
            },
            {
                label: '咨询单位',
                key: 'applyName',
                render: (_: string) => showStringByLength(_, 12)
            },
            {
                label: '受理方',
                key: 'acquireName',
                render: (_: string) => showStringByLength(_, 12)
            },
            {
                label: '申请时间',
                key: 'applicationTime',
                render: (_: number) => (_ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--')
            }
        ]
        return (
            <>
                {state?.type == 'consult' ? (
                    <Typography.Title level={5} style={{ marginBottom: '32px' }}>
                        申请单号：{data?.code}
                    </Typography.Title>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Space size={16}>
                            <b style={{fontSize: 16}}>询价单号：{data?.priceItemCode || data?.priceWbmItemCode}</b>
                            <Tag  color={StatusColorConfig[data?.status || 0]}>
                                {dict['consult_order_price_status']?.[data?.status as number]}
                            </Tag>
                        </Space>
                        {data?.hasApprovalButton && getBtnJurisdiction(`/consult/consult-price/${tabName}/approval`) && (
                            <Typography.Link onClick={toApprove}>审批单</Typography.Link>
                        )}
                    </div>
                )}
                <div>
                    {!!data && (
                        <Row className={modules['header-cont']}>
                            {conf.map((i, index) => (
                                <Col
                                    key={i.key}
                                    className={`${modules.item} ${index == conf.length - 1 ? '' : modules.line}`}
                                >
                                    <div className={modules.title}>{i.label}</div>
                                    <div className={modules.cont}>
                                        {i.render ? i.render(data[i.key]) : data[i.key] || '/'}
                                    </div>
                                </Col>
                            ))}
                        </Row>
                    )}
                </div>
            </>
        )
    }

    return (
        <>
            <HeaderInfo />
            <Tabs
                defaultActiveKey="1"
                onChange={onChange}
                items={[
                    {
                        label: `询价${tabName == 'uncoded'?'物料':'商品'}`,
                        key: '1',
                        children: (
                            <>
                                {state?.type == 'consult' && (<HeaderForm
                                    schema={querySchema[tabName]}
                                    submit={(e: state) =>
                                        setParam(prev => ({
                                            ...prev,
                                            ...e
                                        }))
                                    }
                                    reset={() => resetParam()}
                                />)}
                                <Table
                                    columns={viewConsultColumn({
                                        tabName:tabName,
                                        dict: dict,
                                        type: state?.type,
                                        expandedRowKeys: tabs.expandedRowKeys,
                                        setTabs: setTabs
                                    })}
                                    dataSource={commodityList}
                                    scroll={{ x: tabName=='uncoded'? 3800: 1200 }}
                                    rowKey="id"
                                    pagination={false}
                                    expandable={{
                                        expandedRowKeys: tabs.expandedRowKeys,
                                        showExpandColumn: false,
                                        expandedRowRender,
                                        rowExpandable: record => record.isCustomize == 1
                                    }}
                                />
                            </>
                        )
                    },
                    ...(data?.opptyProjectId
                        ? [
                                {
                                    label: `项目信息`,
                                    key: '2',
                                    children: <OpptyInfo data={data.projectInfo} dict={dict} />
                                }
                          ]
                        : []),
                        ...tabName=='uncoded'?[{
                            label: `咨询信息`,
                            key: '3',
                            children: <>
                                        <Descriptions labelStyle={{width: 130, textAlign: 'right', display: 'block', color: '#9D9D9D', fontWeight: 500}}>
                                            {!!data &&
                                                ConsultInfo.map((i, index) => {
                                                    const obj:any = (data as { [key: string]: any })?.[i.key]
                                                    return (
                                                        <Descriptions.Item key={i.key+index} label={i.label}>
                                                            {i.render ? i.render(obj, data, dict) :obj || '--'}
                                                        </Descriptions.Item>
                                                    )
                                                })}
                                        </Descriptions>
                                    </>
                        }]: []
                ]}
            />
        </>
    )
}
