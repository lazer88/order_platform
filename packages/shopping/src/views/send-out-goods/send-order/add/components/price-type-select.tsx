import useLocation from '@/hooks/use-location'
import { Form, Popover, Select, Spin } from '@shared/deps/antd'
import { FC, RefObject, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ICommodityInfo, ICommodityTableItem } from '../interface'
import {
	getListForDelivery,
	getInEffectStandardPriceList,
	listSpecifiedPrice4OrderWithBatch,
	getInEffectRebatePriceList,
	getInEffectStandardPriceListV3
} from '@/api/send-out-goods/send-order/add'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { FormInstance, WidgetProps } from '@/components/form-render'
import { CHOOSE_PRICE_TYPE_ENUM, dict } from '../config'

import { getBasicPriceRelationId, getBasicPriceTableId } from '../until'
import React from '@shared/deps/react'

interface IProps {
	record: ICommodityTableItem
	commodityInfo: ICommodityInfo
	getPayableAmount: () => void
	rowIndex: number
}

interface IOptions {
	label: string
	value: string
	data: any
}

const PriceTypeSelect: FC<IProps> = ({ record, commodityInfo, getPayableAmount, rowIndex }) => {
	const [options, setOptions] = useState<IOptions[]>()
	const [value, setValue] = useState<string>()
	const [loading, setLoading] = useState(false)
	const { state } = useLocation()
	const { deliveryId } = state ?? {}

	useEffect(() => {
		getVal()
	}, [record?.customizeType])

	const form = Form.useFormInstance()

	const getOptions = useMemoizedFn(async () => {
		setLoading(true)
		try {
			const { customerSource, channelOutletsId, customerArchivesId } = commodityInfo
			//  定制商品没有价格表
			const basicPrice =
				await getInEffectStandardPriceListV3({
					outletsId: record?.supplierOutletsId,
					commodityKeyForOrderList: [
						{ commodityId: record.commodityId, productionCodeId: record.productionCodeId, orderLineId: record.id }
					],
					orderType: record?.orderType
				})
			const params = {
				channelOutletsId: channelOutletsId,
				parentChannelOutletsId: record?.supplierOutletsId,
				orderType: record?.orderType,
				commodityKeyList: [{ commodityId: record.commodityId, productionCodeId: record.productionCodeId }]
			}
			const designPrice =
				record?.isCustomize === 1 ? { data: [] } : await listSpecifiedPrice4OrderWithBatch(params)
			const priceApply = await getListForDelivery({
				applicantId: customerSource === 1 ? channelOutletsId : customerArchivesId,
				applicantType: customerSource === 1 ? 1 : 2,
				excludeDeliveryId: deliveryId,
				orderInfoLineId: record?.id,
				orderType: record?.orderType,
				projectId: record?.opptyProjectId,
				receiverCompanyId: record?.supplier
			})

			const priceRebate = record?.isCustomize === 1 ? { data: [] } : await getInEffectRebatePriceList({
				commodityKeyList: [{ commodityId: record.commodityId, productionCodeId: record.productionCodeId }],
				excludeDeliveryId: deliveryId
			})

			const optionsOne = basicPrice?.data?.map((i: any) => {
				const priceId = getBasicPriceTableId(i)
				return {
					label: (
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<Popover content="基准价" placement="left" zIndex={9999}>
								<span>基准价</span>
							</Popover>
							<span>可用数量：--</span>
						</div>
					),
					value: `1_${priceId ?? ''}`,
					data: i
				}
			})

			const optionsTwo = designPrice?.data?.map((i: any) => {
				const content = `指定价(${i.name})`
				return {
					label: (
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<Popover content={content} placement="left" zIndex={9999}>
								<span
									style={{
										textOverflow: 'ellipsis',
										overflow: 'hidden',
										width: '100%',
										marginRight: 16
									}}
								>
									{content}
								</span>
							</Popover>
							<span>可用数量：--</span>
						</div>
					),
					value: `2_${i.priceId}`,
					data: i
				}
			})
			const optionsThree = priceApply?.data?.map((i: any) => {
				const content = `${dict.finance_price_application_scene_type?.[i?.sceneType]}申请价(${i?.priceCode})`
				return {
					label: (
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<Popover content={content} placement="left" zIndex={9999}>
								<span
									style={{
										textOverflow: 'ellipsis',
										overflow: 'hidden',
										width: '100%',
										marginRight: 16
									}}
								>
									{content}
								</span>
							</Popover>
							<span>{`可用数量：${i.availableQuantity}`}</span>
						</div>
					),
					value: `3_${i.priceListId}`,
					data: i
				}
			})

			const rebateOptions = priceRebate?.data?.map(i => {
				const content = `返利价(${i?.name})`
				return {
					label: (
						<div style={{ display: 'flex', justifyContent: 'space-between' }}>
							<Popover content={content} placement="left" zIndex={9999}>
								<span
									style={{
										textOverflow: 'ellipsis',
										overflow: 'hidden',
										width: '100%',
										marginRight: 16
									}}
								>
									{content}
								</span>
							</Popover>
							<span>{`可用数量：${i.availableRebateNum ?? '--'}`}</span>
						</div>
					),
					value: `4_${i.id}`,
					data: i
				}
			})
			const options = [...optionsOne, ...optionsTwo, ...optionsThree, ...rebateOptions]
			setOptions(options)
		} finally {
			setLoading(false)
		}
	})

	const getVal = useMemoizedFn(() => {
		let val = undefined
		if (record?.commodityPriceType === CHOOSE_PRICE_TYPE_ENUM.BASIC) {
			val = `1_${record?.specifiedPriceId ?? ''}`
		} else if (record?.priceApplicationPriceListId) {
			val = `3_${record?.priceApplicationPriceListId}`
		} else if (record?.priceRebateId || record?.commodityPriceType === CHOOSE_PRICE_TYPE_ENUM.REBATE) {
			// 返利价也存在specifiedPriceId
			val = `4_${record?.customizeType?.split('_')[1]}`
		} else if (
			record?.specifiedPriceId &&
			(record?.customizeType?.startsWith(`${CHOOSE_PRICE_TYPE_ENUM.DESIGNATED}_`) ||
				Number(record?.commodityPriceType) === 3)
		) {
			val = `2_${record?.specifiedPriceId}`
		} else {
			//  默认选中基准价
			val = `1_`
		}
		// //  没有价格时，价格类型暂无的情况，则为空
		if (record?.noPriceAvailable === true) val = undefined
		if (!record?.customizeType) val = undefined //  初始化不赋值
		setValue(val)
	})
	const _onChange = useMemoizedFn((val: { label: string; value: string }) => {
		setValue(val?.value)
		const chooseData = options?.find(i => i.value === val?.value)
		const type = val?.value?.split('_')[0]
		const rowPath = ['commodityDetails', rowIndex]
		form.setFieldValue(
			['commodityDetails', rowIndex],
			getUpdatedRow(form.getFieldValue(rowPath), type, chooseData?.data)
		)
		getPayableAmount()
	})

	const getUpdatedRow = useMemoizedFn((currentRow: any, type: string, data: any) => {
		if (type === '1') {
			const priceId = getBasicPriceTableId(data)
			return {
				...currentRow,
				commodityPrice: data?.price,
				commodityPriceType: data?.type,
				isShowPrice: data?.price === '' ? true : false, //  price返回空字符串时表示无价格权限
				//  切换到基准价时，需置空以下字段
				specifiedPriceId: priceId,
				priceApplicationPriceListId: void 0,
				priceApplicationId: void 0,
				isEstimatedPrice: void 0,
				noPriceAvailable: void 0,
				priceRebateId: void 0,
				priceRelationId: getBasicPriceRelationId(data),
				sceneType: 0,
				customizeType: `${CHOOSE_PRICE_TYPE_ENUM.BASIC}_${priceId ?? ''}`,
				commodityPriceRelationVersion: data?.version,
				priceApplicationVersion: void 0
			}
		} else if (type === '2') {
			// 指定价
			//  根据商品id和生产用编码id匹配找到对应的商品价格
			const matchData = data?.priceCommodityVOList?.find(
				(j: { commodityId: number; price: string; productionCodeId: number }) =>
					j.commodityId === currentRow.commodityId && j.productionCodeId === currentRow.productionCodeId
			)
			const price = matchData?.price
			const relationId = matchData?.relationId
			return {
				...currentRow,
				commodityPriceType: 3,
				specifiedPriceName: data?.name,
				commodityPrice: price,
				specifiedPriceId: data?.priceId,
				isShowPrice: price === '' ? true : false, //  price返回空字符串时表示无价格权限
				//  切换到基准价时，需置空以下字段
				priceApplicationPriceListId: void 0,
				priceApplicationId: void 0,
				isEstimatedPrice: void 0,
				noPriceAvailable: void 0,
				priceRebateId: void 0,
				priceRelationId: relationId,
				sceneType: 0,
				customizeType: `${CHOOSE_PRICE_TYPE_ENUM.DESIGNATED}_${data?.priceId}`,
				commodityPriceRelationVersion: void 0, //指定价没有版本
				priceApplicationVersion: void 0 //指定价没有版本
			}
		} else if (type === '3') {
			// 价格申请单
			const priceTypeObj: Record<number, string> = {
				1: data?.approvedUnitPrice,
				2: data?.estimatedUnitPrice
			}
			const price = priceTypeObj[data?.priceApplicationNature]
			return {
				...currentRow,
				priceApplicationPriceListId: data?.priceListId,
				priceApplicationId: data?.id,
				commodityPrice: price,
				availableQty: data?.availableQuantity,
				//  若【价格申请单可用数量 < 本次申请数量】，需自动更新【本次申请数量】的值为【可用数量】的值
				commodityQty:
					Number(currentRow.commodityQty) > data?.availableQuantity
						? data?.availableQuantity
						: currentRow.commodityQty,
				// priceType: `(${data?.priceCode})`,
				priceType: `${dict.finance_price_application_scene_type?.[data?.sceneType]}申请价(${data?.priceCode})`,
				isEstimatedPrice: data?.priceApplicationNature === 2, //  预估价展示预估标签
				specifiedPriceId: void 0,
				noPriceAvailable: void 0,
				commodityPriceType: 0,
				priceRebateId: void 0,
				priceRelationId: void 0,
				sceneType: data?.sceneType,
				isShowPrice: price === '' ? true : false, // 空字符串时表示无价格权限
				customizeType: `${CHOOSE_PRICE_TYPE_ENUM.PRICEAPPLY}_${data?.priceListId}`,
				priceApplicationVersion: data?.changeApplyVersion,
				commodityPriceRelationVersion: void 0
			}
		} else if (type === '4') {
			// 返利价
			return {
				...currentRow,
				availableQty: data?.availableRebateNum,
				commodityPrice: data?.price,
				priceRebateId: data?.id,
				commodityQty: data?.availableRebateNum
					? Number(currentRow.commodityQty) > data?.availableRebateNum
						? data?.availableRebateNum
						: currentRow.commodityQty
					: currentRow.commodityQty,
				priceApplicationPriceListId: void 0,
				specifiedPriceId: data?.id,
				specifiedPriceName: data?.name,
				priceApplicationId: void 0,
				isEstimatedPrice: void 0,
				noPriceAvailable: void 0,
				sceneType: 0,
				commodityPriceType: 4, // 返利价类型
				priceRelationId: data?.relationId,
				isShowPrice: data?.price === '' ? true : false, // 空字符串时表示无价格权限
				customizeType: `${CHOOSE_PRICE_TYPE_ENUM.REBATE}_${data?.id}`,
				commodityPriceRelationVersion: void 0, // 返利价没有版本
				priceApplicationVersion: void 0 // 返利价没有版本
			}
		}
	})

	const selectValue = useMemo<any>(() => {
		const type = value?.split('_')?.[0]
		const data = options?.find(i => i.value === value)?.data
		let label = <></>
		if (type === '1') {
			label = (
				<Popover content="基准价" placement="top">
					基准价
				</Popover>
			)
		} else if (type === '2') {
			const content = `指定价(${data?.name ?? record?.specifiedPriceName})`
			label = (
				<Popover content={content} placement="top">
					<span>{content}</span>
				</Popover>
			)
		} else if (type === '3') {
			// const priceApplyCode = record?.priceType?.replace('(', ',')?.replace(')', ',')?.split(',')?.[1]
			// const content = `${data?.priceCode ?? priceApplyCode}`
			const content = record?.priceType
			label = (
				<Popover content={content} placement="top">
					<span>{content}</span>
				</Popover>
			)
		} else if (type === '4') {
			const content = `返利价(${data?.name ?? record?.specifiedPriceName})`
			label = (
				<Popover content={content} placement="top">
					<span>{content}</span>
				</Popover>
			)
		}
		return { label: label, value: value }
	}, [value])

	return (
		<Spin spinning={loading}>
			<Select
				labelInValue
				value={selectValue}
				options={options}
				onChange={_onChange}
				onOpenChange={open => {
					if (open) {
						getOptions()
					}
				}}
				loading={loading}
				style={{ width: '100%' }}
			/>
		</Spin>
	)
}

export default React.memo(PriceTypeSelect, (oldProps, newProps) => {
	return JSON.stringify(oldProps) === JSON.stringify(newProps)
})
