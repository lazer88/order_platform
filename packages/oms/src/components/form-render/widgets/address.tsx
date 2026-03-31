import { ChangeEvent, useEffect } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { useBoolean } from '@shared/deps/ahooks'
import { FormInstance, Schema } from '@shared/deps/form-render'
import { Input, Cascader, Space } from '@shared/deps/antd'
import type { StoreState } from '@/store'

type props = {
	title?: string
	addons: {
		dataPath: string
	} & FormInstance
	schema: Schema
	value?: {
		code: number[]
		detail: string
	}
}

export default (props: props) => {
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const [codeStatus, setCodeStatus] = useBoolean(false)
	const [detailStatus, setDetailStatus] = useBoolean(false)

	const codeChange = (e: (number | string | null)[]) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.addons.getValueByPath(props.addons.dataPath),
			code: e
		})
		if (props.schema.required) {
			setCodeStatus.set(e ? false : true)
			props.addons.setErrorFields([{ name: props.addons.dataPath, error: [e ? '' : '请选择省市区！'] }])
		}
	}
	const subInput = ({ target }: ChangeEvent<HTMLInputElement>) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.addons.getValueByPath(props.addons.dataPath),
			detail: target.value.trim()
		})
		if (props.schema.required) {
			setDetailStatus.set(target.value ? false : true)
			props.addons.setErrorFields([
				{ name: props.addons.dataPath, error: [target.value ? '' : '请输入详细地址！'] }
			])
		}
	}

	useEffect(() => {
		if (!props.schema.rules && props.schema.required) {
			props.addons.setSchemaByPath(props.addons.dataPath, {
				...props.schema,
				rules: [
					{
						validator: (_: object, value: props['value']) => !!(value?.code && value.detail),
						message: '请将地址填写完整！'
					}
				]
			})
		}
	}, [props.value])

	return (
		<Space.Compact>
			<Cascader
				value={props.value?.code}
				placeholder="请选择省市区"
				status={codeStatus ? 'error' : undefined}
				options={administrativeCode?.options}
				onChange={codeChange}
				style={{ flex: '0 0 180px' }}
			/>
			<Input
				value={props.value?.detail}
				placeholder="请输入详细地址"
				status={detailStatus ? 'error' : undefined}
				allowClear
				onChange={subInput}
			/>
		</Space.Compact>
	)
}
