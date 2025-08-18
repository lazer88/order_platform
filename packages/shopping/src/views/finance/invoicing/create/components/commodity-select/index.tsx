import React, { useContext, useMemo, useRef } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Table, Typography } from '@shared/deps/antd'
import { Columns, FCP, State } from './interface'
import { pagination } from '@/const'
import { columns, schema } from './config'
import { useLocation } from 'react-router-dom'
import { Locations } from '../../interface'
import { TableRowSelection } from '@shared/deps/antd'
import { getCommodityOfInvoiceTableInfo } from '@/api/finance/invoicing'
import { InvoiceContext } from '../..'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import TableConfig from '@/components/table-config'
import ReactBus from '@/utils/react-bus'
import _ from '@shared/deps/lodash'

const Index: React.FC<FCP> = props => {
	const form = useRef<FormInstance>(null)
	const { loading, setContext } = useContext(InvoiceContext)
	const { current } = props
	const { state: HistoryState } = useLocation() as Locations
	const { selectedRowKeys = [], selectedRows } = HistoryState?.[current] ?? {}
	const [state, setState] = useSetState<Partial<State>>({ pagination })

	const historyStateHandler = (state: object) => {
		const values = _.assign(HistoryState?.[current] ?? {}, state)
		return _.assign(HistoryState ?? {}, { [current]: values })
	}

	const watch: WatchProperties = {
		'#': formData => {
			ReactBus.$emit('update-sub-menu', historyStateHandler({ formData }))
		}
	}

	const searchBtnPage: React.FC = React.memo(() => {
		const onReset = () => {
			getTableData(pagination, historyStateHandler({ params: pagination, pagination }), { pagination })
			form.current?.resetFields()
		}
		const onSearch = () => {
			form.current?.validateFields().then(formData => {
				const { actualDeliveryTime, ..._formData } = formData
				const [actualDeliveryTimeStart, actualDeliveryTimeEnd] = actualDeliveryTime ?? []
				const params = _.assign(_formData, {
					actualDeliveryTimeStart,
					actualDeliveryTimeEnd
				})
				getTableData(params, historyStateHandler({ params, pagination }), { pagination })
			})
		}
		return (
			<Space style={{ justifyContent: 'flex-end' }} size={16}>
				<Button type="primary" disabled={loading} ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" loading={loading} htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</Space>
		)
	})

	const onPaginationChange = (page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const params = _.assign(HistoryState?.[current]?.params ?? {}, pagination)
		getTableData(params, historyStateHandler({ params, pagination }), { pagination })
	}

	const getTableData = useMemoizedFn(
		(values?: { page: number; size: number }, historyState?: object, data?: object) => {
			const state = _.omitBy(data, _.isUndefined) as object
			const params = {
				...(values ?? pagination),
				invoiceApplicationId: HistoryState?.id,
				deliveryInfoType: 1,
				customerSource: 1,
				deliveryStatusList: [17, 81, 82, 83]
			}
			setState(state ?? {})
			setContext?.({ loading: true })
			getCommodityOfInvoiceTableInfo<Partial<{ records: Partial<Columns>[]; total: number }>>(params)
				.then(({ data }) => {
					const { records, total } = data ?? {}
					const list = records?.map(item => {
						const { releaseQty = 0, commodityQty = 0, appliedInvoicesQty = 0 } = item
						const _item = HistoryState?.currentCommodityList?.find(_item => item.id === _item.id)
						if (_item) {
							item.appliedInvoicesQty = _item.appliedInvoicesQty
						}
						return {
							...item,
							unit: item.commodityUnit,
							currentInvoiceQuantity:
								releaseQty <= commodityQty
									? releaseQty - appliedInvoicesQty
									: releaseQty > commodityQty
									? commodityQty - appliedInvoicesQty
									: 0
						}
					})
					setState({ data: list, total })
				})
				.finally(() => {
					setContext?.({ loading: false })
				})
			ReactBus.$emit('update-sub-menu', historyState)
		}
	)

	const init = () => {
		const { formData, pagination, params } = HistoryState?.[current] ?? {}
		form.current?.setValues(formData)
		getTableData(params, HistoryState ?? {}, { pagination })
	}

	const rowSelection: TableRowSelection<Partial<Columns>> = useMemo(
		() => ({
			type: 'checkbox',
			selectedRowKeys,
			preserveSelectedRowKeys: true,
			getCheckboxProps: record => {
				const { releaseQty = 0, commodityQty = 0, appliedInvoicesQty = 0 } = record
				return {
					disabled:
						appliedInvoicesQty === releaseQty ||
						commodityQty === appliedInvoicesQty ||
						selectedRows?.some(
							item =>
								item?.customerName !== record.customerName ||
								item.supplier !== record.supplier ||
								item.productLine !== record.productLine ||
								item.category !== record.category
						)
				}
			},
			onChange(selectedRowKeys, selectedRows) {
				// 刷新页面后其他分页已选中的商品行数据会丢失、需要再次合并
				const list = [...(HistoryState?.[current]?.selectedRows ?? []), ...selectedRows.filter(Boolean)]
				selectedRows = selectedRowKeys.map(id => list.find(item => item.id === id) as Partial<Columns>)
				// 不存在已选中时以第一行为基准
				if ((HistoryState?.[current]?.selectedRowKeys?.length ?? 0) === 0) {
					const [commodityItem] = selectedRows ?? []
					const { customerName, productLine, category } = commodityItem ?? {}
					selectedRows = selectedRows?.filter(
						item =>
							item.customerName === customerName &&
							item.productLine === productLine &&
							item.category === category
					)
					selectedRowKeys = selectedRows.map(item => item.id).filter(Boolean) as React.Key[]
				}
				ReactBus.$emit('update-sub-menu', historyStateHandler({ selectedRowKeys, selectedRows }))
			}
		}),
		[selectedRowKeys]
	)

	return (
		<div>
			<FormRender ref={form} schema={schema} widgets={{ searchBtnPage }} watch={watch} onMount={init} />
			<Divider style={{ margin: '0 0 16px' }} />
			<div style={{ marginBottom: 16, textAlign: 'right' }}>
				已选择 <Typography.Link strong>{selectedRowKeys.length ?? 0}</Typography.Link> 项
			</div>
			<TableConfig
				rowKey={'id'}
				tableId="commodity-select"
				rowSelection={rowSelection}
				columns={columns}
				dataSource={state.data}
				loading={loading}
				pagination={{
					current: state.pagination?.page,
					pageSize: state.pagination?.size,
					total: state.total,
					showQuickJumper: true,
					showSizeChanger: true,
					showTotal: (total: number) => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ x: 3200 }}
			/>
		</div>
	)
}

export default Index
