import useLocation from '@/hooks/use-location'
import React, { useRef } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Table } from '@shared/deps/antd'
import { columns, pagination, scheduledQuantityColumns, schema } from './config'
import { Columns, GetTableDataParams, Locations, State } from './interface'
import { ReactBus } from '@/utils/common'
import { getTableData } from '@/api/order-management/nventory-tracking'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation() as unknown as Locations
	const [state, setState] = useSetState<State>({
		loading: false,
		list: [],
		total: 0,
		pagination: HistoryState?.pagination ?? pagination,
		scheduledQuantityInfo: {
			open: false,
			data: null
		}
	})

	const watch: WatchProperties = {
		'#': formData => {
			ReactBus.$emit('update-sub-menu', { ...HistoryState, formData })
		}
	}

	const searchBtn: React.FC = () => {
		const onReset = () => {
			form.current?.resetFields()
			getNventoryTrackingInfo()
		}
		const onSearch = () => {
			form.current?.validateFields().then(formData => {
				getNventoryTrackingInfo(getParams({ formData }))
			})
		}
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const onPaginationChange = (page: number, size: number) => {
		const { formData } = HistoryState ?? {}
		// 每页条数更新时、页码返回第一页
		const pagination = { page: size === state.pagination.size ? page : 1, size }
		getNventoryTrackingInfo(getParams({ formData, pagination }))
	}

	const getParams = (data?: Partial<{ formData: object; pagination: object }>) => {
		const { formData, pagination: _pagination } = data ?? {}
		const params = _.assign(formData, _pagination ?? pagination)
		const history = {
			formData,
			pagination: _pagination ?? pagination,
			params
		}
		return { params, history, data: { pagination: _pagination ?? pagination } }
	}

	const getNventoryTrackingInfo = (info?: Partial<GetTableDataParams>) => {
		const { params, data, history } = info ?? {}
		// 请求接口
		ReactBus.$emit('update-sub-menu', history)
		setState({ ..._.omitBy(data, _.isUndefined), loading: true })
		getTableData(params ?? pagination)
			.then(({ data }) => {
				const { records, total } = data
				setState({ list: records.map((col: object, index: number) => ({ ...col, index })), total })
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	// 查看排产数量
	const onOpenScheduledQuantityInfo = (col: Columns) => {
		const data = [
			{
				key: `scheduled-quantity-${col.index}`,
				...col
			}
		]
		setState({ scheduledQuantityInfo: { open: true, data } })
	}

	// 关闭排产数量弹窗
	const onCloseScheduledQuantityInfo = () => {
		setState({ scheduledQuantityInfo: { open: false, data: null } })
	}

	const init = () => {
		const { formData, params } = HistoryState ?? {}
		form.current?.setValues(formData)
		getNventoryTrackingInfo({ params, history: HistoryState ?? {} })
	}

	return (
		<div className={style.app}>
			<FormRender
				ref={form}
				disabled={state.loading}
				schema={schema}
				widgets={{ searchBtn }}
				watch={watch}
				onMount={init}
			/>
			<Table
				rowKey="index"
				loading={state.loading}
				columns={columns({ onOpenScheduledQuantityInfo })}
				dataSource={state.list}
				pagination={{
					current: state.pagination?.page,
					pageSize: state.pagination?.size,
					total: state.total,
					showSizeChanger: true,
					showQuickJumper: true,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ x: 1800 }}
			/>
			<Modal
				title="7日排产数"
				open={state.scheduledQuantityInfo.open}
				centered
				onCancel={onCloseScheduledQuantityInfo}
				onOk={onCloseScheduledQuantityInfo}
			>
				<Table
					columns={scheduledQuantityColumns}
					dataSource={state.scheduledQuantityInfo.data!}
					pagination={false}
				/>
			</Modal>
		</div>
	)
}

export default Index
