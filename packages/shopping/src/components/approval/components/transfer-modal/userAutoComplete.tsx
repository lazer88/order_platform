import { BaseSelectRef } from 'rc-select'
import { useBoolean } from '@/hooks'
import { REG_EXP } from '@/const'
import { Form, Select, SelectProps } from 'antd'
import { SetState } from 'ahooks/lib/useSetState'
import { getUsersByNickName } from '@/api/approval'
import { ReactNode, useRef, useState } from 'react'
import { FormInstance } from '@/components/form-render'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import _ from 'lodash'

interface Props {
	addons: {
		dataPath: string
	} & FormInstance
	dataPath: string | (string | number)[]
	value?: string
	id: string
	onChange?: (e: any) => void
	disabled?: boolean
	hidden?: boolean
}

const Index = (props: Props) => {
	const { user } = useSelector((store: StoreState) => store.counter)
	const { disabled, addons } = props
	const { dataPath, setErrorFields, removeErrorField } = addons
	let timeout = useRef<any>(null)
	const [data, setData] = useState<SelectProps['options']>([])
	const [notFoundContent, setnotFoundContent] = useState<ReactNode>(null)

	const handleSearch = (newValue: string) => {
		if (newValue.length > 12) {
			setErrorFields([{ name: dataPath, error: ['最长输入12个字符'] }])
			setnotFoundContent(<span style={{ color: '#ff4d4f' }}>最长输入12个字符</span>)
			return
		}
		if (REG_EXP[6].test(newValue)) {
			setErrorFields([{ name: dataPath, error: ['请输入中英文,数字或标点,不可输入空格'] }])
			setnotFoundContent(<span style={{ color: '#ff4d4f' }}>请输入中英文,数字或标点,不可输入空格</span>)
			return
		}
		setnotFoundContent(null)
		removeErrorField(dataPath)
		if (newValue) {
			fetch(newValue, setData)
		} else {
			setData([])
		}
	}

	const fetch = (value: string, callback: Function) => {
		if (timeout.current) {
			clearTimeout(timeout.current)
			timeout.current = null
		}

		const fake = () => {
			getUsersByNickName(value).then((res: any) => {
				const { data } = res
				if (data.length > 0) {
					callback(
						data
							?.map((v: { nickname: string; orgTreeName: string; id: number }) => ({
								...v,
								label: _.escape(`${v.nickname}(${v.orgTreeName})`),
								value: v.id
							}))
							?.filter((v: { id: number | undefined }) => v?.id !== user?.id)
					)
				} else {
					callback(null)
				}
			})
		}
		timeout.current = setTimeout(fake, 1000)
	}

	const handleChange = (e: string, option: any) => {
		props.onChange && props.onChange(option)
	}

	return (
		// <div style={{ width: '100%' }}>
		<Select
			showSearch
			disabled={disabled}
			value={props.value}
			placeholder={'请输入'}
			defaultActiveFirstOption={false}
			suffixIcon={null}
			filterOption={false}
			onSearch={handleSearch}
			onSelect={handleChange}
			options={data || []}
			notFoundContent={notFoundContent}
		/>

		// </div>
	)
}
export default Index
