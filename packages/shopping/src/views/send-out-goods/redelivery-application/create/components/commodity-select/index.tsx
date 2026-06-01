import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo } from '@shared/deps/react'

import { FCP, Locations, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Popconfirm, Space, Typography } from '@shared/deps/antd'
import { space } from '@/const'
import { getColumnsHandler } from './utils'
import { Columns } from './modal/interface'
import { ColumnsType } from '@shared/deps/antd'
import { COMPONENT_ACTION } from '../../config'
import Modal from './modal'
import ReactBus from '@/utils/react-bus'
import Template from '@/components/template'
import EditableCell from './editable-cell'
import Table from '@/components/table-config'
import { DELIVERY_TYPE, ORDER_SOURCE } from './config'

const Index: React.FC<Partial<FCP>> = props => {
	const { id = '', dependent = {} } = props
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const onItemRemove = useMemoizedFn((id?: number) => {
		const list = props.value?.filter(item => item?.id !== id)
		const selectedRowKeys = state.selectedRowKeys?.filter(item => item !== id)
		props.onChange?.(list?.filter(Boolean))
		setState({ selectedRowKeys })
	})

	const actions: React.FC<Partial<Columns>> = React.memo(record => {
		return (
			<Typography.Text type="danger" style={{ cursor: 'pointer' }} onClick={() => onItemRemove(record.id)}>
				移除
			</Typography.Text>
		)
	})

	const columns = useMemo(() => {
		const { index = 0 } = dependent
		return getColumnsHandler({ Actions: actions }).map(item => {
			const { dataIndex } = item
			return {
				...item,
				onCell: (record: Partial<Columns>, currentIndex: number) => ({
					id,
					parentIndex: index,
					index: currentIndex,
					record,
					dataIndex
				})
			}
		}) as ColumnsType<Partial<Columns>>
	}, [props.id, props.value, props.dependent])

	const onUpdate = (data?: Partial<Columns>[]) => {
		// 原数据更新
		const records = props.value?.map(item => {
			if (data?.some(cur => cur.id === item.id)) {
				const { deliveryPlanItemStatus, initCanApplyQty } = data?.find(cur => cur.id === item.id) ?? {}
				return {
					...item,
					deliveryPlanItemStatus,
					initCanApplyQty
				}
			}
			return item
		})
		const originalDeliveryType = props.addons?.getValueByPath('deliveryType')
		// 新增过滤已经存在的数据
		const list = data
			?.filter(item => !records?.some(cur => cur.id === item.id))
			.map(item => {
				const { deliveryType = '', orderSource, canRedevelopmentQty } = item
				return {
					...item,
					currentApplyQty:
						orderSource === ORDER_SOURCE.HOUSEHOLD &&
						((originalDeliveryType === DELIVERY_TYPE.SMALL_LIBRARY &&
							deliveryType === DELIVERY_TYPE.CONSTRUCTION_SITE) ||
							(originalDeliveryType === DELIVERY_TYPE.CONSTRUCTION_SITE &&
								deliveryType === DELIVERY_TYPE.SMALL_LIBRARY))
							? canRedevelopmentQty
							: void 0
				}
			})
		props.onChange?.([...(records ?? []), ...(list ?? [])])
		setState({ open: false })
	}

	const onRemove = useMemoizedFn(() => {
		const list = props.value?.filter(item => !state.selectedRowKeys?.includes(item.id ?? ''))
		props.onChange?.(list?.filter(Boolean))
		setState({ selectedRowKeys: [] })
	})

	const onRowSelection = (selectedRowKeys: React.Key[]) => {
		setState({ selectedRowKeys })
	}

	const init = () => {
		let timer: NodeJS.Timeout
		const { action = COMPONENT_ACTION.CREATE, commoditySelectOpen } = History ?? {}
		if (action === COMPONENT_ACTION.CREATE && !commoditySelectOpen) {
			setState({ open: true })
			timer = setTimeout(() => {
				ReactBus.$emit('update-sub-menu', { ...History, commoditySelectOpen: true })
			}, 300)
		}
		ReactBus.$on('setRedeliveryApplicationQtyError', (list: Partial<{ code: string }>[]) => {
			if (props.value?.some(item => list.some(cur => cur.code === item.code))) {
				setState({ open: true })
			}
		})
		return () => {
			clearTimeout(timer)
		}
	}

	useEffect(init, [])

	return (
		<div style={{ maxWidth: '100%', overflow: 'hidden' }}>
			<Space direction="vertical" size={space.size} style={{ width: '100%' }}>
				<Space size={space.size}>
					<Button type="primary" ghost onClick={() => setState({ open: true })}>
						添加改发商品
					</Button>
					<Template open={!!state.selectedRowKeys?.length}>
						<Popconfirm title="请确认移除选中的商品" onConfirm={onRemove}>
							<Button danger>移除</Button>
						</Popconfirm>
					</Template>
				</Space>

				<Table
					rowKey={'id'}
					tableId={props.id}
					dataSource={props.value?.filter(Boolean)}
					rowSelection={{
						type: 'checkbox',
						fixed: 'left',
						selectedRowKeys: state.selectedRowKeys,
						onChange: onRowSelection
					}}
					components={{
						body: {
							cell: EditableCell
						}
					}}
					columns={columns}
					pagination={false}
					scroll={{ x: 2100, y: 500 }}
				/>
				<Modal
					open={state.open}
					dependent={{ ...dependent, value: props.value?.filter(Boolean) }}
					onClose={() => setState({ open: false })}
					onUpdate={onUpdate}
				/>
			</Space>
		</div>
	)
}

export default React.memo(Index)
