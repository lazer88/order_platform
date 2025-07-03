import { Select, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'

import { pageByCondition } from '@/api/monthly'
import { BaseSelectRef } from 'rc-select'

import qs from 'qs';
import type { SelectProps } from '@shared/deps/antd';
import { commodityPageForConsult } from '@/api/consult/technical';

interface Props {
	value?: string
	onChange?: (e: any) => void
}


const Index = (props: Props) => {
	let timeout: ReturnType<typeof setTimeout> | null;
	let currentValue: string;
	const selectRef = useRef<BaseSelectRef>(null)
	const [data, setData] = useState<SelectProps['options']>([])
	const [notFoundContent, setNotFoundContent] = useState<ReactNode | null>(null)
	const textRef = useRef('')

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
			clearTimeout(timeout);
			timeout = null;
		}
		currentValue = value;

		const fake = () => {
			const obj = { channelOutletsId: 1, modelAllLike: currentValue, page: 1, size: 20 }
			commodityPageForConsult(obj).then((res: any) => {
				const { data } = res
				const { records } = data
				if (records.length > 0) {
					const datas = records.map((item: any) => ({
						value: item.commodityId,
						label: `${item.series ? item.series + '/' : item.series}${item.commodityModel} `,
					}));
					console.log(datas, 211111111111)

					callback(datas);
				} else {
					callback(null)
					setNotFoundContent(<>未找到该型号的信息，<Typography.Link onClick={() => dealText()}>点击这里确认使用该型号</Typography.Link></>)
				}

			})
			let arr = [
				{ value: 1, label: '1111' },
				{ value: 2, label: '2222' },
				{ value: 3, label: '3333' },
				{ value: 4, label: '4444' },
			]

			// callback(arr)



		}

		timeout = setTimeout(fake, 1500)
	}

	const handleChange = (newValue: string) => {
		const obj = { value: newValue }
		props.onChange && props.onChange(obj)
	}
	const dealText = () => {
		const obj = { value: textRef.current }
		props.onChange && props.onChange(obj)
		selectRef.current?.blur()
	}


	return (
		<div style={{ width: '100%' }}>
			<Select
				showSearch
				ref={selectRef}
				value={props.value}
				placeholder={'请选择'}
				defaultActiveFirstOption={false}
				suffixIcon={null}
				filterOption={false}
				onSearch={handleSearch}
				onChange={handleChange}
				notFoundContent={notFoundContent}
				options={(data || [])}
			/>
		</div>
	)
}
export default Index

