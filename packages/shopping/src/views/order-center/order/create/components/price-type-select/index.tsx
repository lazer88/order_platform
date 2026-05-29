import React, { memo, ReactNode, useMemo, useRef, useState } from '@shared/deps/react'
import { Form, FormInstance, message, Select, Tooltip } from '@shared/deps/antd'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import { getAppointPriceList, getBasePriceList, getPriceForOrder, getRebatePricesList } from '@/api/order'
import { CounterState } from '@/store/features/counter'
import { useSelector } from 'react-redux'
import { deepCopy, showStringByLength } from '@/utils/common'
import {
	productColumns,
	TAppointPriceArr,
	TBasePriceArr,
	TOrderState,
	TProduct,
	TRebatePriceArr
} from '../../interface'
import style from './index.module.scss'
import { getInEffectStandardPriceList } from '@/api/send-out-goods/send-order/add'
import type { WidgetAddonsType } from '@shared/deps/form-render'
import { ORDER_TYPE } from '../../newConfig'
interface Props {
	record: TProduct
	dict: Record<string, any>
	state: TOrderState
	detail: any
	index: number
	addons: WidgetAddonsType
	onChange: (value: any) => void
	// setTableData: React.Dispatch<React.SetStateAction<productColumns[]>>
	// tableData: productColumns[]
}
const Index = (props: Props) => {
	const { record, dict, state, detail, index, addons, onChange } = props
	const [selectLoading, setSelectLoading] = useBoolean()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const selectRef = useRef<any>(null)

	// 价格下拉框数据
	const [priceOptions, setPriceOptions] = useSetState<{
		data: {
			priceRelationId: any
			selectPriceTypeKey: number
			priceApplicationId: number | undefined
			commodityId?: number
			priceCommodityVOList?: { commodityId: number; productionCodeId?: number; price: number }[]
			name: string
			type: number
			price?: number
			specifiedPriceId?: number
			key: number
			allName: string
			canOrderNum?: number
			commodityPriceName?: string
			priceApplicationCode?: string
			priceApplicationNature?: number
		}[]
		open: boolean
	}>({ data: [], open: false })

	const [priceTypeOptions, defalutPriceTypeObj] = useMemo(() => {
		console.log(record, priceOptions.data)

		let thisRecord = record

		const {
			priceApplicationPriceListId, // 4402
			priceApplicationSceneType, // 4
			sceneType,
			code,
			canOrderNum, // 9495
			availableRebateNum,
			numConfig,
			commodityPriceType, // null
			quotationBomId, // Y202410-012
			quotationPriceListId,
			businessClassification,
			priceApplicationPriceCode,
			priceApplicationPriceType,
			commodityPriceName // null
		} = thisRecord ?? {}
		const config: Record<string, boolean> = {
			1: !!priceApplicationPriceListId || !!priceApplicationPriceCode,
			2: commodityPriceType === 1,
			3: commodityPriceType === 3,
			4: commodityPriceType === 4,
			5: !!priceApplicationPriceType
			// 6: !!priceApplicationPriceCode
		}
		const getValue = (allName?: boolean) => {
			const values: Record<string, ReactNode> = {
				1: `${dict?.finance_price_application_scene_type[sceneType || priceApplicationSceneType!]}申请单(${
					allName ? priceApplicationPriceCode : priceApplicationPriceCode?.slice(0, 6)
				}${allName ? '' : '...'})`,
				2: commodityPriceType ? dict?.commodity_price_type[commodityPriceType?.toString()] : '',
				3: commodityPriceType
					? `${dict?.commodity_price_type[commodityPriceType?.toString()]}(${
							allName ? commodityPriceName : commodityPriceName?.slice(0, 6)
					  }${allName ? '' : '...'})`
					: '',
				4: commodityPriceType
					? `${dict?.commodity_price_type[commodityPriceType?.toString()]}(${
							allName ? commodityPriceName : commodityPriceName?.slice(0, 6)
					  }${allName ? '' : '...'})`
					: '',
				5: priceApplicationPriceType ? priceApplicationPriceType : ''
				// 6:`${dict?.finance_price_application_scene_type[sceneType || priceApplicationSceneType!]}申请单(${
				// 	allName ? priceApplicationPriceCode : priceApplicationPriceCode?.slice(0, 6)
				// }${allName ? '' : '...'})`
			}
			return values
		}

		let name = Object.keys(config)
			.map(key => config[key] && getValue()[key])
			.find(e => e)
		let allName = Object.keys(config)
			.map(key => config[key] && getValue(true)[key])
			.find(e => e)
		console.log('name', name, 'allName', allName)

		let obj: any =
			thisRecord?.commodityPrice === null ||
			(!thisRecord?.commodityPriceType &&
				!thisRecord?.priceApplicationPriceCode &&
				thisRecord?.businessClassification !== 5)
				? null
				: {
						...thisRecord,
						selectPriceTypeKey: thisRecord?.selectPriceTypeKey || 0,
						commodityId: thisRecord?.commodityId,
						name: name?.toString() ?? '',
						allName,
						commodityPriceName,
						canOrderNum:
							thisRecord.commodityPriceType == 4
								? !numConfig && !availableRebateNum
									? 0
									: availableRebateNum
								: canOrderNum,
						availableQuantity:
							thisRecord.commodityPriceType == 4
								? !numConfig && !availableRebateNum
									? 0
									: availableRebateNum
								: canOrderNum,
						// disabled: true,
						code,
						type: thisRecord.commodityPriceType ? thisRecord.commodityPriceType : 2,
						price: thisRecord.actualPaymentPrice || thisRecord.commodityPrice
				  }
		// console.log('obj', obj);

		//  要把基准价和指定价过滤接口获取的数据
		let options = priceOptions.data

		// if ([1, 3].includes(obj.type)) {
		options = options.filter(v => {
			if (v.type === 1 && thisRecord?.commodityPriceType === 1) {
				obj.commodityPrice = v?.price
				obj.price = v?.price
				return false
			} else if (v.type === 3) {
				if (
					v.specifiedPriceId === obj?.specifiedPriceId &&
					v?.priceCommodityVOList?.findIndex(val =>
						val.productionCodeId
							? val?.productionCodeId === obj?.productionCodeId && val.commodityId == obj?.commodityId
							: val?.commodityId == obj?.commodityId
					) !== -1
				) {
					return false
				}
			} else if (v.type === 2) {
				if (v.priceApplicationId === obj?.priceApplicationId && v.commodityId === obj?.commodityId) {
					obj.canOrderNum = v?.canOrderNum
					obj.availableQuantity = v?.canOrderNum
					obj.orderQty = v?.canOrderNum
					return false
				}
			} else if (v.type === 4) {
				if (v.specifiedPriceId === obj?.specifiedPriceId && v.commodityId === obj?.commodityId) {
					obj.canOrderNum = v?.canOrderNum
					obj.availableQuantity = v?.canOrderNum
					obj.orderQty = v?.canOrderNum
					return false
				}
			}
			return true
		})
		options = options.map((v, index) => {
			v.selectPriceTypeKey = index
			if (v.selectPriceTypeKey === obj?.selectPriceTypeKey) {
				v.selectPriceTypeKey = options?.length + 99
			}
			return v
		})
		// }
		console.log(obj, options)

		return [obj ? [{ ...obj }, ...options] : options, obj]
	}, [record, dict, priceOptions.data])
	// console.log('defalutPriceTypeObj', defalutPriceTypeObj);

	const _getPrice = async () => {
		let arriveAddress = addons?.getValues()?.arriveAddress
		console.log('请先选择设备运达地点', arriveAddress)

		if (state?.orderType == ORDER_TYPE.SECOND_ORDER && !arriveAddress?.code?.length) {
			message.error('请先选择设备运达地点')
			return
		}
		// 如果是定制商品，不用请求，默认没有价格类型
		if (record?.isCustomize && !state?.opptyInfo && state?.orderType != 4) {
			setPriceOptions({ open: true })
			return
		}
		const { commodityId, productionCodeId, isCustomize } = record ?? {}
		const opptyInfo = addons?.getValues()?.opptyInfo ?? {}
		setSelectLoading.on()
		// 价格申请单价格、指定价格申请单、基准价
		// 价格申请单
		let { data: applyPriceArr }: any = await getPriceForOrder({
			applicantId: user.outletsId,
			applicantType: state?.placeOrderType || 1,
			orderType: state?.orderType,
			receiverCompanyId: state?.supplier || detail?.supplier,
			projectId: opptyInfo?.projectId,
			commodityClassification: state?.orderType == 4 ? 2 : 1,
			commodityKey: { commodityId, productionCodeId },
			excludeOrderId: state?.isEdit ? state?.id : void 0
		})
		// 如果是定制 + 二类订单 不需要请求基准价和指定价
		let basePriceArr: TBasePriceArr[] = []
		let appointPriceArr: TAppointPriceArr[] = []
		let rebatePriceArr: TRebatePriceArr[] = []
		let canGetData = (!isCustomize && state?.orderType == 4) || state?.orderType != 4
		if (canGetData) {
			//基准价
			let { data: baseArr }: { data: TBasePriceArr[] } = await getInEffectStandardPriceList({
				// directOrder: true,
				orderType: state?.orderType,
				outletsId: state?.supplierOutletsId || 1,
				regionCode: arriveAddress?.code?.[0]?.value,
				commodityKeyList: [{ commodityId, productionCodeId }]
			})
			// baseArr = [{ commodityId: 909, price: 66.66 }]
			basePriceArr = baseArr
			//指定价
			let { data: appointArr }: { data: TAppointPriceArr[] } = await getAppointPriceList({
				orderType: state?.orderType,
				channelOutletsId: user?.outletsId,
				parentChannelOutletsId: state?.supplierOutletsId || 1,
				regionCode: arriveAddress?.code?.[0]?.value,
				commodityKeyList: [{ commodityId, productionCodeId }]
			})
			appointPriceArr = appointArr
		}
		if (state?.orderType != 4) {
			//返利价
			let { data: rebateArr }: { data: TRebatePriceArr[] } = await getRebatePricesList({
				commodityKeyList: [{ commodityId, productionCodeId }],
				excludeOrderId: detail?.id
			})
			console.log('rebateArr', rebateArr)
			// rebateArr = [{ commodityId: 909, price: 66.66, id: 77, relationId: 88, name: '我的返利价啊啊啊啊', availableRebateNum: 40, type: 4 }]
			rebatePriceArr = rebateArr
		}
		let appOptions = []
		appOptions = applyPriceArr?.map((v: any, index: number) => {
			return {
				...v,
				// key: appOptions?.length + index,
				priceApplicationCode: v.priceCode,
				priceApplicationPriceCode: v.priceCode,
				canOrderNum: v.availableQuantity,
				name: `${dict?.finance_price_application_scene_type[v.sceneType]}申请单(${v.priceCode.slice(0, 6)}...)`,
				allName: `${dict?.finance_price_application_scene_type[v.sceneType]}申请单(${v.priceCode})`,
				price: v.approvedUnitPrice || v.estimatedUnitPrice,
				nature: v.nature,
				type: 2, //只是用来判断是申请价，不能传给后端
				priceApplicationId: v.id,
				specifiedPriceId: null
			}
		})
		if (canGetData) {
			console.log(canGetData, basePriceArr)

			appOptions = appOptions.concat(
				basePriceArr?.map((v, index) => {
					return {
						...v,
						// key: appOptions?.length + index,
						price: v.price,
						commodityPrice: v.price,
						type: 1,
						name: '基准价',
						allName: '基准价',
						priceApplicationId: void 0,
						priceApplicationCode: void 0,
						priceApplicationPriceCode: void 0,
						specifiedPriceId: void 0,
						priceCode: void 0,
						sceneType: void 0,
						nature: void 0
					}
				})
			)
			appOptions = appOptions.concat(
				appointPriceArr?.map((v, index) => {
					return {
						...v,
						// key: appOptions?.length + index,
						price: v.priceCommodityVOList?.find(item =>
							item.productionCodeId
								? item.productionCodeId === productionCodeId && item.commodityId === commodityId
								: item.commodityId === commodityId
						)?.price,
						type: 3,
						specifiedPriceId: v.priceId,
						commodityPriceName: v.name,
						name: `指定价（${v.name.slice(0, 6)}...)`,
						allName: `指定价（${v.name})`,
						priceApplicationId: void 0,
						priceApplicationCode: void 0,
						priceApplicationPriceCode: void 0,
						priceCode: void 0,
						sceneType: void 0,
						nature: void 0
					}
				})
			)
			appOptions = appOptions.concat(
				rebatePriceArr?.map((v, index) => {
					return {
						...v,
						// key: appOptions?.length + index,
						price: v?.price,
						type: 4,
						specifiedPriceId: v.id,
						priceRelationId: v.relationId,
						commodityPriceName: v.name,
						canOrderNum: v.availableRebateNum,
						name: `返利价（${v.name.slice(0, 6)}...)`,
						allName: `返利价（${v.name})`,
						priceApplicationId: void 0,
						priceApplicationCode: void 0,
						priceApplicationPriceCode: void 0,
						priceCode: void 0,
						sceneType: void 0,
						nature: void 0
					}
				})
			)
		}
		setSelectLoading.off()
		console.log('basePriceArr', basePriceArr, appOptions)

		setPriceOptions({
			open: true,
			data: appOptions?.map((v: any, index: number) => ({ ...v, selectPriceTypeKey: index + 1 })) ?? [] //TODO
		})
	}
	const handleSelect = (e: number) => {
		let list: TProduct[] = addons.getValues()?.goodsList
		let selectObj = priceTypeOptions?.find(v => v.selectPriceTypeKey === e)
		console.log('选中了', e, list, priceTypeOptions, selectObj)

		list = list?.map((v, key) => {
			if (key === index) {
				v = {
					...v,
					selectObj,
					selectPriceTypeKey: e,
					actualPaymentPrice: selectObj.price,
					canOrderNum: selectObj.canOrderNum,
					availableQuantity: selectObj.canOrderNum,
					orderQty: selectObj.canOrderNum,
					commodityPrice: selectObj.price,
					commodityPriceName: selectObj?.commodityPriceName,
					commodityPriceType: selectObj.type == 2 ? void 0 : selectObj.type,
					commodityTotalQty:
						selectObj.canOrderNum && v.commodityTotalQty > selectObj.canOrderNum
							? selectObj.canOrderNum
							: v.commodityTotalQty,
					sceneType: selectObj?.sceneType,
					priceApplicationCode: selectObj?.priceApplicationCode,
					priceApplicationPriceCode: selectObj?.priceApplicationPriceCode,
					priceApplicationId: selectObj?.priceApplicationId,
					priceApplicationPriceListId: selectObj?.priceListId || selectObj?.priceApplicationPriceListId,
					priceApplicationNature: selectObj?.nature || selectObj?.priceApplicationNature,
					priceApplicationSceneType: selectObj?.sceneType || selectObj?.priceApplicationSceneType,
					specifiedPriceId: selectObj?.specifiedPriceId || selectObj?.priceId,
					// TODO 返利价的处理
					priceRelationId: selectObj.priceRelationId
				}
			}
			return v
		})
		onChange(list)
		addons.setErrorFields([{ name: `goodsList.${index}.commodityTotalQty`, error: [] }])
	}
	console.log('defalutPriceTypeObj', defalutPriceTypeObj)
	console.log('state', state)

	return (
		<>
			{(!record?.canPay && state?.isEdit && !detail?.contractInfoId && state?.orderType != 4) ||
			(state?.placeOrderType != 2 && !record?.canPay && state?.orderType != 4) ? (
				'暂无'
			) : (state?.isEdit && !Number(detail?.actualPaymentAmount) && record?.canPay && !detail?.contractInfoId) ||
			  (!state?.isEdit && state?.placeOrderType != 2 && record?.canPay) ||
			  (!state?.isEdit && state?.placeOrderType != 2 && state?.orderType == 4) ||
			  (state?.orderType == 4 && state?.isEdit && !detail?.contractInfoId) ? (
				<Form.Item
					name={[index, 'selectPriceTypeKey']}
					rules={[{ required: true, message: '请选择价格类型' }]}
					initialValue={defalutPriceTypeObj?.selectPriceTypeKey ?? null}
				>
					<Select
						placeholder="请选择"
						ref={selectRef}
						open={priceOptions.open}
						placement="bottomRight"
						onSelect={e => {
							handleSelect(e)
							setPriceOptions({ open: false })
						}}
						dropdownStyle={{ width: '330px', minWidth: '330px' }}
						onBlur={e => {
							e.stopPropagation()
							setPriceOptions({ data: priceOptions.data, open: false })
						}}
						loading={selectLoading}
						// getPopupContainer={triggerNode => triggerNode.parentNode}
						onOpenChange={open => {
							if (open) _getPrice()
						}}
						style={{ width: '100%' }}
						// options={[{ value: priceType, label: priceType }]}
					>
						{priceTypeOptions.map((item, index) => {
							return (
								<Select.Option
									key={index}
									value={item.selectPriceTypeKey}
									disabled={item.canOrderNum === 0}
								>
									<div className={style['select-box']}>
										{item.type === 1 ? (
											<span>基准价</span>
										) : (
											<Tooltip
												placement="topLeft"
												title={`${item.allName}`}
												color="#fff"
												styles={{
													body: { color: '#333' }
												}}
											>
												<span className={style['price-type']}>{item.name}</span>
											</Tooltip>
										)}
										{priceOptions.open ? (
											<span className={style['price-available-number']}>
												可用数量：
												{[2, 4].includes(item?.type) &&
												(item.canOrderNum || item.canOrderNum === 0)
													? item.canOrderNum
													: '--'}
											</span>
										) : (
											<></>
										)}
									</div>
								</Select.Option>
							)
						})}
					</Select>
				</Form.Item>
			) : defalutPriceTypeObj?.name && (state?.orderType === 4 || detail?.orderType === 4) ? (
				<Tooltip
					placement="topLeft"
					title={`${defalutPriceTypeObj.allName}`}
					color="#fff"
					styles={{
						body: { color: '#333' }
					}}
				>
					{defalutPriceTypeObj?.name}
				</Tooltip>
			) : defalutPriceTypeObj?.allName && state?.orderType !== 4 ? (
				defalutPriceTypeObj?.allName
			) : (
				'暂无'
			)}
		</>
	)
}
export default memo(Index)
