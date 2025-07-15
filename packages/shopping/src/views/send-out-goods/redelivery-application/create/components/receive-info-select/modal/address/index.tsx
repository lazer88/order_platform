import React, { useEffect } from '@shared/deps/react'
import { CN_DEFAULT } from '@/const'
import { Cascader, Form, Input, Space } from '@shared/deps/antd'
import { FCP, OptionType, State } from './interface'
import { getOptionsHandler, getStreet } from './utils'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { useSetState } from '@shared/deps/ahooks'

const Index: React.FC<Partial<FCP>> = props => {
	const { codes } = props.value ?? {}
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const [state, setState] = useSetState<Partial<State>>({ options: administrativeCode?.options })

	const loadData = (selectedOptions: Partial<OptionType>[]) => {
		const [, , streetOptions] = selectedOptions
		if (streetOptions) {
			const key = streetOptions.value as number
			getStreet(key).then(list => {
				streetOptions.loading = false
				streetOptions.children = list
				setState({ options: [...(state.options ?? [])] })
			})
		}
	}

	const init = () => {
		const [, , cityCode] = codes ?? []
		const { options: _options } = administrativeCode ?? {}
		if (cityCode) {
			getStreet(cityCode).then(list => {
				const options = getOptionsHandler(_options, cityCode, list)
				setState({ options })
			})
		} else {
			const options = getOptionsHandler(_options)
			setState({ options })
		}
	}

	useEffect(init, [codes])

	return (
		<Space.Compact>
			<Form.Item
				name={[props.id ?? '', 'codes']}
				rules={[
					{
						validator: async (rule, value) => {
							if (props.value && value?.length !== 4) throw new Error('请选择省市区街道')
						}
					}
				]}
				style={{ width: 150 }}
			>
				<Cascader
					loading={state.loading}
					options={state.options}
					placeholder="请选择省市区"
					loadData={loadData}
				/>
			</Form.Item>
			<Form.Item
				name={[props.id ?? '', 'detailed']}
				rules={[
					{
						validator: async (rule, value) => {
							if (props.value && !value) throw new Error('请输入详细地址')
						}
					},
					...CN_DEFAULT
				]}
				style={{ width: 'calc(100% - 150px)' }}
			>
				<Input placeholder="请输入详细地址" maxLength={255} />
			</Form.Item>
		</Space.Compact>
	)
}

export { getStreet }

export default Index
