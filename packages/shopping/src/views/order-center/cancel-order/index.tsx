import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import FormRender, { FormInstance } from '@/components/form-render'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ReactBus from '@/utils/react-bus'
import { State, FormData, Columns } from './interface'
import { CANCEL_ORDER_PERMISSION, getColumns, schema } from './config'
import { Button, Divider, message, PaginationProps, Space, Table } from '@shared/deps/antd'
import { useLocation, useNavigate } from 'react-router-dom'
import { delOrderCancelById, getCancelOrderList } from '@/api/cancel-order'
import { getBtnJurisdiction } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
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
		console.log(formData)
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
		console.log('去请求', state.formData)
		getTableList()
	}, [state?.formData, state?.pagination])

	const getTableList = useMemoizedFn(async () => {
		try {
			let formData = await form.current?.validateFields()
			console.log('formData', formData)
			ReactBus.$emit('update-sub-menu', { ...state })
			setState({
				loading: true
			})
			let params = { ...formData, ...state?.pagination }
			if (formData?.createdTime) {
				params.createdTimeStart = dayjs(formData?.createdTime?.[0]).valueOf()
				params.createdTimeEnd = dayjs(formData?.createdTime?.[1]).valueOf()
			}
			let res = await getCancelOrderList(params)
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
		console.log('列表请求', HistoryState)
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
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				formData
			})
		}
	}
	const handleMap = {
		查看: {
			key: 'check',
			permissionId: getBtnJurisdiction(CANCEL_ORDER_PERMISSION.DETAIL),
			color: '#503FA6',
			fn: (e: Columns) => {
				navigate(toPath('/order-center/cancel-order/detail'), {
					state: { id: e.id, processInstanceId: e?.processInstanceId }
				})
			}
		},
		修改: {
			key: 'edit',
			permissionId: getBtnJurisdiction(CANCEL_ORDER_PERMISSION.EDIT),
			fn: (e: Columns) => {
				console.log(e)
				navigate(toPath('/order-center/cancel-order/edit'), {
					state: {
						id: e.id,
						isEdit: true,
						applyCode: e?.applyCode,
						status: e?.status,
						processInstanceId: e?.processInstanceId
					}
				})
			}
		},
		审批: {
			key: 'approve',
			permissionId: getBtnJurisdiction(CANCEL_ORDER_PERMISSION.APPROVE),
			fn: (e: Columns) => {
				navigate(toPath('/order-center/cancel-order/approve'), {
					state: { id: e.id, processInstanceId: e?.processInstanceId }
				})
			}
		},
		删除: {
			key: 'delete',
			permissionId: getBtnJurisdiction(CANCEL_ORDER_PERMISSION.DELETE),
			fn: async (e: Columns) => {
				console.log('删除', e)
				try {
					await delOrderCancelById(e.id)
					message.success('该取消申请已删除')
					getTableList()
				} catch (error) {}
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
                    navigate(toPath('/order-center/cancel-order/detail'), {
                        state: { id: 11, processInstanceId: 'e5b9b401-3633-11f0-b825-a2ba4ee1d85e' }
                    })
                }}>取消</Button>
                <Button onClick={() => {
                    navigate(toPath('/order-center/cancel-order/edit'), {
                        state: { applyCode: 'TD20250523525006', id: 22, status: 23, isEdit: true, processInstanceId: 'c732aa94-37b5-11f0-b825-a2ba4ee1d85e' }
                    })
                }}>修改</Button>
                <Button onClick={() => {
                    navigate(toPath('/order-center/cancel-order/apply'), {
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
				scroll={{ x: 1830 }}
			/>
		</div>
	)
}
