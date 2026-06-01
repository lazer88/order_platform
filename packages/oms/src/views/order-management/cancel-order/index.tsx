import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import FormRender, { FormInstance } from '@/components/form-render'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ReactBus from '@/utils/react-bus'
import { State, FormData, Columns } from './interface'
import { CANCEL_ORDER_PERMISSION, getColumns, schema } from './config'
import { Button, Divider, PaginationProps, Space, Table } from '@shared/deps/antd'

import TableConfigurable from '@/components/table-config'
import { orderInfoCancelApplyList } from '@/api/order-management/cancel-order'
import { getBtnJurisdiction } from '@/utils/common'
import TableConfig from '@/components/table-config'
type LocationState = {
    formData: FormData
    pagination: {
        size: number
        page: number
    }
    total: number
    loading: boolean
}
export default function index() {
    const form = useRef<FormInstance>(null)
    const tableRef = useRef<HTMLElement>(null)
    const navigate: any = useNavigate()
    const [flag, setFlag] = useState(true)

    const { state: HistoryState } = useLocation() as { state: LocationState }
    const [state, setState] = useSetState<Partial<State>>({
        loading: false,
        list: [],
        formData: {},
        total: 0,
        pagination: { page: 1, size: 10 }
    })
    const onReset = useMemoizedFn(() => {
        form.current?.resetFields()
        setState({
            formData: {}
        })
    })
    const onSearch = useMemoizedFn(async () => {
        let formData = (await form.current?.validateFields()) as unknown as {}
        console.log(formData);
        setState({ formData, pagination: { page: 1, size: state?.pagination?.size! } })

    })
    const searchBtn = () => {
        return (
            <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="primary" ghost onClick={onReset}>
                        重置
                    </Button>
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={state.loading}
                        style={{ marginLeft: 16 }}
                        onClick={onSearch}
                    >
                        查询
                    </Button>
                </div>
            </div>
        )
    }
    useEffect(() => {
        if (flag) return
        console.log('去请求', state.formData);
        getTableList()

    }, [state?.formData, state?.pagination])

    const getTableList = useMemoizedFn(async () => {
        try {
            setState({ loading: true })
            let formData = await form.current?.validateFields()
            console.log('formData', formData, state);
            ReactBus.$emit('update-sub-menu', { ...state })
            let res = await orderInfoCancelApplyList({ ...formData, createdTimeStart: formData?.createdTime?.[0], createdTimeEnd: formData?.createdTime?.[1], ...state?.pagination })
            setState({
                list: res.data.records,
                total: res.data.total,
                loading: false
            })
        } catch (error) {
            setState({
                loading: false
            })
        }

    })
    const init = useMemoizedFn(() => {
        console.log('列表请求', HistoryState);
        setFlag(false)
        if (HistoryState) {
            setState({
                ...HistoryState,
                formData: {
                    ...HistoryState.formData
                }
            })
            form.current?.setValues({
                ...HistoryState?.formData
            })
        } else {
            getTableList()
        }
    })
    // 分页变化监听
    const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
        setState({
            loading: true,
            pagination: {
                page: current,
                size
            }
        })
    }
    const watch = {
        '#': (formData: object) => {
            ReactBus.$emit('setStorageState', {
                ...HistoryState,
                formData
            })
        }
    }
    const handleMap = {
        查看: {
            key: 'check',
            permissionId: getBtnJurisdiction(CANCEL_ORDER_PERMISSION.DETAIL),
            fn: (e: Columns) => {
                navigate('/order-management/cancel-order/detail', {
                    state: { id: e.id, processInstanceId: e?.processInstanceId }
                })
            }
        },
        审批: {
            key: 'approve',
            permissionId: getBtnJurisdiction(CANCEL_ORDER_PERMISSION.APPROVE),
            fn: (e: Columns) => {
                navigate('/order-management/cancel-order/approve', {
                    state: { id: e.id, processInstanceId: e?.processInstanceId }
                })
            }
        }
    }
    return (
        <div style={{ paddingRight: '4px' }}>
            <FormRender
                ref={form}
                disabled={state.loading}
                schema={schema}
                widgets={{ searchBtn }}
                watch={watch}
                onMount={init}
            />
            <Divider style={{ marginTop: '8px', marginBottom: '16px' }} />
            {/* <Space>
                <Button onClick={() => {
                    navigate('/order-center/cancel-order/detail', {
                        state: { id: 5889, processInstanceId: '5a736f2f-20fb-11f0-aecf-7a47c3e011fc' }
                    })
                }}>取消</Button>
                <Button onClick={() => {
                    navigate('/order-center/cancel-order/edit', {
                        state: { id: 5889, isEdit: true, processInstanceId: '5a736f2f-20fb-11f0-aecf-7a47c3e011fc' }
                    })
                }}>修改</Button>
                <Button onClick={() => {
                    navigate('/order-center/cancel-order/apply', {
                        state: { id: 645, isEdit: false }
                    })
                }}>申请</Button>
            </Space> */}
            <TableConfig
                // ref={tableRef}
                loading={state.loading}
                columns={getColumns({ handleMap, navigate })}
                dataSource={state.list}
                rowKey="id"
                pagination={{
                    current: state.pagination?.page,
                    pageSize: state.pagination?.size,
                    total: state.total,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total: number) => `共 ${total} 条`,
                    onChange: onPaginationChange
                }}
                scroll={{ x: 1480 }}

            />
        </div>
    )
}
