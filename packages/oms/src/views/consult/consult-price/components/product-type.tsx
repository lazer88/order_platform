import { Select, Spin, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'

import type { SelectProps } from '@shared/deps/antd'
import { getCommodityListOfPriceConsult } from '@/api/consult/price'
interface Props {
	value?: string
	onChange?: (e: any) => void
	channelId: number
	type?: string
	disabled?: boolean
	showModel?: () => void
	onSetModel?: (e: any) => void
}

const Index = (props: Props) => {
	let timeout: ReturnType<typeof setTimeout> | null
	let currentValue: string
	const [loading, setLoading] = useState<boolean>(false)
	const [listIndex, setListIndex] = useState(2)
	const selectRef = useRef<BaseSelectRef>(null)
	const [options, setOptions] = useState<SelectProps['options']>([])
	const textRef = useRef('')

	const handleSearch = (newValue: string) => {
		textRef.current = newValue
		if (newValue) {
			fetch(newValue, setOptions)
		} else {
			setOptions([])
		}
	}

	const fetch = (value: string, callback: Function) => {
		if (timeout) {
			clearTimeout(timeout)
			timeout = null
		}
		currentValue = value

		const fake = () => {
			setLoading(true)
			const obj = { channelOutletsId: props.channelId, modelAllLike: currentValue, page: 1, size: 10 }
			getCommodityListOfPriceConsult(obj).then((res: any) => {
				const { data } = res
				const { records } = data
				setLoading(false)
				if (records.length > 0) {
					if (records.length == 1) {
						props.onChange && props.onChange(records[0])
                        props.onSetModel?.({
                            type: 3,
                            qty: 1,
							modelOrName: records[0].commodityModel,
							commodityProductionCode: records[0].productionCode,
							commodutyProductionId: records[0].productionCodeId,
							key: records[0].commodityId + records[0].productionCodeId,
							commodityId: records[0].commodityId,
							categoryId: records[0].category,
							categoryPathName: records[0].categoryPathName,
							commodityCode: records[0].commodityCode,
						})
						selectRef.current?.blur()
					} else {
						const datas = records.map((i: any) => ({
							...i,
							model: i.commodityModel,
							label: `商品型号:${i.commodityModel} 商品编码:${i.commodityCode} 生产用编码: ${
								i.productionCode || '--'
							}`,
							key: `${i.commodityId}${i.productionCodeId}`
						}))
						callback(datas)
					}
				} else {
					callback(null)
				}
                setListIndex(2)
			})
		}

		timeout = setTimeout(fake, 1500)
	}
	const sear = (value: string) => {
		setLoading(true)
		const obj = { channelOutletsId: props.channelId, modelAllLike: value, page: listIndex, size: 10 }
		getCommodityListOfPriceConsult(obj).then((res: any) => {
			const { data } = res
			const { records } = data
			setLoading(false)
			if (records.length > 0) {
				const datas = records.map((i: any) => ({
					...i,
					model: i.commodityModel,
					label: `商品型号:${i.commodityModel} 商品编码:${i.commodityCode} 生产用编码: ${
						i.productionCode || '--'
					}`,
					key: `${i.commodityId}${i.productionCodeId}`
				}))
				setOptions(options?.concat(datas))
				if (data?.current == data?.pages) {
					//如果是最后一页
					setListIndex(-1)
				} else {
					setListIndex(listIndex + 1)
				}
			}
		})
	}
	const onPopupScroll = (e: any) => {
		// e.persist();

		const { scrollTop, offsetHeight, scrollHeight } = e.target

		if (scrollTop + offsetHeight === scrollHeight) {
			if (listIndex != -1) {
				sear(textRef.current)
			}
		}
	}

	const handleChange = (newValue: string, option: any) => {
		const { children, ...rest } = option
		console.log(option)
		props.onChange && props.onChange(option.commodityModel)
		props.onSetModel?.({
			modelOrName: rest.model,
			commodityProductionCode: rest.productionCode,
			commodutyProductionId: rest.productionCodeId,
			key: rest.commodityId + rest.productionCodeId,
			commodityId: rest.commodityId,
			commodityCode: rest.commodityCode,
			type: 3,
            qty: 1
		})
	}
	const dealText = () => {
		const obj = { value: textRef.current }
		props.onChange?.(obj)
		props.onSetModel?.({
			model: textRef.current,
			isCustomize: 1,
			sourceType: 2,
			isCustomizable: true
		})
		selectRef.current?.blur()
	}
	const dealClick = () => {
		props.showModel?.()
		selectRef.current?.blur()
	}

	return (
		<Select
			showSearch
			popupMatchSelectWidth={500}
			ref={selectRef}
			value={props.value}
			placeholder={'请选择'}
			defaultActiveFirstOption={false}
			suffixIcon={null}
			filterOption={false}
			optionLabelProp="value"
			disabled={props.disabled}
			onSearch={handleSearch}
			onChange={handleChange}
			fieldNames={{
				value: 'key'
			}}
			onPopupScroll={onPopupScroll}
			options={options || []}
		></Select>
	)
}
export default Index
