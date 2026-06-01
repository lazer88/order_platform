import useLocation from '@/hooks/use-location'
import React, { useContext, useMemo, useRef } from '@shared/deps/react'
import { useMemoizedFn, useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import { Columns, FCP, State } from './interface'
import { Alert, Button, Divider, message, Space, Table, Typography } from '@shared/deps/antd'
import { columns, WAREHOUSE_CODE_DEFAULT, schema } from './config'
import { getCommodityList } from '@/api/send-out-goods/redelivery-application'
import { space } from '@/const'

import { Locations } from '../interface'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import { DependentContext } from '../../order-redelivery-apply-list/config'

const Index: React.FC<Partial<FCP>> = props => {
	const { dependent = {} } = props
	const form = useRef<FormInstance>(null)
	const { deliveryType } = useContext(DependentContext)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const actions: React.FC = () => {
		const onReset = () => {
			form.current?.resetFields()
			init()
		}
		const onSearch = () => {
			form.current?.validateFields().then(values => {
				getTableData(values)
			})
		}
		return (
			<Space size={space.size} style={{ justifyContent: 'flex-end' }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</Space>
		)
	}

	const getCheckboxProps = useMemo(() => {
		return (record: Partial<Columns>) => {
			const { parent, index } = dependent
			const list = parent
				?.filter((_, currentIndex) => currentIndex !== index)
				.reduce<Partial<Columns>[]>((prev, cur) => {
					return [...prev, ...(cur.redevelopmentPlanItemList ?? [])]
				}, [])
			const { canRedevelopmentQty = 0 } = record
			const disabled =
				canRedevelopmentQty <= 0 ||
				list?.some(item => item.id === record.id && [81, 83].includes(item.deliveryPlanItemStatus ?? 0))
			return { disabled }
		}
	}, [state.dataSource, state.selectedRowKeys])

	// const onSelectedRowKeysChange = useMemoizedFn(() => {
	// 	const { value: selectedRows } = dependent
	// 	console.log(selectedRows)
	// 	const selectedRowKeys = selectedRows?.map(item => item.id ?? Date.now())
	// 	setState({ selectedRowKeys })
	// })

	const onSelect = useMemoizedFn((selectedRowKeys: React.Key[], selectedRows: Partial<Columns>[]) => {
		setState({ selectedRowKeys, selectedRows })
	})

	const onOk = useMemoizedFn(() => {
		if (state.selectedRowKeys?.length) {
			const list = state.dataSource?.filter(item => state.selectedRowKeys?.includes(item.id ?? ''))
			props.onUpdate?.(list)
		} else {
			message.error('请选择改发商品')
		}
	})

	const getTableData = (values?: object) => {
		const params = {
			warehouseCode: WAREHOUSE_CODE_DEFAULT,
			deliveryType,
			...values
		}
		setState({ loading: true })
		getCommodityList<Partial<Columns>[] | undefined>(params)
			.then(({ data }) => {
				const { latestCommodityInfo = {} } = History ?? {}
				const { multiplePlacesUnload = 0, parent, value, index } = dependent
				const dataSource = data?.map(item => {
					const { id = '', canRedevelopmentQty: initCanApplyQty = 0 } = item
					latestCommodityInfo[id] = { initCanApplyQty }
					return { ...item, initCanApplyQty, canRedevelopmentQty: initCanApplyQty }
				})
				const selectedRowKeys = value
					?.map(item => item.id ?? Date.now())
					.filter(id => dataSource?.some(item => item.id === id))
				const selectedRows = dataSource?.filter(item => selectedRowKeys?.includes(item.id ?? 0))
				if (multiplePlacesUnload >= 2) {
					const list = parent?.filter((_, ci) => ci !== index)
					const commodityList = dataSource?.map(item => {
						const { id: currentId, canRedevelopmentQty: initCanApplyQty = 0 } = item
						const alreadyApplyQty =
							list?.reduce((acc, cur) => {
								const { redevelopmentPlanItemList = [] } = cur
								const qty = redevelopmentPlanItemList.reduce((acc, cur) => {
									const { id, currentApplyQty = 0 } = cur
									return acc + (currentId === id ? currentApplyQty : 0)
								}, 0)
								return acc + qty
							}, 0) ?? 0
						const isCanApply = initCanApplyQty > alreadyApplyQty
						const canRedevelopmentQty = isCanApply ? initCanApplyQty - alreadyApplyQty : 0
						return { ...item, initCanApplyQty, canRedevelopmentQty }
					})

					setState({ dataSource: commodityList, selectedRowKeys, selectedRows })
				} else {
					setState({ dataSource, selectedRowKeys, selectedRows })
				}
				ReactBus.$emit('update-sub-menu', { ...History, latestCommodityInfo })
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	const init = (params?: Partial<{ orderDeliveryInfoCode: string; warehouseCode: string }>) => {
		if (props.open) {
			if (state.fromRenderStatus || params) {
				const { orderDeliveryInfoCode, warehouseCode: warehouseCodeCopy } = params ?? {}
				const { parent, value } = dependent
				const [first = {}] = value?.length
					? value
					: parent?.find(item => item.redevelopmentPlanItemList?.length)?.redevelopmentPlanItemList ?? []
				const { warehouseCode: _warehouseCode } = first
				const warehouseCode = warehouseCodeCopy ?? _warehouseCode ?? WAREHOUSE_CODE_DEFAULT
				form.current?.setSchemaByPath('warehouseCode', {
					disabled: !!_warehouseCode || value?.length
				})
				form.current?.setValueByPath('orderDeliveryInfoCodeLike', orderDeliveryInfoCode)
				form.current?.setValueByPath('warehouseCode', warehouseCode)
				form.current?.validateFields().then(values => {
					getTableData(values)
				})
			}
		} else {
			form?.current?.resetFields()
		}
	}

	const onFormMount = useMemoizedFn(() => {
		const { orderDeliveryInfoCode, warehouseCode } = History ?? {}
		setState({ fromRenderStatus: true })
		init({ orderDeliveryInfoCode, warehouseCode })
		ReactBus.$emit('update-sub-menu', { ...History, orderDeliveryInfoCode: void 0, warehouseCode: void 0 })
	})

	// useUpdateLayoutEffect(onSelectedRowKeysChange, [dependent?.value])

	useUpdateLayoutEffect(init, [props.open])

	return (
		<Drawer
			title={'选择改发商品'}
			width={Math.max(1200, window.innerWidth - 200)}
			okButtonProps={{ loading: state.loading }}
			onOk={onOk}
			footer={
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Typography.Text type="secondary">
						已选择 <Typography.Link>{state.selectedRowKeys?.length ?? 0}</Typography.Link> 项
					</Typography.Text>
					<Space>
						<Button type="primary" ghost onClick={props.onClose}>
							取消
						</Button>
						<Button type="primary" loading={state.loading} onClick={onOk}>
							确定
						</Button>
					</Space>
				</div>
			}
			{...props}
		>
			<Space direction="vertical" size={space.size} style={{ width: '100%' }}>
				<Alert type="warning" showIcon message={'仅支持针对已寻源但未出库的发货单商品进行改发'} />
				<FormRender
					ref={form}
					disabled={state.loading}
					schema={schema}
					widgets={{ actions }}
					onMount={onFormMount}
				/>
			</Space>
			<Divider style={{ marginTop: 0 }} />
			<Table
				rowKey={'id'}
				loading={state.loading}
				rowSelection={{
					type: 'checkbox',
					fixed: 'left',
					selectedRowKeys: state.selectedRowKeys,
					getCheckboxProps,
					onChange: onSelect
				}}
				columns={columns}
				dataSource={state.dataSource}
				pagination={false}
				scroll={{ x: 1700 }}
			/>
		</Drawer>
	)
}

export default React.memo(Index)
