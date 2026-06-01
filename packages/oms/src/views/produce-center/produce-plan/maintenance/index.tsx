import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import React, { useRef, useState } from '@shared/deps/react'
import { Pagination, State, TFormData, HistoryState, Columns } from './interface'
import { getColumns, getSchema, pagination } from './config'
import { ReactBus } from '@/utils/common'
import { Button, Divider, Drawer, Form, Table } from '@shared/deps/antd'
import { getConsultOrderDeliveryPage } from '@/api/consult/order'

import NoticeUpload from '../components/notice-upload'
import { MAINTENANCE_PERMISSION } from '../config'
import { getReturnPackageMaintenanceList } from '@/api/produce-center/produce-plan'
import TableConfig from '@/components/table-config'
export default function index() {
	let form = useRef<FormInstance>(null)
	const navigate = useNavigate()
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	let [state, setState] = useSetState<Partial<State>>({
		loading: false,
		data: [],
		total: 0,
		pagination
	})
	const [noticeOpen, setNoticeOpen] = useSetState({
		id: 0,
		open: false
	})

	const searchBtnPage: React.FC<WidgetProps> = () => {
		const onReset = () => {
			form.current?.resetFields()
			ReactBus.$emit('update-sub-menu', {
				tabKey: HistoryState?.tabKey,
				pagination,
				tab: {
					...HistoryState?.tab,
					maintenance: null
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
						maintenance: {
							params: {
								...formData,
								...pagination
							},
							formData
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
		getReturnPackageMaintenanceList(params ?? pagination)
			.then(({ data }) => {
				const { records, total } = data ?? {}
				// records[0].statusActionList = ['查看', '审批']
				setState({
					data: records?.map((v: any) => {
						v.statusActionList = ['查看', '维护']
						return v
					}),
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
				maintenance: {
					formData,
					pagination,
					params
				}
			}
		}
		ReactBus.$emit('update-sub-menu', history)
		return params
	})
	const init = () => {
		ReactBus.$emit('update-sub-menu', {
			...HistoryState,
			tabKey: 'maintenance'
		})
		getPageList()
	}
	// 获取数据
	const getPageList = useMemoizedFn(() => {
		const { tab } = HistoryState ?? {}
		let { formData, pagination: hisPagination, params } = tab?.maintenance ?? {}
		form.current?.setValues(formData)
		// setSelectedRowKeys([])
		// setSelectedRows([])
		getDataSource({ params, data: { pagination: hisPagination ?? pagination } })
	})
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
			permissionId: MAINTENANCE_PERMISSION.DETAIL,
			fn: (e: Columns) => see(e)
		},
		维护: {
			key: 'approval',
			permissionId: MAINTENANCE_PERMISSION.MAINTENANCE_BTN,
			fn: (e: Columns) => maintenance(e)
		}
	}
	const see = (e: Columns) => {
		navigate('/produce-center/produce-plan/detail', {
			state: { id: e.id }
		})
	}
	const maintenance = (e: Columns) => {
		setNoticeOpen({ open: true, id: e.id })
		console.log('维护', e)
	}
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const { tab } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination?.size ? page : 1, size }
		const params = getParams({ formData: tab?.maintenance?.formData, pagination })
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
				columns={getColumns(handleMap)}
				dataSource={state?.data}
				rowKey={record => record?.id}
				loading={state.loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					current: state.pagination?.page,
					pageSize: state.pagination?.size,
					total: state.total,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ x: 2500 }}
			></TableConfig>
			<NoticeUpload updataPage={getPageList} setOpenData={setNoticeOpen} openData={noticeOpen}></NoticeUpload>
		</div>
	)
}
