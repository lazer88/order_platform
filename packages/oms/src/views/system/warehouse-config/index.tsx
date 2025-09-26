import AuthWrapper from "@/components/auth-wrapper"
import FormView from '@/components/header-form'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Switch, Table, Typography, message } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { useEffect, useRef, useState } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import CompDrawer from '@/components/drawer'
import FormRender, { FormInstance, Schema } from "@/components/form-render"
import CreateWarehouse from './create-store'
import { PlusOutlined } from "@/assets/images/icons"
import OverLine from "@/components/overLine"
import _, { isNumber, isString } from '@shared/deps/lodash'
import { warehouseConfigPage, warehouseConfigUpdate } from "@/api/system/warehouse-config"
import modules from './index.module.scss'
import DetailStore from "./detail-store"
import ConfirmModal, { ConfirmProps } from "@/components/confirm-modal"
import DictHandler, { ObjectMapStructure } from "@/utils/dict.handler"
const dict = await DictHandler(
    `order_company_warehouse_info,`,
    {
        structure: ObjectMapStructure
    }
)
interface Params {
    nameAllLike?: string
    page: number,
    size: number
}
interface Items {
    id: number
    statusActionList: string[]
    isEnable: boolean
    province: string
    city: string
    area: string
    county: string
    address: string
    name: string
    phone: string
    createdTime: number
}
export type TDrawer = {
    open: boolean
    title: string
    type: number
    editId?: number
    loading: boolean
    obj?: object
}
export default function Index() {
    const { Text, Link } = Typography
    const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })

    const [state, setState, resetState] = useResetState<Params>({
        nameAllLike: '',
        page: 1,
        size: 10
    })
    const [pageList, setPageList] = useSetState({
        loading: false,
        list: [],
        total: 0
    })
    const [drawerObj, setDrawerObj] = useSetState<TDrawer>({
        type: 1, // 1-新增 2-编辑
        open: false,
        loading: false,
        editId: undefined,
        title: '',
        obj: undefined
    })
    const [detailOpen, setDetailOpen] = useSetState({ open: false, detailId: 0 })

    const onChangeStatus = (id: number, val: boolean) => {
        warehouseConfigUpdate({ id, isEnable: val }).then(() => {
            message.success('操作成功')
            getPage()
        }).catch((err) => {
            getCatchModal(err)
        })
    }
    const getCatchModal = (err: { response: { data: { popupType: number, msg: string } } }) => {
        if (err?.response?.data?.popupType === 2) {
            setModalData({
                title: '操作失败',
                visible: true,
                description: '配置操作失败',
                width: 360,
                content: <div style={{ marginBottom: '8px' }}>{err?.response?.data?.msg}</div>,
                warningMsg: '不能操作配置，请检查！',
                footer: [
                    <Button type="primary" onClick={() => setModalData({ visible: false })}>
                        确定
                    </Button>
                ]
            })
        }
    }
    const columns: ColumnsType<Items> = [
        {
            title: '序号',
            dataIndex: 'id',
            align: 'center',
            width: 70,
            fixed: true,
            render: (_: any, record: Items, index: number) => <>{index + 1}</>
        },
        {
            title: '操作',
            dataIndex: 'id',
            fixed: true,
            width: 170,
            render: (_: any, record: Items) => {
                return (
                    <Space size={8}>
                        <AuthWrapper permissionId="/system/warehouse-config/detail">
                            <Link onClick={e => setDetailOpen({ open: true, detailId: record.id })}>查看</Link>
                        </AuthWrapper>
                        <AuthWrapper permissionId="/system/warehouse-config/edit">
                            <Link onClick={e => setDrawerObj({
                                open: true,
                                type: 2,
                                editId: record.id,
                                loading: true
                            })}>编辑</Link>
                        </AuthWrapper>
                        <AuthWrapper permissionId="/system/warehouse-config/change-status">
                            <Switch
                                size="small"
                                style={{ display: 'flex' }}
                                checkedChildren="已启用"
                                unCheckedChildren="已停用"
                                checked={record.isEnable}
                                onChange={val => onChangeStatus(record.id, val)}
                            />
                        </AuthWrapper>
                    </Space>
                )
            }
        },
        {
            title: '仓库名称',
            dataIndex: 'name',
            width: 150,
            render: (text: string, record: Items) => <OverLine overLine={1}>{text}</OverLine>
        },
        {
            title: '仓库编码',
            dataIndex: 'warehouseCode',
            width: 150,
            render: (text: string, record: Items) => <OverLine overLine={1}>{text ? dict?.order_company_warehouse_info?.[text] : '--'}</OverLine>
        },
        {
            title: '省',
            width: 130,
            dataIndex: 'provinceName'
        },
        {
            title: '市',
            width: 120,
            dataIndex: 'cityName'
        },
        {
            title: '区',
            width: 120,
            dataIndex: 'areaName',
            render: (text: string, record: Items) => <OverLine overLine={1}>{text}</OverLine>
        },
        {
            title: '县/街道',
            width: 150,
            dataIndex: 'townName',
            render: (text: string, record: Items) => <OverLine overLine={1}>{text}</OverLine>
        },
        {
            title: '详细地址',
            width: 200,
            dataIndex: 'detailedAddress',
            render: (text: string, record: Items) => <OverLine overLine={1}>{text}</OverLine>
        },
        {
            title: '收货人姓名',
            width: 120,
            dataIndex: 'consigneeName',
            render: (text: string, record: Items) => <OverLine overLine={1}>{text}</OverLine>
        },
        {
            title: '收货人电话',
            width: 120,
            dataIndex: 'consigneePhoneNumber'
        },
        {
            title: '创建时间',
            width: 200,
            render: (_: any, record: Items) => (
                <>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
            ),
            sorter: (a: any, b: any) => {
                let aTime = +new Date(a.createdTime)
                let bTime = +new Date(b.createdTime)
                return aTime - bTime
            },
        }
    ]

    const getColumnsScroll = () => {
        let num: number = 0
        columns.map((i) => {
            num += Number(i.width)
        })
        return {
            x: num
        }
    }
    const getPage = () => {
        setPageList({ loading: true })
        warehouseConfigPage(state).then((res) => {
            setPageList({
                list: res.data?.records ?? [],
                total: res.data.total
            })
        }).finally(() => setPageList({ loading: false }))
    }
    useEffect(() => {
        getPage()
    }, [state])
    return (
        <div>
            <FormView
                schema={{
                    nameAllLike: {
                        title: '仓库名称',
                        widget: 'input',
                        placeholder: '请输入仓库名称',
                        type: 'string',
                        max: 16
                    },
                }}
                submit={(e: { nameAllLike: string }) => {
                    setState({
                        ...e,
                        page: 1,
                        size: 10
                    })
                }}
                colon={false}
                hasDivider={false}
                reset={resetState}
            ></FormView>
            <Divider style={{ marginTop: 0, marginBottom: 16 }} />
            <AuthWrapper permissionId="/system/warehouse-config/add">
                <Button type="primary" style={{ marginBottom: '16px' }} onClick={() => setDrawerObj({
                    open: true,
                    type: 1,
                    title: '新增'
                })}>
                    <PlusOutlined />
                    新建小库配置
                </Button>
            </AuthWrapper>
            <Table
                className={modules['table']}
                scroll={getColumnsScroll()}
                columns={columns}
                rowKey={record => record.id}
                dataSource={pageList.list}
                loading={pageList.loading}
                pagination={{
                    showSizeChanger: true,
                    showQuickJumper: true,
                    pageSize: state.size,
                    pageSizeOptions: [10, 20, 30, 50, 100],
                    showTotal: () => `共${pageList.total}条`,
                    current: state.page,
                    total: pageList.total,
                    onChange: (page: number, pageSize: number) => setState({ ...state, page: page, size: pageSize })
                }}
            />
            <DetailStore detailOpen={detailOpen} setDetailOpen={setDetailOpen}></DetailStore>
            <CreateWarehouse drawerObj={drawerObj} getPage={getPage} setDrawerObj={setDrawerObj}></CreateWarehouse>
            <ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
        </div>
    )
}