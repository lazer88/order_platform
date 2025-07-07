import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { useMemoizedFn, useSetState } from 'ahooks'
import React, { useRef, useState } from 'react'
import { Pagination, State, TFormData, HistoryState, ProduceTaskColumns } from './interface'
import { getColumns, getSchema, pagination } from './config'
import { ReactBus } from '@/utils'
import { Button, Divider, Drawer, Form, Table } from 'antd'
import { getConsultOrderDeliveryPage } from '@/api/consult/order'
import { useLocation, useNavigate } from 'react-router-dom'
import { TECHNOLOGY_DEVELOP_PERMISSION } from '../config'
// import RejectDrawer from '../components/reject-drawer'
// import AssignBaseDrawer from '../components/assign-base-drawer'
// import IssueProduceLine from '../components/issue-produce-line'
import TableConfig from '@/components/table-config'
// import BatchIssueProduce from '../components/batch-issue-produce'
import TableRender from '@/components/table-render'
import DrawingFile from '../components/drawing-file'
import LongTerm from '../components/long-term'
import { nonstandardCustomizedTechDevPageList } from '@/api/produce-center/customized'
import TechnologyShow from '../components/technology-show'
export default function index() {
    let form = useRef<FormInstance>(null)
    const navigate = useNavigate()
    const { state: HistoryState } = useLocation() as { state: HistoryState | null }
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [selectedRows, setSelectedRows] = useState<ProduceTaskColumns[]>([])
    let [state, setState] = useSetState<Partial<State>>({
        loading: false,
        data: [],
        total: 0,
        pagination
    })
    const [longTermOpen, setLongTermOpen] = useSetState({
        open: false,
        id: 0
    })
    const [drawingOpen, setDrawingOpen] = useSetState({
        open: false,
        machineType: 0,
        id: 0
    })
    const [technologyOpen, setTechnologyOpen] = useSetState({
        open: false,
        id: 0
    })
    const searchBtnPage: React.FC<WidgetProps> = () => {
        const onReset = () => {
            form.current?.resetFields()
            ReactBus.$emit('update-sub-menu', {
                tabKey: HistoryState?.tabKey,
                pagination,
                tab: {
                    ...HistoryState?.tab,
                    technologyDev: null
                }
            })
            getDataSource({ data: { pagination } })
        }
        const onSearch = (e: React.MouseEvent) => {
            e.preventDefault()
            form.current?.validateFields().then(formData => {
                ReactBus.$emit('update-sub-menu', {
                    tabKey: HistoryState?.tabKey,
                    pagination,
                    tab: {
                        ...HistoryState?.tab,
                        technologyDev: {
                            params: {
                                ...formData,
                                ...pagination,
                            },
                            formData,
                        }
                    }
                })
                getDataSource({
                    params: {
                        ...formData,
                        ...pagination
                    },
                    data: { pagination }
                })
            })
        }
        return (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
                <Button type="primary" ghost onClick={onReset}>
                    重置
                </Button>
                <Button type="primary" htmlType="submit" onClick={onSearch}>
                    查询
                </Button>
            </div>
        )
    }
    const getDataSource = useMemoizedFn((value?: Partial<{ params: object; data: object }>) => {
        const { params, data } = value ?? {}
        setState({ loading: true, ...data })
        nonstandardCustomizedTechDevPageList(params ?? pagination)
            .then(({ data }) => {
                const { records, total } = data ?? {}
                // records[0].statusActionList = ['查看', '审批']
                setState({
                    data: records,
                    total
                })
            })
            .finally(() => {
                setState({ loading: false })
            })
    })
    const getParams = useMemoizedFn((info: Partial<{ formData: Partial<TFormData>; pagination: Pagination }>) => {
        const { formData, pagination } = info ?? {}

        const params = {
            ...formData,
            ...pagination
        }
        const history = {
            pagination,
            tabKey: HistoryState?.tabKey,
            tab: {
                ...HistoryState?.tab,
                technologyDev: {
                    formData,
                    pagination,
                    params,
                }
            }
        }
        ReactBus.$emit('update-sub-menu', history)
        return params
    })
    const init = () => {
        ReactBus.$emit('update-sub-menu', {
            ...HistoryState,
            tabKey: 'technologyDev'
        })
        getPageList()
    }
    // 获取数据
    const getPageList = useMemoizedFn(() => {
        const { tab } = HistoryState ?? {}
        let { formData, pagination: hisPagination, params } = tab?.technologyDev ?? {}
        form.current?.setValues(formData)
        setSelectedRowKeys([])
        setSelectedRows([])
        getDataSource({ params, data: { pagination: hisPagination ?? pagination } })
    })
    const watch = {
        '#': (formData: object) => {
            const { tab } = HistoryState ?? {}
            let { pagination: hisPagination, params } = tab?.technologyDev ?? {}
            ReactBus.$emit('update-sub-menu', {
                ...HistoryState,
                tab: {
                    ...tab,
                    technologyDev: {
                        formData,
                        pagination: hisPagination ?? pagination,
                        params: { ...params, ...formData },
                    }
                }
            })
        }
    }
    const handleMap = {
        查看: {
            key: 'check',
            permissionId: TECHNOLOGY_DEVELOP_PERMISSION.DETAIL,
            fn: (e: ProduceTaskColumns) => see(e)
        },
        技术要求: {
            key: 'dev',
            permissionId: TECHNOLOGY_DEVELOP_PERMISSION.TECHNOLOGY_REQUIRE,
            fn: (e: ProduceTaskColumns) => {
                setTechnologyOpen({
                    open: true,
                    id: e?.orderProductionTaskId
                })
            }
        },
        图纸文件: {
            key: 'drawing',
            permissionId: TECHNOLOGY_DEVELOP_PERMISSION.DRAWING_FILES,
            fn: (e: ProduceTaskColumns) => {
                setDrawingOpen({
                    open: true,
                    machineType: e.machineType,
                    id: e.orderProductionTaskId
                })
            }
        },
        长线物料: {
            key: 'long',
            permissionId: TECHNOLOGY_DEVELOP_PERMISSION.LONGTERM_DEV,
            fn: (e: ProduceTaskColumns) => {
                setLongTermOpen({
                    open: true,
                    id: e.orderProductionTaskId
                })
            }
        }
    }
    const see = (e: ProduceTaskColumns) => {
        console.log(e);

        // setLongTermOpen({
        //     open: true,
        //     id: e.id
        // })
        // setDrawingOpen({
        //     open: true,
        //     id: e.id
        // })
        navigate(`/admin/produce-center/customized/detail`, {
            state: { id: e.orderProductionTaskId, tabType: 1 }
        })
    }
    const onPaginationChange = useMemoizedFn((page: number, size: number) => {
        setSelectedRowKeys([])
        setSelectedRows([])
        const { tab } = HistoryState ?? {}
        const pagination = { ...state.pagination, page: size === state.pagination?.size ? page : 1, size }
        const params = getParams({ formData: tab?.technologyDev?.formData, pagination })
        getDataSource({ params, data: { pagination } })
    })
    return (
        <div>
            <FormRender
                ref={form}
                disabled={state.loading}
                schema={getSchema()}
                widgets={{ searchBtnPage }}
                watch={watch}
                onMount={init}
            />
            <Divider style={{ marginTop: '8px', marginBottom: '16px' }} />
            <TableConfig
                columns={getColumns(handleMap, selectedRowKeys)}
                dataSource={state?.data}
                // rowSelection={rowSelection}
                rowKey={record => record?.orderProductionTaskId}
                loading={state?.loading}
                pagination={{
                    showQuickJumper: true,
                    showSizeChanger: true,
                    current: state.pagination?.page,
                    pageSize: state.pagination?.size,
                    total: state.total,
                    showTotal: total => `共 ${total} 条`,
                    onChange: onPaginationChange
                }}
            ></TableConfig>
            <DrawingFile updataPage={getPageList} openData={drawingOpen} setOpenData={setDrawingOpen}></DrawingFile>
            <LongTerm updataPage={getPageList} openData={longTermOpen} setOpenData={setLongTermOpen}></LongTerm>
            <TechnologyShow openData={technologyOpen} setOpenData={setTechnologyOpen}></TechnologyShow>


        </div>
    )
}
