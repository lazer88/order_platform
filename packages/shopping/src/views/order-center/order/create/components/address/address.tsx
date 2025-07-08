import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { FormInstance, Schema } from '@shared/deps/form-render'
import { Input, Cascader, Space } from '@shared/deps/antd'
import type { CounterState, StoreState } from '@/store'
import { getFourLevelAddress } from '@/api/request'
import { TAppointPriceArr, TBasePriceArr, TOrderState, TProduct } from '../../interface'
import { getInEffectStandardPriceList } from '@/api/send-out-goods/send-order/add'
import { getAppointPriceList } from '@/api/order'
import { deepCopy } from '@/utils/common'

type props = {
	state?: TOrderState
	title?: string
	addons: {
		dataPath: string
	} & FormInstance
	schema: Schema
	value?: {
		code: { label: string; value: number }[]
		// code: any[]
		detail: string
	}
	addressOptions?: OptionType[]
}
type OptionType = {
	label: React.ReactNode
	value: number
	parentCode: number
	isLeaf: boolean
	loading: boolean
	children: Partial<OptionType>[]
}
const myWhole: Record<string, string> = {}

export default (props: props) => {
	console.log('滴滴滴滴滴滴滴滴滴滴多', props);
	const { addressOptions: options, addons, value, schema, state } = props
	const { setValueByPath, getValueByPath, setErrorFields, dataPath, resetFields } = addons
	const { administrativeCode, user } = useSelector((store: StoreState) => store.counter)
	const [addressOptions, setOptions] = useState<Partial<OptionType>[]>()

	const [codeStatus, setCodeStatus] = useBoolean(false)
	const [detailStatus, setDetailStatus] = useBoolean(false)
	const handling = (arr: Partial<OptionType>[] = []) => {
		return arr?.map(e => {
			const obj: Partial<OptionType> = {
				loading: false,
				...e
			}
			if (!obj.children) {
				obj.isLeaf = false
			}
			const children = handling(obj.children)
			children && (obj.children = children)

			return obj
		})
	}
	useEffect(() => {
		if (!administrativeCode?.options?.length && administrativeCode !== undefined) return
		console.log('administrativeCode?.options', administrativeCode, options)
		if (options?.length) {
			setOptions(handling(options))
		} else {
			setOptions(handling(administrativeCode?.options))

		}
	}, [options])
	const codeChange = (e: (number | string)[], selectedOptions: any) => {
		console.log(e, selectedOptions, getValueByPath(dataPath))
		let oldProvinceCode = getValueByPath(dataPath)?.code?.[0]?.value
		setValueByPath(dataPath, {
			...getValueByPath(dataPath),
			code: selectedOptions
		})
		if (schema.required) {
			setCodeStatus.set(e ? false : true)
			setErrorFields([{ name: dataPath, error: [e ? '' : '请选择省市区！'] }])
		}
		// 根据当前选择的地区，判断价格类型中选中的数据是否可用。
		let commodityBasePriceList: TProduct[] = [] // 基准价商品
		let commodityAppointPriceList: TProduct[] = [] // 指定价商品
		getValueByPath('goodsList')?.map((v: TProduct) => {
			if (v?.commodityPriceType == 1) {
				commodityBasePriceList.push(v)
			}
			if (v?.commodityPriceType == 3) {
				commodityAppointPriceList.push(v)
			}
		})
		// 省级变更和存在基准价的商品才去获取对应省级的基准价进行判断
		if (commodityBasePriceList?.length && oldProvinceCode && oldProvinceCode != e?.[0]) {
			getBasePriceData(commodityBasePriceList, e)
		}
		if (commodityAppointPriceList?.length && oldProvinceCode && oldProvinceCode != e?.[0]) {
			// 因为一个商品可能对应多个指定价格表（批量获取就可能找不到指定价格表了），所以要一个一个去获取新地址对应的指定价列表数据，逐个更新商品指定价数据

			let goodsList: TProduct[] = getValueByPath('goodsList')
			let list: TProduct[] = deepCopy(goodsList)
			commodityAppointPriceList?.map(v => {
				getAppointPriceData(v, e, list)
			})
		}
	}
	// 批量获取基准价商品，判断价格是否可用
	const getBasePriceData = useMemoizedFn(async (baseList: TProduct[], code) => {
		console.log(code);

		console.log(baseList);
		let { data: baseArr }: { data: TBasePriceArr[] } = await getInEffectStandardPriceList({
			// directOrder: true,
			orderType: state?.orderType,
			outletsId: state?.supplierOutletsId || 1,
			regionCode: code?.[0],
			commodityKeyList: baseList?.map(v => {
				resetFields([`goodsList.${v.index}.selectPriceTypeKey`])
				return { commodityId: v?.commodityId, productionCodeId: v?.productionCodeId }
			})
		})
		console.log('批量获取基准价商品，判断价格是否可用baseArr', baseArr);
		// baseArr = []
		let goodsList = getValueByPath('goodsList')
		let list: TProduct[] = deepCopy(goodsList)
		list = list.map((item, index) => {
			let key = baseArr.findIndex(v =>
				item.productionCodeId
					? v.commodityId === item.commodityId && v.productionCodeId === item.productionCodeId
					: v.commodityId === item.commodityId
			)
			console.log(key, baseArr, list);

			if (key > -1) {
				item = {
					...item,
					index,
					actualPaymentPrice: baseArr[key]?.price,
					commodityPrice: baseArr[key]?.price,
					commodityPriceType: 1,
					selectPriceTypeKey: 0,
					priceApplicationId: void 0,
					priceApplicationCode: void 0,
					specifiedPriceId: void 0,
					priceCode: void 0,
					sceneType: void 0,
					priceApplicationNature: void 0,
					priceApplicationPriceListId: void 0,
					priceApplicationPriceCode: void 0,
					priceApplicationSceneType: void 0,
					priceListId: void 0,
					approvedUnitPrice: void 0
				}
			}
			return item
		})
		setValueByPath('goodsList', list)
		// 上面代码更新了可用的基准价数据后，再把不可用的价格商品找出来，给对应商品价格类型设置错误信息
		let errList: TProduct[] = []
		baseList?.map(item => {
			let key = baseArr.findIndex(v =>
				item.productionCodeId
					? v.commodityId === item.commodityId && v.productionCodeId === item.productionCodeId
					: v.commodityId === item.commodityId
			)
			if (key == -1 || !baseArr[key]?.price) {
				errList.push(item)
			}
		})
		setErrorFields(errList?.map(v => ({ name: `goodsList.${v.index}.selectPriceTypeKey`, error: ['该设备运达地点价格不可用'] })))


	})
	// 批量获取指定价商品，判断价格是否可用
	const getAppointPriceData = useMemoizedFn(async (appointObj: TProduct, code, list: TProduct[],) => {
		console.log(appointObj);
		let { data: appointArr }: { data: TAppointPriceArr[] } = await getAppointPriceList({
			orderType: state?.orderType,
			channelOutletsId: user?.outletsId,
			parentChannelOutletsId: state?.supplierOutletsId || 1,
			regionCode: code?.[0],
			commodityKeyList: [{ commodityId: appointObj?.commodityId, productionCodeId: appointObj?.productionCodeId }]
		})
		console.log('批量获取指定价商品，判断价格是否可用appointArr', appointArr);
		resetFields([`goodsList.${appointObj.index}.selectPriceTypeKey`])

		// appointArr[0].priceCommodityVOList[0].price = 666.66
		let key = appointArr?.findIndex(v => v.priceId == appointObj?.specifiedPriceId)
		if (key > -1) {
			let price = appointArr[key]?.priceCommodityVOList?.find(item =>
				item.productionCodeId
					? appointObj?.productionCodeId === item.productionCodeId && appointObj?.commodityId === item.commodityId
					: appointObj?.commodityId === item.commodityId
			)?.price
			// console.log('价格多少价格多少价格多少价格多少价格多少价格多少', price);

			if (price) { // 有价格则更新对应价格
				list[appointObj?.index] = {
					...list[appointObj?.index],
					actualPaymentPrice: price,
					commodityPrice: price,
					priceApplicationCode: undefined,
					priceApplicationId: undefined,
					priceApplicationNature: undefined,
					priceApplicationPriceListId: undefined,
					priceApplicationSceneType: undefined,
					selectObj: list[appointObj?.index]?.selectObj ? {
						...list[appointObj?.index]?.selectObj,
						price,
						priceCommodityVOList: appointArr[key]?.priceCommodityVOList
					} : undefined
				}
				setValueByPath('goodsList', list)
			} else {// 没有价格说明该指定价不可用
				// errorKey.push(appointObj.index)
				setErrorFields([{ name: `goodsList.${appointObj.index}.selectPriceTypeKey`, error: ['该设备运达地点价格不可用'] }])
			}
		} else {
			setErrorFields([{ name: `goodsList.${appointObj.index}.selectPriceTypeKey`, error: ['该设备运达地点价格不可用'] }])
		}
	})
	const subInput = ({ target }: ChangeEvent<HTMLInputElement>) => {
		setValueByPath(dataPath, {
			...getValueByPath(dataPath),
			detail: target.value.trim()
		})
		if (schema.required) {
			setDetailStatus.set(target.value ? false : true)
			setErrorFields([
				{ name: dataPath, error: [target.value ? '' : '请输入详细地址！'] }
			])
		}
	}
	const handleFourAddress = (arr: { code: number; name: string; parentCode: number }[]) => {
		const newArr = arr.map(v => {
			myWhole[v.code] = v.name
			return {
				label: v.name,
				value: v.code,
				parentCode: v.parentCode
			}
		})
		return newArr
	}
	const loadData = async (selectedOptions: any) => {
		console.log('selectedOptions', selectedOptions)
		if (selectedOptions.length != 3) return
		setValueByPath('arriveAddress', { code: selectedOptions, detail: props.value?.detail })
		let targetOption = selectedOptions[selectedOptions.length - 1]
		targetOption.loading = true
		console.log('targetOption', targetOption, addressOptions)

		let res: any = await getFourLevelAddress(targetOption.value)
		console.log(res)
		targetOption.loading = false
		targetOption.children = handleFourAddress(res.data)
		console.log(targetOption, addressOptions)
		setOptions([...addressOptions!])
	}

	return (
		<Space.Compact style={{ display: 'flex' }}>
			<Cascader
				value={value?.code?.map(val => val.value)}
				placeholder="请选择省市区"
				status={codeStatus ? 'error' : undefined}
				options={addressOptions}
				onChange={codeChange}
				style={{ flex: '0 0 250px' }}
				loadData={loadData}
			/>
			<Input
				value={value?.detail}
				placeholder="请输入详细地址"
				status={detailStatus ? 'error' : undefined}
				allowClear
				maxLength={255}
				onChange={subInput}
			/>
		</Space.Compact>
	)
}
