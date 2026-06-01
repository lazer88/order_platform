import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import React, { useRef, useState } from '@shared/deps/react'
import { Pagination, State, TFormData, HistoryState, MaterialColumns } from './interface'
import { getColumns, getSchema, pagination } from './config'
import { ReactBus } from '@/utils/common'
import { Button, Divider } from "@shared/deps/antd"

import { TECHNOLOGY_DEVELOP_PERMISSION } from '../config'
import TableConfig from '@/components/table-config'
import { nonstandardCustomizedMaterialProcurementPageList } from '@/api/produce-center/customized'
export default function index() {
    let form = useRef<FormInstance>(null)
    const navigate = useNavigate()
    const { state: HistoryState } = useLocation() as { state: HistoryState | null }
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    let [state, setState] = useSetState<Partial<State>>({
        loading: false,
        data: [],
        total: 0,
        pagination
    })
    const searchBtnPage: React.FC<WidgetProps> = () => {
        const onReset = () => {
            form.current?.resetFields()
            ReactBus.$emit('update-sub-menu', {
                tabKey: HistoryState?.tabKey,
                pagination,
                tab: {
                    ...HistoryState?.tab,
                    materialBuy: null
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
                        materialBuy: {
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
        nonstandardCustomizedMaterialProcurementPageList(params ?? pagination)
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
                materialBuy: {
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
            tabKey: 'materialBuy'
        })
        getPageList()
    }
    // 获取数据
    const getPageList = useMemoizedFn(() => {
        const { tab } = HistoryState ?? {}
        let { formData, pagination: hisPagination, params } = tab?.materialBuy ?? {}
        form.current?.setValues(formData)
        setSelectedRowKeys([])
        getDataSource({ params, data: { pagination: hisPagination ?? pagination } })
    })
    const watch = {
        '#': (formData: object) => {
            const { tab } = HistoryState ?? {}
            let { pagination: hisPagination, params } = tab?.materialBuy ?? {}
            ReactBus.$emit('update-sub-menu', {
                ...HistoryState,
                tab: {
                    ...tab,
                    materialBuy: {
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
            fn: (e: MaterialColumns) => see(e)
        }
    }
    const see = (e: MaterialColumns) => {
        navigate('/produce-center/customized/detail', {
            state: { id: e.orderProductionTaskId, tabType: 2 }
        })
    }
    const onPaginationChange = useMemoizedFn((page: number, size: number) => {
        setSelectedRowKeys([])
        const { tab } = HistoryState ?? {}
        const pagination = { ...state.pagination, page: size === state.pagination?.size ? page : 1, size }
        const params = getParams({ formData: tab?.materialBuy?.formData, pagination })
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
                rowKey={record => record?.orderProductionTaskId}
                scroll={{ x: 1440 }}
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
        </div>
    )
}
