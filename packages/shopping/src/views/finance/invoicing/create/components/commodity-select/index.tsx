import useLocation from '@/hooks/use-location'
import React, { useContext, useMemo, useRef } from '@shared/deps/react'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { useMemoizedFn, useSetState, useSize } from '@shared/deps/ahooks'
import { Button, Divider, Space, Table, Typography } from '@shared/deps/antd'
import { Columns, FCP, State } from './interface'
import { pagination } from '@/const'
import { columns, getSchema } from './config'

import { Locations } from '../../interface'
import { TableRowSelection } from '@shared/deps/antd'
import { getCommodityOfInvoiceTableInfo } from '@/api/finance/invoicing'
import { InvoiceContext } from '../..'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import TableConfig from '@/components/table-config'
import ReactBus from '@/utils/react-bus'
import Template from '@/components/template'
import style from './style.module.scss'
import cx from 'classnames'
import _ from '@shared/deps/lodash'

const Index: React.FC<FCP> = props => {
	const form = useRef<FormInstance>(null)
	const tableCoontentRef = useRef<HTMLDivElement>(null)
	const { loading, setContext } = useContext(InvoiceContext)
	const { current } = props
	const { state: HistoryState } = useLocation() as Locations
	const { selectedRowKeys = [], selectedRows } = HistoryState?.[current] ?? {}
	const [state, setState] = useSetState<Partial<State>>({ fold: true, pagination })
	const tableCoontentSize = useSize(tableCoontentRef)
	const tableCoontentHeight = useMemo(() => {
		const { height = 100 } = tableCoontentSize ?? {}
		return height - 90
	}, [tableCoontentSize?.height])

	const historyStateHandler = (state: object) => {
		const values = _.assign(HistoryState?.[current] ?? {}, state)
		return _.assign(HistoryState ?? {}, { [current]: values })
	}

	const schema = useMemo(() => {
		const { fold } = state
		return getSchema({ fold })
	}, [state.fold])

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
				<Typography.Link onClick={() => setState({ fold: !state.fold })}>
					<Template
						open={state?.fold}
						fillers={
							<Space size={'small'}>
								收起
								<UpOutlined />
							</Space>
						}
					>
						<Space size={'small'}>
							展开
							<DownOutlined />
						</Space>
					</Template>
				</Typography.Link>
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
				deliveryStatusList: [17, 80, 81, 82, 83]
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
				const {
					releaseQty = 0,
					commodityQty = 0,
					appliedInvoicesQty = 0,
					priceApplicationNature = 0,
					deliveryRefundSupplementStatus = 0
				} = record
				const attention =
					!!priceApplicationNature &&
					priceApplicationNature === 2 &&
					!!deliveryRefundSupplementStatus &&
					deliveryRefundSupplementStatus !== 37
				return {
					disabled:
						appliedInvoicesQty === releaseQty ||
						commodityQty === appliedInvoicesQty ||
						selectedRows?.some(
							item =>
								item?.customerName !== record.customerName ||
								item.supplier !== record.supplier ||
								item.productLine !== record.productLine
						) ||
						attention
				}
			},
			onChange(selectedRowKeys, selectedRows) {
				// 刷新页面后其他分页已选中的商品行数据会丢失、需要再次合并
				const list = [...(HistoryState?.[current]?.selectedRows ?? []), ...selectedRows.filter(Boolean)]
				selectedRows = selectedRowKeys.map(id => list.find(item => item.id === id) as Partial<Columns>)
				// 不存在已选中时以第一行为基准
				if ((HistoryState?.[current]?.selectedRowKeys?.length ?? 0) === 0) {
					const [commodityItem] = selectedRows ?? []
					const { customerName, productLine, supplier } = commodityItem ?? {}
					selectedRows = selectedRows?.filter(
						item =>
							item.customerName === customerName &&
							item.productLine === productLine &&
							item.supplier === supplier
					)
					selectedRowKeys = selectedRows.map(item => item.id).filter(Boolean) as React.Key[]
				}
				ReactBus.$emit('update-sub-menu', historyStateHandler({ selectedRowKeys, selectedRows }))
			}
		}),
		[selectedRowKeys]
	)

	return (
		<div className={style.container}>
			<FormRender
				ref={form}
				className={cx(style.form, { [style.fold]: state.fold })}
				schema={schema}
				widgets={{ searchBtnPage }}
				watch={watch}
				onMount={init}
			/>
			<Divider style={{ margin: '0 0 16px' }} />
			<div style={{ marginBottom: 16, textAlign: 'right' }}>
				已选择 <Typography.Link strong>{selectedRowKeys.length ?? 0}</Typography.Link> 项
			</div>
			<div ref={tableCoontentRef} className={style.table_wrapper}>
				<TableConfig
					rowKey={'id'}
					className={style.table}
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
					scroll={{ x: 5000, y: tableCoontentHeight }}
				/>
			</div>
		</div>
	)
}

export default Index
