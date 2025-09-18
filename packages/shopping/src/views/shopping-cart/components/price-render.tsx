import React, { useState, useRef, useEffect, useMemo } from '@shared/deps/react'
import { Select, Tooltip, FormInstance } from '@shared/deps/antd'
import { isNull } from '@shared/deps/lodash'
import { toPrice } from '@/utils/common'
import { useBoolean } from '@/hooks'
import {
	getRebatePrice,
	getSpecifiedPrice,
	getSpecifiedPriceV2,
	getStandardPrice,
	getStandardPriceV2,
	updatePrice
} from '@/api/shopping-cart'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import modules from '@/views/shopping-cart/components/price-render.module.scss'
import type { DataType } from '@/views/shopping-cart/components/list-table'
import { updatePurchaseGoodsPrice } from '@/api/purchase-list'
import { COMMODITY_SPEC_DISPLAY_TYPE } from '@/views/purchase-list/config'

function to<T, U = Error>(promise: Promise<T>, errorExt?: object): Promise<[U, undefined] | [null, T]> {
	return promise
		.then<[null, T]>((data: T) => [null, data])
		.catch<[U, undefined]>((err: U) => {
			if (errorExt) {
				const parsedError = Object.assign({}, err, errorExt)
				return [parsedError, undefined]
			}
			return [err, undefined]
		})
}

interface Props {
	record: DataType
	form: FormInstance
	dict: { [key: string]: string }
	specifiedPricesList: { commodityId: number; productionCodeId?: number }[]
	changeFlag: () => void
	groupId?: string // 常购清单使用
	saleType?: string // 常购清单使用
}

export default (props: Props) => {
	const { record, form, dict, specifiedPricesList, changeFlag, groupId, saleType } = props
	const {
		price,
		priceType,
		priceName,
		commodityId,
		commodityKey,
		priceId,
		onSale,
		isPriceVisible,
		commodityCustomType,
		hasStandardPrice,
		hasSpecifiedPrice,
		hasRebatePrice,
		productionCodeId,
		commoditySpecificationDisplayType
	} = record
	const selectRef = useRef(null)
	// 展示商品价格
	const [goodsPrice, setGoodsPrice] = useState<{
		price: string
		id: number
		priceType: number
		priceName: string
	}>({
		price,
		id: priceId,
		priceType,
		priceName
	})

	// 已下架或者没有选
	const warningSpec = useMemo(() => {
		return (
			commoditySpecificationDisplayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_EXIST ||
			commoditySpecificationDisplayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_SELECTED
		)
	}, [commoditySpecificationDisplayType])

	useEffect(() => {
		setGoodsPrice({
			price,
			id: priceId,
			priceType,
			priceName
		})
	}, [props.record])

	// 是否有多个价格
	const isMultiplePrice: boolean =
		specifiedPricesList.filter(i => i.commodityId === commodityId && i.productionCodeId == productionCodeId)
			.length >= 1

	// 商品价格下拉框
	// 下拉框loading
	const [selectLoading, setSelect] = useBoolean()
	// 价格下拉框数据
	const [priceOptions, setPriceOptions] = useState<{
		data: {
			commodityId: number
			name: string
			type: number
			price: string
			id: number
		}[]
		open: boolean
	}>({ data: [], open: false })
	// 获取商品生效中价格
	const _getPrice = async () => {
		setSelect.on()
		setPriceOptions({ data: [], open: false })
		const [specifiedPriceErr, specifiedPriceRes] = await to<{
			data: { commodityId: number; id: number; name: string; price: string; type: number }
		}>(getStandardPriceV2({ commodityId: commodityId, productionCodeId }))
		const [standardPriceErr, standardPriceRes] = await to<{
			data: { commodityId: number; id: number; name: string; price: string; type: number }[]
		}>(getSpecifiedPriceV2({ commodityId: commodityId, productionCodeId }))
		const [rebatePriceErr, rebatePriceRes] = await to<{
			data: {
				commodityId: number
				id: number
				name: string
				price: string
				type: number
				priceRelationId?: number
			}[]
		}>(getRebatePrice({ commodityId: commodityId, productionCodeId }))
		setSelect.off()
		if (specifiedPriceErr && standardPriceErr && rebatePriceErr) return
		if (specifiedPriceRes && standardPriceRes && rebatePriceRes) {
			const specifiedPriceList = specifiedPriceRes.data?.id
				? [
						{
							commodityId: specifiedPriceRes.data.commodityId,
							name: specifiedPriceRes.data.name,
							type: specifiedPriceRes.data.type,
							price: specifiedPriceRes.data.price,
							id: specifiedPriceRes.data.id
						}
				  ]
				: []
			const standardPriceList = standardPriceRes.data.map(item => {
				return {
					commodityId: item.commodityId,
					name: item.name,
					type: item.type,
					price: item.price,
					id: item.id
				}
			})
			const rebatePriceList = rebatePriceRes.data.map(item => {
				return {
					commodityId: item.commodityId,
					name: item.name,
					type: item.type,
					price: item.price,
					priceRelationId: item.priceRelationId,
					id: item.id
				}
			})
			setPriceOptions({ data: specifiedPriceList.concat(standardPriceList, rebatePriceList), open: true })
			// @ts-ignore
			selectRef.current?.focus()
		}
	}
	// 更新商品价格
	const _updatePrice = async (params: { commodityPriceId: number; commodityPriceType: number }) => {
		if (groupId && saleType) {
			// 常购清单更新价格
			const obj = {
				groupId,
				commodityKey,
				priceType: params.commodityPriceType,
				priceId: params.commodityPriceType === 1 ? undefined : params.commodityPriceId,
				saleType,
				productionCodeId
			}
			const [err, res] = await to(updatePurchaseGoodsPrice(obj))
			if (err) return
		} else {
			const obj = {
				commodityId,
				commodityKey,
				commodityPriceId: params.commodityPriceType === 1 ? undefined : params.commodityPriceId,
				commodityPriceType: params.commodityPriceType
			}
			const [err, res] = await to(updatePrice(obj))
			if (err) return
		}
	}
	const handleSelect = (item: {
		commodityId: number
		name: string
		type: number
		price: string
		id: number
		priceRelationId?: number
	}) => {
		const { name, type, price, id, priceRelationId } = item
		_updatePrice({ commodityPriceId: id, commodityPriceType: type })
		setGoodsPrice({
			price,
			id,
			priceType: type,
			priceName: name
		})
		setPriceOptions({
			data: priceOptions.data,
			open: false
		})
		let path = [commodityKey]
		if (groupId) {
			// 常购清单使用
			path = [groupId, commodityKey]
		}

		form.setFieldValue([...path, 'price'], price)
		form.setFieldValue([...path, 'total'], Number(price) * Number(form.getFieldValue([...path, 'num'])))
		form.setFieldValue([...path, 'specifiedPriceId'], id)
		form.setFieldValue([...path, 'priceType'], type)
		form.setFieldValue([...path, 'priceName'], name)
		form.setFieldValue([...path, 'priceRelationId'], priceRelationId)
		changeFlag()
	}
	// 选择价格
	const SelectRender = () => {
		return (
			<div>
				<Select
					ref={selectRef}
					popupMatchSelectWidth={false}
					placement="bottomRight"
					onDropdownVisibleChange={open => {
						if (open) _getPrice()
					}}
					loading={selectLoading}
					open={priceOptions.open}
					size="small"
					placeholder="请选择"
					getPopupContainer={triggerNode => triggerNode.parentNode}
					onBlur={e => {
						e.stopPropagation()
						setPriceOptions({ data: priceOptions.data, open: false })
					}}
					status={goodsPrice.priceType ? '' : 'error'}
					defaultValue={
						goodsPrice.priceType
							? {
									value: goodsPrice.id,
									label:
										goodsPrice.priceType === 1 ? (
											<>基准价</>
										) : (
											<Tooltip
												placement="topLeft"
												title={`${dict.commodity_price_type?.[goodsPrice.priceType]}(${
													goodsPrice.priceName
												})`}
												color="#fff"
												styles={{
													body: { color: '#333' }
												}}
											>
												{`${
													dict.commodity_price_type?.[goodsPrice.priceType]
												}(${goodsPrice.priceName?.slice(0, 3)}...)`}
											</Tooltip>
										)
							  }
							: {
									value: undefined,
									label: <div style={{ color: '#9D9D9D' }}>请选择</div>
							  }
					}
				>
					{priceOptions.data
						.filter(i => {
							if (!hasStandardPrice) {
								return i.type !== 1
							}
							return true
						})
						.map(item => {
							return (
								<Select.Option key={item.id} value={item.id}>
									<div style={{ textAlign: 'left' }} onClick={() => handleSelect(item)}>
										{item.type === 1 ? (
											<>基准价</>
										) : (
											<Tooltip
												placement="topLeft"
												title={`${dict.commodity_price_type?.[item.type]}(${item.name})`}
												color="#fff"
												styles={{
													body: { color: '#333' }
												}}
											>
												{`${dict.commodity_price_type?.[item.type]}(${
													item.name
														? item.name.length > 6
															? item.name.slice(0, 6)
															: item.name
														: ''
												}...)`}
											</Tooltip>
										)}
									</div>
								</Select.Option>
							)
						})}
				</Select>
				{goodsPrice.priceType ? (
					<></>
				) : (
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'flex-start',
							color: '#FF0000',
							fontSize: '12px',
							whiteSpace: 'nowrap'
						}}
					>
						<ExclamationCircleTwoTone twoToneColor="#FF0000" />
						<div>请选择价格</div>
					</div>
				)}
			</div>
		)
	}

	const renderPrice = useMemo(() => {
		// 价格不可用情况
		if (!hasSpecifiedPrice && !hasStandardPrice && !hasRebatePrice) {
			return '--'
		}
		if (
			onSale &&
			(hasStandardPrice || hasSpecifiedPrice || hasRebatePrice) &&
			(isMultiplePrice || isNull(goodsPrice.priceType)) &&
			isNull(goodsPrice.priceType)
		) {
			return '--'
		}
		if (warningSpec) {
			return '--'
		}
		return onSale &&
			goodsPrice.price !== '暂无价格' &&
			!isNull(goodsPrice.price) &&
			(hasStandardPrice || hasSpecifiedPrice || hasRebatePrice) &&
			commodityCustomType !== 2 // 定制商品为'--'
			? isPriceVisible
				? '￥' + toPrice(Number(goodsPrice.price))
				: '￥--.--'
			: '--'
	}, [
		onSale,
		goodsPrice,
		hasStandardPrice,
		hasSpecifiedPrice,
		hasRebatePrice,
		commodityCustomType,
		isMultiplePrice,
		isPriceVisible,
		warningSpec
	])

	return record.cartCommodityInfoVO ? (
		<div className={modules['price-render-wrapper']}>
			<div className={`${!onSale || isNull(goodsPrice.priceType) ? modules['off-sailed'] : modules['price']}`}>
				{renderPrice}
			</div>
			{commodityCustomType !== 2 && onSale && !isMultiplePrice && !isNull(goodsPrice.priceType) && (
				<div
					style={{
						position: 'absolute',
						width: 46,
						fontSize: 12,
						height: 20,
						background: '#ffffff',
						border: '1px solid #d9d7e4',
						borderRadius: 3,
						paddingLeft: 4,
						right: '16px',
						textAlign: 'center'
					}}
				>
					{dict.commodity_price_type?.[goodsPrice.priceType]}
				</div>
			)}
			<div>
				{commodityCustomType !== 2 &&
					onSale &&
					(isMultiplePrice || isNull(goodsPrice.priceType)) &&
					(hasStandardPrice || hasSpecifiedPrice || hasRebatePrice) &&
					!warningSpec && <SelectRender />}
			</div>
			{(warningSpec ||
				!onSale ||
				goodsPrice.price === '暂无价格' ||
				isNull(goodsPrice.price) ||
				(!hasStandardPrice && !hasSpecifiedPrice && !hasRebatePrice) ||
				commodityCustomType === 2) && (
				<div
					className="flex-center flex-v-center"
					style={{
						position: 'absolute',
						width: 60,
						height: 20,
						background: '#ebebed',
						fontSize: 12,
						color: 'rgba(0,0,0,0.25)',
						borderRadius: 2,
						fontWeight: 400,
						right: '16px',
						textAlign: 'center'
					}}
				>
					暂无价格
				</div>
			)}
		</div>
	) : (
		<></>
	)
}
