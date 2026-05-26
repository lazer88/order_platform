import { Button, Dropdown, Form } from '@shared/deps/antd'
import { FC, RefObject } from '@shared/deps/react'
import { CHOOSE_PRICE_TYPE_ENUM, choosePriceDropdown, dict } from '../config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FormInstance, WidgetProps } from '@/components/form-render'
import {
	ICommodityInfo,
	ICommodityTableItem,
	IInEffectRebateItem,
	IInEffectRebatePageItem,
	IPriceApply,
	IPriceListData,
	IPriceListModalState
} from '../interface'
import { getBasicPriceRelationId, getBasicPriceTableId, getTableKey, isEqualSpecial, uniqueByTwoProperties } from '../until'
import { getInEffectStandardPriceList, getInEffectStandardPriceListV3 } from '@/api/send-out-goods/send-order/add'
import BatchUseResult from './batch-use-result'
import PriceListModal from './price-list-modal'
import PriceApplyModal, { IPriceApplyItem } from './price-apply-modal'
import PriceRefundModal from './price-refund-modal'

interface IProps {
	baseForm: RefObject<FormInstance>
	deliveryId: number
	selectedRowKeys: React.Key[]
	commodityInfo: ICommodityInfo
	choosePriceBth: number
	existIsCustomize: boolean
	getPayableAmount: () => void
}

const ChoosePrice: FC<IProps> = ({
	baseForm,
	deliveryId,
	selectedRowKeys,
	commodityInfo,
	choosePriceBth,
	existIsCustomize,
	getPayableAmount
}) => {
	//  批量使用基准价失败弹窗
	const [batchResult, setBatchResult] = useSetState<{ open: boolean; data: ICommodityTableItem[] }>({
		open: false,
		data: []
	})
	//  使用指定价格表
	const [priceListState, setPriceListState] = useSetState<IPriceListModalState>({
		open: false,
		channelOutletsId: 0,
		batchNum: 0,
		commodityKeyList: [],
		supplierOutletsId: 0,
		existIsCustomize: false,
		orderType: 0
	})
	//  使用返利价格表
	const [priceRefundState, setPriceRefundState] = useSetState<IPriceListModalState>({
		open: false,
		channelOutletsId: 0,
		batchNum: 0,
		commodityKeyList: [],
		supplierOutletsId: 0,
		existIsCustomize: false,
		orderType: 0
	})
	//  使用价格申请单
	const [priceApplyData, setPriceApplyData] = useSetState<IPriceApply>({
		open: false,
		customerSource: 0,
		channelOutletsId: 0,
		customerArchivesId: 0,
		receiverCompanyId: 0,
		priceApplicationPriceListId: 0,
		batchNum: 1,
		orderInfoLineIdList: [],
		commodityKeyList: [],
		opptyProjectId: 0,
		orderType: 0
	})
	const form = Form.useFormInstance()
	const handleClickDropMenu = useMemoizedFn((key: string) => {
		switch (key) {
			case '1':
				useBasicPrice()
				break
			case '2':
				useDesignatedPrice()
				break
			case '3':
				useRefundPrice()
				break
			case '4':
				usePriceApply()
				break
			default:
				break
		}
	})

	//  使用基准价
	const useBasicPrice = useMemoizedFn(() => {
		const value = form.getFieldValue('commodityDetails')
		const filterData = value?.filter((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
			return selectedRowKeys.includes(i?.[key] as React.Key)
		})
		const commodityIdAndProductionCodeIdQueries = filterData?.map((i: ICommodityTableItem) => {
			return { commodityId: i.commodityId, productionCodeId: i.productionCodeId, orderLineId: i.id }
		})
		const params = {
			outletsId: filterData[0]?.supplierOutletsId,
			// commodityKeyList: commodityIdAndProductionCodeIdQueries,
			commodityKeyForOrderList: commodityIdAndProductionCodeIdQueries,
			orderType: filterData[0]?.orderType
		}

		getInEffectStandardPriceListV3(params).then(({ data }) => {
			const noStandPriceData: ICommodityTableItem[] = []
			const newData = value.map((i: ICommodityTableItem) => {
				const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
				if (selectedRowKeys.includes(i?.[key] as React.Key)) {
					const commodityIdFind = data.findIndex(
						(j: { commodityId: number; productionCodeId: number; orderLineId: number; pricingCode?: string }) => {
							// 定制商品 【排产-生产用编码】，则以【排产-生产用编码】与【基准价-定价编码】进行匹配
							if (i.isCustomize === 1) {
								if (i.productionScheduleCode) {
									return j.pricingCode === i.productionScheduleCode
								}
								// 没有则无需匹配
								return false
							}
							//  匹配商品
							return j.commodityId === i.commodityId &&
								// j.productionCodeId === i.productionCodeId &&
								isEqualSpecial(j.productionCodeId, i.productionCodeId) && //  生产用编码后端返回可能为null或0，两边不一致，当作相等处理
								j.orderLineId === i.id // 匹配订单行id
							//  定制商品没有基
							// i.isCustomize !== 1 //  定制商品没有基准价
						}
					)
					if (commodityIdFind > -1) {
						const basicPriceData = data[commodityIdFind]
						const price = basicPriceData?.price
						const type = basicPriceData?.type
						const priceId = getBasicPriceTableId(basicPriceData)
						return {
							...i,
							commodityPrice: price,
							commodityPriceType: type,
							isShowPrice: price === '' ? true : false, //  price返回空字符串时表示无价格权限
							//  切换到基准价时，需置空以下字段
							specifiedPriceId: priceId,
							priceRelationId: getBasicPriceRelationId(basicPriceData),
							priceApplicationPriceListId: void 0,
							priceApplicationId: void 0,
							isEstimatedPrice: void 0,
							noPriceAvailable: void 0,
							priceRebateId: void 0,
							sceneType: 0,
							customizeType: `${CHOOSE_PRICE_TYPE_ENUM.BASIC}_${priceId ?? ''}`,
							commodityPriceRelationVersion: basicPriceData?.version,
							priceApplicationVersion: void 0
						}
					} else {
						noStandPriceData.push(i)
						return i
					}
				} else {
					return i
				}
			})
			if (noStandPriceData?.length > 0) {
				setBatchResult({
					open: true,
					data: noStandPriceData
				})
			}
			form.setFieldsValue({ commodityDetails: newData })
			getPayableAmount()
		})
	})

	//  使用指定价
	const useDesignatedPrice = useMemoizedFn(() => {
		const value = form.getFieldValue('commodityDetails')
		const filterData = value?.filter((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
			return selectedRowKeys.includes(i?.[key] as React.Key)
		})
		const commodityKeyList = filterData?.map((i: ICommodityTableItem) => {
			return { commodityId: i.commodityId, productionCodeId: i.productionCodeId }
		})
		const duplicateData = uniqueByTwoProperties(commodityKeyList, 'commodityId', 'productionCodeId') //  去重
		setPriceListState({
			open: true,
			channelOutletsId: commodityInfo.channelOutletsId,
			commodityKeyList: duplicateData,
			batchNum: choosePriceBth,
			supplierOutletsId: filterData[0]?.supplierOutletsId,
			existIsCustomize: existIsCustomize,
			orderType: filterData[0]?.orderType
		})
	})

	// 使用返利价
	const useRefundPrice = useMemoizedFn(() => {
		const value = form.getFieldValue('commodityDetails')
		const filterData = value?.filter((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
			return selectedRowKeys.includes(i?.[key] as React.Key)
		})
		const commodityKeyList = filterData?.map((i: ICommodityTableItem) => {
			return { commodityId: i.commodityId, productionCodeId: i.productionCodeId }
		})
		const duplicateData = uniqueByTwoProperties(commodityKeyList, 'commodityId', 'productionCodeId') //  去重
		setPriceRefundState({
			open: true,
			channelOutletsId: commodityInfo.channelOutletsId,
			commodityKeyList: duplicateData,
			batchNum: choosePriceBth,
			supplierOutletsId: filterData[0]?.supplierOutletsId,
			existIsCustomize: existIsCustomize,
			orderType: filterData[0]?.orderType
		})
	})

	//  使用价格申请单
	const usePriceApply = useMemoizedFn(() => {
		const value = form.getFieldValue('commodityDetails')
		const filterData = value?.filter((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
			return selectedRowKeys.includes(i?.[key] as React.Key)
		})
		const orderInfoLineIdList = filterData?.map((i: ICommodityTableItem) => i.id)
		const priceApplicationPriceListId = filterData?.map((i: ICommodityTableItem) => i.priceApplicationPriceListId)
		const commodityKeyList = filterData?.map((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
			return {
				commodityId: i.commodityId,
				productionCodeId: i.productionCodeId,
				orderLineId: i.id,
				no: i?.[key],
				isCustomize: i?.isCustomize
			}
		})
		setPriceApplyData({
			open: true,
			customerArchivesId: commodityInfo.customerArchivesId,
			customerSource: commodityInfo.customerSource,
			channelOutletsId: commodityInfo.channelOutletsId,
			receiverCompanyId: filterData[0].supplier,
			opptyProjectId: filterData[0].opptyProjectId,
			orderInfoLineIdList: orderInfoLineIdList,
			batchNum: choosePriceBth,
			priceApplicationPriceListId: priceApplicationPriceListId,
			commodityKeyList: commodityKeyList,
			orderType: filterData[0].orderType
		})
	})

	//  确认选择指定价格表
	const onConfirmPriceList = (data: IPriceListData[]) => {
		const value = form.getFieldValue('commodityDetails')
		const newData = value.map((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
			if (selectedRowKeys.includes(i?.[key] as React.Key)) {
				const { name, priceCommodityVOList, priceId } = data[0] ?? {}
				//  根据商品id和生产用编码id匹配找到对应的商品价格
				const matchCommodity = priceCommodityVOList?.find(
					j => j.commodityId === i.commodityId && isEqualSpecial(j.productionCodeId, i.productionCodeId) //  生产用编码后端返回可能为null或0，两边不一致，当作相等处理
				)
				const price = matchCommodity?.price
				return {
					...i,
					commodityPriceType: 3,
					specifiedPriceName: name,
					commodityPrice: price,
					specifiedPriceId: priceId,
					isShowPrice: price === '' ? true : false, //  price返回空字符串时表示无价格权限
					//  切换到基准价时，需置空以下字段
					priceApplicationPriceListId: void 0,
					priceApplicationId: void 0,
					isEstimatedPrice: void 0,
					noPriceAvailable: void 0,
					priceRelationId: matchCommodity?.relationId,
					priceRebateId: void 0,
					sceneType: 0,
					customizeType: `${CHOOSE_PRICE_TYPE_ENUM.DESIGNATED}_${priceId}`,
					commodityPriceRelationVersion: void 0,
					priceApplicationVersion: void 0
				}
			} else {
				return i
			}
		})
		form.setFieldsValue({ commodityDetails: newData })
		getPayableAmount()
	}

	// 确认选择返利价
	const onConfirmRebatePrice = (data: IInEffectRebatePageItem[]) => {
		if (data?.length > 0) {
			const value = form.getFieldValue('commodityDetails')
			const newTableData = value.map((i: ICommodityTableItem) => {
				const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
				if (selectedRowKeys.includes(i?.[key] as React.Key)) {
					if (data?.length > 0) {
						const priceCommodityVOList = data[0]?.priceCommodityVOList
						const matchRebate = priceCommodityVOList?.find(
							j =>
								j.commodityId === i.commodityId &&
								isEqualSpecial(j.productionCodeId, i.productionCodeId) //  生产用编码后端返回可能为null或0，两边不一致，当作相等处理
						)
						if (matchRebate) {
							return {
								...i,
								availableQty: matchRebate?.availableRebateNum,
								commodityPrice: matchRebate?.price,
								commodityPriceType: 4,
								priceRebateId: data[0]?.id,
								commodityQty: matchRebate?.availableRebateNum
									? Number(i.commodityQty) > matchRebate?.availableRebateNum
										? matchRebate?.availableRebateNum
										: i.commodityQty
									: i.commodityQty,
								priceApplicationPriceListId: void 0,
								specifiedPriceId: data[0]?.id,
								specifiedPriceName: data[0]?.name,
								priceApplicationId: void 0,
								isEstimatedPrice: void 0,
								noPriceAvailable: void 0,
								sceneType: 0,
								priceRelationId: matchRebate?.relationId,
								isShowPrice: matchRebate?.price === '' ? true : false, // 空字符串时表示无价格权限
								customizeType: `${CHOOSE_PRICE_TYPE_ENUM.REBATE}_${data[0]?.id}`,
								commodityPriceRelationVersion: void 0,
								priceApplicationVersion: void 0
							}
						} else {
							return i
						}
					} else {
						return i
					}
				} else {
					return i
				}
			})
			form.setFieldsValue({ commodityDetails: newTableData })
			getPayableAmount()
		}
	}

	//  批量关联价格申请单
	const confirmPriceApplyBatch = useMemoizedFn((data: IPriceApplyItem[]) => {
		if (data?.length > 0) {
			const value = form.getFieldValue('commodityDetails')
			const newTableData = value.map((i: ICommodityTableItem) => {
				const key = getTableKey(i, baseForm.current?.getValues().deliveryType, deliveryId)
				if (selectedRowKeys.includes(i?.[key] as React.Key)) {
					//  根据前端传了no字段，根据no字段匹配价格清单
					const matchData = data.filter(j => j?.no === i?.[key])
					if (matchData?.length > 0) {
						const priceTypeObj: Record<number, string> = {
							1: matchData[0]?.approvedUnitPrice,
							2: matchData[0]?.estimatedUnitPrice
						}
						const price = priceTypeObj[matchData[0]?.priceApplicationNature]
						return {
							...i,
							priceApplicationPriceListId: matchData[0]?.priceListId,
							priceApplicationId: matchData[0]?.id,
							// isPriceApplication: false,
							commodityPrice: price,
							noPriceAvailable: false,
							availableQty: matchData[0]?.availableQuantity,
							priceType: `${dict.finance_price_application_scene_type?.[matchData[0]?.sceneType]}申请单(${matchData[0]?.priceCode
								})`,
							commodityPriceType: 0,
							//  若【价格申请单可用数量 < 本次申请数量】，需自动更新【本次申请数量】的值为【可用数量】的值
							commodityQty:
								Number(i.commodityQty) > matchData[0]?.availableQuantity
									? matchData[0]?.availableQuantity
									: i.commodityQty,
							isEstimatedPrice: matchData[0]?.priceApplicationNature === 2, //  预估价展示预估标签
							isShowPrice: price === '' ? true : false, // 空字符串时表示无价格权限
							specifiedPriceId: void 0,
							priceRelationId: void 0,
							priceRebateId: void 0,
							sceneType: matchData[0]?.sceneType,
							customizeType: `${CHOOSE_PRICE_TYPE_ENUM.PRICEAPPLY}_${matchData[0]?.priceListId}`,
							priceApplicationVersion: matchData[0]?.changeApplyVersion,
							commodityPriceRelationVersion: void 0
						}
					} else {
						return i
					}
				} else {
					return i
				}
			})
			form.setFieldsValue({ commodityDetails: newTableData })
			getPayableAmount()
		}
	})
	return (
		<>
			<Dropdown
				menu={{
					items: choosePriceDropdown,
					onClick: v => handleClickDropMenu(v.key)
				}}
			>
				<Button type="primary">选择价格</Button>
			</Dropdown>
			<PriceListModal
				{...priceListState}
				onClose={() => setPriceListState({ open: false })}
				onConfirm={onConfirmPriceList}
			/>
			<BatchUseResult {...batchResult} onClose={() => setBatchResult({ open: false })} />
			<PriceApplyModal
				{...priceApplyData}
				excludeDeliveryId={deliveryId}
				onClose={() => setPriceApplyData({ open: false })}
				dict={dict}
				onBatchConfirm={confirmPriceApplyBatch}
				selectedIds={[priceApplyData.priceApplicationPriceListId]}
			/>
			<PriceRefundModal
				{...priceRefundState}
				onClose={() => setPriceRefundState({ open: false })}
				onConfirm={onConfirmRebatePrice}
			/>
		</>
	)
}

export default ChoosePrice
