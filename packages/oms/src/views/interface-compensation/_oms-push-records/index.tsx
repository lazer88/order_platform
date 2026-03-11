import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useLocation } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { Button, Table, message } from '@shared/deps/antd'
import { ReactBus, getBtnJurisdiction } from '@/utils/common'
import { getTableInfo, setRePush } from '@/api/interface-compensation/oms-push-records'
import { columns, manualPushBtnKey, oms_push_records_eventData, orderDeliveryStatusDict, schema, setHistoryState } from './config'
import { Columns, Location, State } from './interface'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import AuthWrapper from '@/components/auth-wrapper'
import Drawer from '@/components/drawer'
import modules from './style.module.scss'
import ResultModal, { IProps } from '@/components/result-modal'


const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation<Location>()
	const [state, setState] = useSetState<State>({
		loading: false,
		data: [],
		total: 0,
		pagination: { page: 1, size: 10, ...HistoryState?.pagination },
		selectedRowKeys: HistoryState?.selectedRowKeys ?? [],
		eventStatus: HistoryState?.eventStatus ?? 0,
		seeError: {
			open: false,
			log: ''
		}
	})

	const [resultData, setResultData] = useState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			{
				title: '发货单号',
				dataIndex: 'orderDeliveryInfoCode',
				render: (v: any) => v ?? '--'
			},
			{
				title: '发货状态',
				dataIndex: 'deliveryStatus',
				render: (v: any) => orderDeliveryStatusDict?.[v] ?? '--'
			}
		],
		warnMsg: '以下发货单的状态已变更，不可进行重推',
		title: '提交失败'
	})

	const watch = {
		'#': (formData: object) => {
			setHistoryState({ formData })
		}
	}

	// 查询组件
	const searchBtnPage: React.FC<WidgetProps> = p => {
		const onReset = () => {
			const state = { selectedRowKeys: [], eventStatus: 0 }
			form.current?.resetFields()
			setState(state)
			getDataSource({ page: 1, size: 10 })
			setHistoryState({ ...state, formData: void 0 })
		}
		const onSearch = (e: React.MouseEvent) => {
			e.preventDefault()
			form.current?.validateFields().then(formData => {
				const pagination = { page: 1, size: 10 }
				getDataSource({ ...formData, ...pagination })
			})
		}
		return (
			<div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" loading={state.loading} onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const getDataSource = (obj: { page: number; size: number; date?: string[] }) => {
		const { page, size, date, ...formData } = obj
		const pagination = { page, size }
		const params: { page: number; size: number; retryTimeFrom?: Date; retryTimeTo?: Date } = {
			...pagination,
			...formData
		}
		if (date?.length) {
			const [timeForm, timeTo] = date
			params.retryTimeFrom = new Date(`${timeForm} 00:00:00`)
			params.retryTimeTo = new Date(`${timeTo} 23:59:59`)
		}
		setState({ loading: true, pagination })
		getTableInfo({ ...params, eventTypes: oms_push_records_eventData })
			.then(({ data: { records, total } }) => {
				setState({ data: records, total })
			})
			.finally(() => {
				setState({ loading: false })
			})
		setHistoryState({ params, pagination })
	}

	const onPaginationChange = (page: number, size: number) => {
		const { formData } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination.size ? page : 1, size }
		const params = {
			...formData,
			...pagination
		}
		getDataSource(params)
	}

	const onSeeErrorLog = (log: string) => {
		setState({ seeError: { open: true, log } })
	}

	const rowSelection = {
		selectedRowKeys: state.selectedRowKeys,
		onChange: (selectedKeys: React.Key[], selectedRows: Columns[]) => {
			let eventStatus = 0
			const len = state.selectedRowKeys.filter(id => !selectedKeys.some(ids => ids === id)).length
			selectedKeys = selectedKeys.slice(0, 10 - len)
			selectedKeys = selectedKeys.length
				? Array.from(new Set([...selectedKeys, ...state.selectedRowKeys]))
				: state.selectedRowKeys.filter(key => !state.data.some(({ id }) => id === key))

			const selectedRowKeys: React.Key[] = selectedKeys.reduce<React.Key[]>((arr, key) => {
				if (state.data.some(({ id }) => id === key)) {
					const item = selectedRows.find(({ id }) => id === key) ?? ({} as Columns)
					const { retryResult, eventType } = item
					if (retryResult !== 2) {
						if (eventStatus === 0) {
							eventStatus = eventType
						}
						if (eventStatus === eventType) {
							arr.push(key)
						}
					}
				} else {
					arr.push(key)
				}
				return arr
			}, [])

			setState({ selectedRowKeys, eventStatus })
			setHistoryState({ selectedRowKeys, eventStatus })
		},
		getCheckboxProps: (record: Columns) => ({
			disabled:
				record.pushResult === 1 ||
				record.retryResult == 2 ||
				(!!state.eventStatus && state.eventStatus !== record.eventType) ||
				(state.selectedRowKeys.length >= 10 && !state.selectedRowKeys.includes(record.id))
		})
	}

	const onManualPush = () => {
		if (state.selectedRowKeys.length) {
			setState({ loading: true })
			setRePush(state.selectedRowKeys)
				.then(res => {
					const data = res.data
					if (data?.isRetrySuccess === false) {
                        setResultData({
                            ...resultData,
                            visible: true,
                            failList: data?.orderPushFailDataVOList ?? [],
                        })
					} else {
						const state = { selectedRowKeys: [], eventStatus: 0 }
						setState(state)
						setHistoryState(state)
						message.success('推送成功')
					}
				})
				.finally(() => {
					getDataSource(HistoryState?.params ?? state.pagination)
				})
		} else {
			message.error('请勾选需要推送的记录')
		}
	}

	useEffect(() => {
		const { formData, params } = HistoryState ?? {}
		console.log(HistoryState)
		form.current?.setValues(formData)
		getDataSource(params ?? state.pagination)
	}, [])

	return (
		<div className={modules.oms_push_records}>
			<FormRender ref={form} className="search-form" schema={schema} watch={watch} widgets={{ searchBtnPage }} />
			<AuthWrapper permissionId={manualPushBtnKey}>
				<Button
					className="manual-push-btn"
					type="primary"
					disabled={!state.selectedRowKeys.length}
					loading={state.loading}
					onClick={onManualPush}
				>
					手动重推
				</Button>
			</AuthWrapper>
			<Table
				rowKey="id"
				className={getBtnJurisdiction(manualPushBtnKey) ? 'is-manual-push' : ''}
				rowSelection={rowSelection}
				loading={state.loading}
				columns={columns({ onSeeErrorLog })}
				dataSource={state.data}
				scroll={{ x: 1700 }}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					current: state.pagination.page,
					pageSize: state.pagination.size,
					total: state.total,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
			/>
			<Drawer
				title="推送日志"
				open={state.seeError.open}
				footer={false}
				onClose={() => setState({ seeError: { open: false, log: '' } })}
			>
				{state.seeError.log}
			</Drawer>
			<ResultModal
				{...resultData}
				onOk={() => {
					setResultData({ ...resultData, visible: false })
				}}
			/>
		</div>
	)
}

export default Index
