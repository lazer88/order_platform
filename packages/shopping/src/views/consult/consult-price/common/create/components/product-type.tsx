import { Select, Spin, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'

import type { SelectProps } from '@shared/deps/antd';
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
	let timeout: ReturnType<typeof setTimeout> | null;
    let currentValue: string;
    const [loading, setLoading] = useState<boolean>(false)
    const [listIndex, setListIndex] = useState(2);
	const selectRef = useRef<BaseSelectRef>(null)
	const [options, setOptions] = useState<SelectProps['options']>([])
	const [notFoundContent, setNotFoundContent] = useState<ReactNode | null>(null)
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
			clearTimeout(timeout);
			timeout = null;
		}
		currentValue = value;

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
							model: records[0].commodityModel,
							sourceType: 1,
							commodityProductionCode: records[0].productionCode,
							commodutyProductionId: records[0].productionCodeId,
							key: records[0].commodityId + records[0].productionCodeId,
							commodityId: records[0].commodityId,
							categoryId: records[0].category,
							categoryPathName: records[0].categoryPathName,
							commodityCode: records[0].commodityCode,
							isCustomizable: records[0].isCustomizable,
                            unit: records[0].unit,
                            qty: 1,
							isCustomize: records[0].isCustomizable ? undefined : 0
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
					props.type !== 'select' &&
						setNotFoundContent(
							<>
								无匹配商品，需对商品型号进行确认：
								<ul>
									<li>
										已在系统做过技术咨询/货期咨询
										<Typography.Link onClick={() => dealClick()}>
											点这里引用技术咨询单/货期咨询单
										</Typography.Link>
                                    </li>
                                    {/* <li>
										已通过线下咨询获取
										<Typography.Link onClick={() => dealText()}>确认输入</Typography.Link>
									</li> */}

								</ul>
							</>
						)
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
    const onPopupScroll = (e:any) => {
        // e.persist();
        
        const { scrollTop, offsetHeight, scrollHeight } = e.target;
        
        if(scrollTop + offsetHeight === scrollHeight) {
            if(listIndex != -1) {
                sear(textRef.current)
            }
        }
    }

	const handleChange = (newValue: string, option: any) => {
        const { children, ...rest } = option
        console.log(option)
        props.onChange && props.onChange(option.commodityModel)
        props.onSetModel?.({
			model: rest.model,
			commodityProductionCode: rest.productionCode,
			commodityProductionId: rest.productionCodeId,
            key: rest.commodityId + rest.productionCodeId,
            commodityId: rest.commodityId,
			categoryId: rest.category,
            categoryPathName: rest.categoryPathName,
            unit: rest.unit,
			commodityCode: rest.commodityCode,
			isCustomizable: rest.isCustomizable,
            sourceType: 1,
            qty: 1,
			isCustomize: rest.isCustomizable ? undefined : 0
		})
	}
	const dealText = () => {
		const obj = { value: textRef.current }
        props.onChange?.(obj)
        props.onSetModel?.({
			model: textRef.current,
			isCustomize: 1,
            sourceType: 2,
            qty: 1,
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
			popupMatchSelectWidth={550}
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
			notFoundContent={loading ? <Spin size="small" /> : notFoundContent}
			fieldNames={{
				value: 'key'
			}}
			onPopupScroll={onPopupScroll}
			options={options || []}
		></Select>
	)
}
export default Index
