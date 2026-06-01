import { Form, Select, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import type { SelectProps } from '@shared/deps/antd'
import { commodityPageForConsultOrderV2 } from '@/api/consult/other-consult'
import { useBoolean } from '@/hooks'

interface Props {
	path?: string | (string | number)[]
	category?: string
	value?: string
	placeholder?: string
	onChange?: (e: any) => void
	disabled?: boolean
}

const ProductType = (props: Props) => {
	const { path, category: categoryId, disabled, placeholder } = props
	const form = Form.useFormInstance()
	let timeout: ReturnType<typeof setTimeout> | null
	let currentValue: string
	const selectRef = useRef<BaseSelectRef>(null)
	const [data, setData] = useState<SelectProps['options']>([])
	const [notFoundContent, setNotFoundContent] = useState<ReactNode | null>(null)
	const [loading, setLoading] = useBoolean(false)
	const textRef = useRef('')

	useEffect(() => {
		// 类目变更时清除选项
		setData([])
	}, [form.getFieldValue(path ?? [])?.category, categoryId])

	const handleSearch = (newValue: string) => {
		textRef.current = newValue
		if (newValue) {
			fetch(newValue, setData)
		} else {
			setData([])
		}
	}
	const fetch = (value: string, callback: Function) => {
		if (timeout) {
			clearTimeout(timeout)
			timeout = null
		}
		currentValue = value
		const fake = () => {
			setLoading.on()
			let category = path ? form.getFieldValue(path).category : categoryId
			const obj = { categoryId: category?.value, modelAllLike: currentValue, page: 1, size: 20 }
			commodityPageForConsultOrderV2(obj).then((res: any) => {
				const { data } = res
				const { records } = data
				setLoading.off()
				if (records.length > 0) {
					const datas = records.map((item: any) => ({
						value: item.commodityId,
						label: item.commodityModel
					}))
					callback(datas)
				} else {
					callback(null)
					setNotFoundContent(
						<>
							未找到该型号的信息，
							<Typography.Link onClick={() => dealText()}>点击这里确认使用该型号</Typography.Link>
						</>
					)
				}
			})
		}
		timeout = setTimeout(fake, 1500)
	}

	const handleChange = (e: string, option: any) => {
		props.onChange && props.onChange(option)
	}
	const dealText = () => {
		const obj = { value: textRef.current }
		props.onChange && props.onChange(obj)
		selectRef.current?.blur()
	}

	return (
		<div style={{ width: '100%' }}>
			<Select
				disabled={disabled}
				showSearch
				ref={selectRef}
				value={props.value}
				placeholder={placeholder || '请选择'}
				loading={loading}
				defaultActiveFirstOption={false}
				suffixIcon={null}
				filterOption={false}
				onSearch={handleSearch}
				onChange={handleChange}
				notFoundContent={notFoundContent}
				options={data || []}
			/>
		</div>
	)
}
export default ProductType
