import { Select, Spin, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import type { SelectProps } from '@shared/deps/antd'
import { getBaanCommodity, getBannForUncustomed } from '@/api/consult/price'
import { getBannForWl } from '@/api/consult/commercial-tool'
interface Props {
	value?: string
	consultId?: number
	onChange?: (e: any) => void
	onSetModel?: (e: any) => void
	typeee?: string | number
	nowCode?: string
	isImport?: boolean
	index?: number
}

const Index = (props: Props) => {
	let timeout: ReturnType<typeof setTimeout> | null
	let currentValue: string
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
            const reg = /[^a-zA-Z0-9]/g
            if (currentValue && reg.test(currentValue)) {
                props.onSetModel?.({
					tipMsg: '请输入英文或数字',
					productionCode: currentValue,
					commodityProductionCode: currentValue,
					orginIndex: props?.index
				})
                return 
            }
			const oneList = [1, 2]
			const twoList = [4, 5]
			if(value && props?.typeee && oneList.includes(Number(props?.typeee))){
				if(!(/^[\d]/.test(value))){
					props.onSetModel?.({
						tipMsg: '请输入物料',
						productionCode: currentValue,
						commodityProductionCode: currentValue,
						orginIndex: props?.index
					})
					return 
				}
			}
			if(value && props?.typeee && twoList.includes(Number(props?.typeee))){
				if(!(/^[A-Za-z]/.test(value))){
					props.onSetModel?.({
						tipMsg: '请输入设备',
						productionCode: currentValue,
						commodityProductionCode: currentValue,
						orginIndex: props?.index
					})
					return 
				}
			}
			const obj = props.consultId ?{ skuCode: currentValue, page: 1, size: 10,priceItemId: props.consultId } :{ skuCode: currentValue, page: 1, size: 10 }
            const url = props.consultId ? getBannForWl : getBannForWl
			url(obj).then((res: any) => {
				const { data } = res
                if (data) {
						props.onChange && props.onChange(currentValue)
						props.onSetModel?.({
							...data,
							productionCode: currentValue,
							commodityProductionCode: currentValue,
							orginIndex: props?.index
						})
						selectRef.current?.blur()
				} else {
					callback(null)
				}
			})
		}

		timeout = setTimeout(fake, 1500)
	}

	// useEffect(() => {
	// 	if (props?.typeee && props?.nowCode && props?.isImport === true) {
	// 		fetch(props?.nowCode, setOptions)
	// 	} else {
	// 		setOptions([])
	// 	}
	// }, [props?.nowCode])

	useEffect(() => {
		if (props?.typeee && props?.value && props?.isImport === true) {
			fetch(props?.value, setOptions)
		} else {
			setOptions([])
		}
	}, [props?.value])




    const handleChange = (newValue: string, option: any) => {
		const { children, ...rest } = option || {}
		props.onChange && props.onChange(newValue)
        props.onSetModel?.({
			...rest,
			productionCode: newValue,
			commodityProductionCode: newValue,
		})
	}

	return (
		<Select
			showSearch
            allowClear
			popupMatchSelectWidth={550}
			ref={selectRef}
			value={props.value}
			placeholder={'请输入'}
			defaultActiveFirstOption={false}
            suffixIcon={null}
			filterOption={false}
			onSearch={handleSearch}
			onChange={handleChange}
			fieldNames={{
				value: 'key'
			}}
            dropdownStyle={{
                display: 'none'
            }}
			options={options || []}
		></Select>
	)
}
export default Index
