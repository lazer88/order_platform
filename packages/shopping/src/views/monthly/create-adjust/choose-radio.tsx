import { Space, Radio, RadioChangeEvent } from '@shared/deps/antd'
import { useMemo } from '@shared/deps/react'

interface Props {
	addons: any
	value: string | number
	options: any
}
const Index = (props: Props) => {
	const dependValues = props?.addons?.dependValues && props?.addons?.dependValues[0]
	const radioOptions = useMemo(() => {
		if (props.options) {
			return props.options?.map((i: { value: string }) => ({
				...i,
				disabled: i.value == '1' ? dependValues == 2: false
			}))
		}
	}, [dependValues, props.options])

	const onChange = (e: RadioChangeEvent) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, e.target.value)
	}
	return (
		<Space>
			{props?.value ? (
				<Radio.Group value={props.value} options={radioOptions} onChange={onChange}></Radio.Group>
			) : (
				<Radio.Group options={radioOptions} onChange={onChange}></Radio.Group>
			)}
		</Space>
	)
}
export default Index
