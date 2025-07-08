import { InputNumber, Space } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'
interface Props {
	addons?: {
		dataPath: string
	} & FormInstance
	value: number
	addonBefore?: string
	addonAfter?: string
}
const Index = (props: Props) => {
	const onInputChange = (val: any) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, val)
	}
	return (
		<div style={{ width: '100%', display: 'flex', alignItems: 'center' }}>
			<span style={{ marginRight: 6 }}>{props?.addonBefore}</span>
			<InputNumber
				value={props?.value}
				max={99}
				min={1}
				style={{ fontSize: '14px', flexGrow: 1 }}
				onChange={onInputChange}
				precision={0}
				controls={false}
				placeholder="请输入"
			/>
			<span style={{ marginLeft: 6 }}>{props?.addonAfter}</span>
		</div>
	)
}
export default Index
