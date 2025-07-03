import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { useBoolean } from '@shared/deps/ahooks'
import { FormInstance, Schema } from '@shared/deps/form-render'
import { Input, Cascader, Space } from '@shared/deps/antd'
import { getFourLevelAddress } from '@/api/request'
import { OptionType } from '@/store/features/counter'
import { getMessage } from './config'

type props = {
	title?: string
	addons: {
		dataPath: string
	} & FormInstance
	schema: Schema
	myOptions: any
	value?: {
		code: number[]
		detail: string
		selectOptions: string[]
	}
}
const myWhole: Record<string, string> = {}

export default (props: props) => {
	let { myOptions, addons } = props
	const [addressOptions, setOptions] = useState<OptionType[]>()

	const [codeStatus, setCodeStatus] = useBoolean(false)
	const [detailStatus, setDetailStatus] = useBoolean(false)
	const handling = (arr: OptionType[] | null | undefined) => {
		return arr?.map(e => {
			const obj: {
				label: string
				value: number
				isLeaf?: boolean
				children: OptionType[] | undefined
				parentCode: number
			} = {
				...e
			}
			if (!obj.children) {
				obj.isLeaf = false
			}
			const children = handling(e.children)
			children && (obj.children = children)

			return obj
		})
	}
	const codeChange = (e: (number | string | null)[], selectedOptions: any) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.addons.getValueByPath(props.addons.dataPath),
			code: e,
			selectOptions: selectedOptions?.map((v: { label: string; value: number }) => v?.label)
		})
		if (props.schema.required) {
			setCodeStatus.set(e ? false : true)
			if (e && e.length === 4) {
				props.addons.removeErrorField(props.addons.dataPath)
			}
			if (!e || e.length === 0) {
				props.addons.setErrorFields([{ name: props.addons.dataPath, error: [getMessage('请选择省市区街道！')] }])
			}
		}
	}
	const subInput = ({ target }: ChangeEvent<HTMLInputElement>) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.addons.getValueByPath(props.addons.dataPath),
			detail: target.value
		})
		if (props.schema.required) {
			setDetailStatus.set(target.value ? false : true)
			if (target.value) {
				props.addons.removeErrorField(props.addons.dataPath)
			} else {
				props.addons.setErrorFields([{ name: props.addons.dataPath, error: [getMessage('请将地址填写完整！')] }])
			}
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
		if (selectedOptions.length != 3) return
		const targetOption = selectedOptions[selectedOptions.length - 1]
		targetOption.loading = true
		let res: any = await getFourLevelAddress(targetOption.value)
		targetOption.loading = false
		targetOption.children = handleFourAddress(res.data)
		setOptions([...addressOptions!])
	}
	useEffect(() => {
		if ((!addressOptions?.length && addressOptions !== undefined) || !myOptions.length) return
		setOptions(handling(myOptions))
	}, [myOptions])
	useEffect(() => {

	}, [props])
	return (
		<Space.Compact>
			<Cascader
				value={props.value?.code}
				placeholder="请选择省市区"
				status={codeStatus ? 'error' : undefined}
				options={addressOptions}
				loadData={loadData}
				onChange={codeChange}
				changeOnSelect
				style={{ width: 'calc(50% - 2px)' }}
			/>
			<Input
				value={props.value?.detail}
				placeholder="请输入详细地址"
				status={detailStatus ? 'error' : undefined}
				allowClear
				onChange={subInput}
				style={{ width: 'calc(50% - 2px)', marginLeft: '4px' }}
				maxLength={128}
			/>
		</Space.Compact>
	)
}
