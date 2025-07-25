import React, { useContext, useMemo } from '@shared/deps/react'
import { Button, Form, Input, Radio, Select, Space, Typography } from '@shared/deps/antd'
import { columns as defaultColumns } from './config'
import { Columns, FCP, State } from './interface'
import { dict, map } from '../../config'
import style from './style.module.scss'
import Template from '@/components/template'
import { useMemoizedFn, useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import { getNewDeliveryInfo } from '@/api/order-management/redelivery-application'
import { AContext } from '@/components/approval'
import { space } from '@/const'
import Table from '@/components/table-config'
import _ from 'lodash'

const Index: React.FC<FCP> = props => {
	const { taskName } = useContext(AContext)
	const [state, setState] = useSetState<Partial<State>>({ loading: false, list: props.value })

	const grossWeightTotal = useMemo(() => {
		const { list = [] } = state
		return list.reduce((total, item) => {
			const { grossWeight = 0 } = item
			return _.round(total + Number(grossWeight), 2)
		}, 0)
	}, [state.list])

	const CGMTotal = useMemo(() => {
		const { list = [] } = state
		return list.reduce((total, item) => {
			const { width, depth, height } = item
			const CGM = _.round((Number(width) * Number(depth) * Number(height)) / 1000000000, 2)
			return _.round(total + CGM, 2)
		}, 0)
	}, [state.list])

	const actionsWidth = useMemo(() => {
		return Math.max(
			...(props.value?.map(item => {
				const { redevelopmentSatisfiable, redevelopmentNotSatisfiableReason } = item
				return !redevelopmentSatisfiable && redevelopmentNotSatisfiableReason === '6'
					? 500
					: !redevelopmentSatisfiable
					? 310
					: 200
			}) ?? [200])
		)
	}, [props.value])

	const currentId = useMemo(() => {
		return props.id.replace(/^[^\d]+(\d.*)/, '$1').split('_')
	}, [props.id])

	const columns = useMemo(() => {
		if (taskName) {
			// 查看状态
			return [
				...defaultColumns,
				{
					width: actionsWidth,
					title: '是否改发满足要求',
					render: (value: any, record: Partial<Columns>, index: number) => {
						const {
							canApplyQty = 0,
							currentApplyQty = 0,
							redevelopmentSatisfiable,
							redevelopmentNotSatisfiableReason
						} = record
						const disabled = currentApplyQty > canApplyQty
						return (
							<Space>
								<Form.Item name={[...currentId, index, 'redevelopmentSatisfiable']} initialValue={1}>
									<Radio.Group disabled={disabled}>
										<Radio value={1}>是</Radio>
										<Radio value={0}>否</Radio>
									</Radio.Group>
								</Form.Item>
								<Form.Item
									name={[...currentId, index, 'redevelopmentNotSatisfiableReason']}
									rules={[
										{ required: redevelopmentSatisfiable === 0, message: '请选择不满足改发原因' }
									]}
									hidden={redevelopmentSatisfiable === void 0 || redevelopmentSatisfiable === 1}
									initialValue={map.order_delivery_redevelopment_not_satisfiable_reason?.[0].value}
									style={{ width: 150 }}
								>
									<Select
										placeholder={'请选择不满足改发原因'}
										disabled={disabled}
										options={map.order_delivery_redevelopment_not_satisfiable_reason}
									/>
								</Form.Item>
								<Form.Item
									name={[...currentId, index, 'redevelopmentNotSatisfiableReasonMsg']}
									rules={[
										{
											required:
												redevelopmentSatisfiable === 0 &&
												redevelopmentNotSatisfiableReason === '6',
											message: '请输入不满足改发原因'
										}
									]}
									hidden={redevelopmentSatisfiable === 1 || redevelopmentNotSatisfiableReason !== '6'}
									style={{ width: 194 }}
								>
									<Input placeholder={'请输入不满足改发原因'} disabled={disabled} max={256} />
								</Form.Item>
							</Space>
						)
					}
				}
			]
		} else {
			return [
				...defaultColumns,
				{
					title: '是否改发满足要求',
					render: (value: any, record: Partial<Columns>) => {
						const {
							redevelopmentSatisfiable,
							redevelopmentNotSatisfiableReason = '',
							redevelopmentNotSatisfiableReasonMsg
						} = record
						return (
							<Template open={redevelopmentSatisfiable !== void 0} fillers={'--'}>
								{redevelopmentSatisfiable ? '是' : '否'}
								{redevelopmentSatisfiable ? '' : '，原因：'}
								{
									dict.order_delivery_redevelopment_not_satisfiable_reason?.[
										redevelopmentNotSatisfiableReason
									]
								}
								{redevelopmentNotSatisfiableReasonMsg ? '-' : ''}
								{redevelopmentNotSatisfiableReasonMsg ?? ''}
							</Template>
						)
					}
				}
			]
		}
	}, [props.value, taskName])

	const onUpdate = useMemoizedFn(() => {
		const planItemCodeList = props.value.map(item => item.omsOrderItemCode)
		setState({ loading: true })
		getNewDeliveryInfo<Partial<Columns>[] | null>(planItemCodeList)
			.then(({ data }) => {
				const list = state.list?.map(item => {
					const {
						deliveryPlanItemStatus,
						signedQty,
						shippedQty,
						commodityQty,
						allocatedQty,
						canApplyQty,
						saleCodeList
					} = data?.find(i => i.code === item.code) ?? {}
					return {
						...item,
						deliveryPlanItemStatus,
						allocatedQty,
						signedQty,
						shippedQty,
						commodityQty,
						canApplyQty,
						erpOrderCodes: saleCodeList
					}
				})
				setState({ list })
			})
			.finally(() => setState({ loading: false }))
	})

	const init = useMemoizedFn(() => {
		setState({ list: props.value })
	})

	useUpdateLayoutEffect(init, [props.value])

	return (
		<Space direction="vertical" size={space.size} style={{ width: '100%' }}>
			<Template open={!!(state.list?.length && taskName)}>
				<Button type="primary" loading={state.loading} disabled={!state.list?.length} onClick={onUpdate}>
					更新明细行数据
				</Button>
			</Template>
			<Table
				className={style.table}
				rowKey={'id'}
				tableId={props.id}
				loading={state.loading}
				columns={columns}
				dataSource={state.list}
				pagination={false}
				scroll={{ x: 3500 }}
			/>
			<Typography.Text style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
				本次改派共计
				<Typography.Link strong>
					{state.list?.reduce((pre, cur) => pre + (cur.currentApplyQty ?? 0), 0) ?? 0}
				</Typography.Link>
				件 ,共 <Typography.Link strong>{grossWeightTotal}</Typography.Link> KG ,共{' '}
				<Typography.Link strong>{CGMTotal}</Typography.Link> CGM
			</Typography.Text>
		</Space>
	)
}

export default Index
