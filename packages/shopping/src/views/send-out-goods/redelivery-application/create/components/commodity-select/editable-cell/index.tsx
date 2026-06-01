import useLocation from '@/hooks/use-location'
import Template from '@/components/template'
import { Columns } from '../modal/interface'
import { Form, InputNumber, Typography } from '@shared/deps/antd'
import { useContext, useMemo } from '@shared/deps/react'
import { DependentContext } from '../../order-redelivery-apply-list/config'

import { Locations } from '../interface'
import { DELIVERY_TYPE, ORDER_SOURCE } from '../config'

interface FCP {
	id: string
	index: number
	dataIndex: string
	parentIndex: number
	record: Partial<Columns>
}

const Index: React.FC<Partial<FCP>> = props => {
	const { id = '', parentIndex = 0, index = 0, dataIndex = '', record = {}, ...reuslt } = props
	const { id: currentId = '', canRedevelopmentQty = 0, orderSource, deliveryType } = record
	const { state: History } = useLocation() as Locations
	const { multiplePlacesUnload = 0, parent, deliveryType: originalDeliveryType } = useContext(DependentContext)

	const ismultiplePlacesUnload = useMemo(() => {
		return multiplePlacesUnload >= 2
	}, [multiplePlacesUnload])

	const currenCanApplyQty = useMemo(() => {
		const list = parent?.filter((_, ci) => ci !== parentIndex)
		const { initCanApplyQty = 0 } = History?.latestCommodityInfo?.[currentId] ?? {}
		const sum =
			list?.reduce((pre, cur) => {
				const { redevelopmentPlanItemList } = cur
				const { currentApplyQty = 0 } = redevelopmentPlanItemList?.find(item => item.id === currentId) ?? {}
				return pre + currentApplyQty
			}, 0) ?? 0
		return ismultiplePlacesUnload ? initCanApplyQty - sum : canRedevelopmentQty
	}, [parent, ismultiplePlacesUnload, canRedevelopmentQty])

	const isCanApply = useMemo(() => {
		return currenCanApplyQty > 0
	}, [currenCanApplyQty])

	// 网批订单&小库改工地或工地改小库需要一次性提货
	const oneTimePickup = useMemo(() => {
		return (
			orderSource === ORDER_SOURCE.HOUSEHOLD &&
			(((originalDeliveryType as unknown as DELIVERY_TYPE) === DELIVERY_TYPE.SMALL_LIBRARY &&
				deliveryType === DELIVERY_TYPE.CONSTRUCTION_SITE) ||
				((originalDeliveryType as unknown as DELIVERY_TYPE) === DELIVERY_TYPE.CONSTRUCTION_SITE &&
					deliveryType === DELIVERY_TYPE.SMALL_LIBRARY))
		)
	}, [originalDeliveryType, deliveryType, orderSource])

	const name = useMemo(() => {
		return [...id.replace(/^[^\d]+(\d.*)/, '$1').split('_'), index, 'currentApplyQty'].map(key =>
			isNaN(Number(key)) ? key : Number(key)
		)
	}, [index])
	return (
		<td {...reuslt}>
			<Template open={['currenCanApplyQty', 'currentApplyQty'].includes(dataIndex)} fillers={props.children}>
				<Template open={dataIndex === 'currenCanApplyQty'}>
					<Template open={isCanApply} fillers={<Typography.Text type="danger">0</Typography.Text>}>
						<Typography.Text type="warning">{currenCanApplyQty}</Typography.Text>
					</Template>
				</Template>
				<Template open={dataIndex === 'currentApplyQty'}>
					<Form.Item
						name={name}
						rules={[
							{ required: true, message: '请输入本次申请数量' },
							{
								validator: async (rules, value) => {
									if (value > currenCanApplyQty) {
										throw new Error('申请数量大于可申请数量')
									} else if (value < 1) {
										throw new Error('本次申请数量不能小于1')
									}
								}
							}
						]}
					>
						<InputNumber
							min={1}
							max={currenCanApplyQty}
							autoComplete="on"
							placeholder="请输入本次申请数量"
							disabled={[81, 83].includes(record.deliveryPlanItemStatus ?? 0) || oneTimePickup}
						/>
					</Form.Item>
				</Template>
			</Template>
		</td>
	)
}
export default Index
