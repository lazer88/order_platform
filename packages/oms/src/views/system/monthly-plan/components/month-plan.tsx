import { Select, Space } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'

interface Props {
	addons?: {
		dataPath: string
	} & FormInstance
	options: any[]
	value?: string
}

const Index = (props: Props) => {
	// console.log(props.addons?.getFieldValue()?.time, 'props1111111')

	const selectChange = (val: string) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, val)
	}
	return (
		<Space style={{ width: '100%' }}>
			<Select
				value={props?.value}
				options={props?.options}
				placeholder="请选择"
				style={{ width: '84px', fontSize: '14px' }}
				onChange={selectChange}
			></Select>
			月计划
		</Space>
	)
}
export default Index
