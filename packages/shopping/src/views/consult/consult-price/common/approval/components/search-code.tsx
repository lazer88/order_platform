import { Select, Spin, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'

import type { SelectProps } from '@shared/deps/antd'
import { getBaanCommodity, getBannForUncustomed, getBannForWl } from '@/api/consult/price'
interface Props {
    disabled?: boolean
    value?: string
    consultId?: number
    type?: string
	onChange?: (e: any) => void
	onSetModel?: (e: any) => void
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
                props.onChange && props.onChange(currentValue)
                props.onSetModel?.({
					tipMsg: '请输入英文或数字',
					productionCode: currentValue,
					commodityProductionCode: currentValue
				})
            } else {
            const obj = props.consultId ?{ skuCode: currentValue, page: 1, size: 10,priceItemId: props.consultId } :{ skuCode: currentValue, page: 1, size: 10 }
            const url = props.type == 'coded'? getBannForWl: props.consultId ? getBannForUncustomed : getBaanCommodity
			url(obj).then((res: any) => {
				const { data } = res
				if (data) {
					props.onChange && props.onChange(currentValue)
					props.onSetModel?.({
						...data,
						productionCode: currentValue,
						commodityProductionCode: currentValue
					})
					selectRef.current?.blur()
				} else {
					callback(null)
				}
            })
            }
                
		}

		timeout = setTimeout(fake, 1500)
	}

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
            disabled={props.disabled}
			popupMatchSelectWidth={550}
			ref={selectRef}
			value={props.value}
			placeholder={'请输入生产编码'}
			defaultActiveFirstOption={false}
			suffixIcon={null}
			filterOption={false}
			onSearch={handleSearch}
			onChange={handleChange}
			fieldNames={{
				value: 'key'
            }}
            styles={{
                popup: {
                    root: { display: 'none' }
                }}
            }
			options={options || []}
		></Select>
	)
}
export default Index
