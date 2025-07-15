import { Input, Select, Space } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'
interface Props {
	addons?: {
		dataPath: string
	} & FormInstance
	options: any[]
	value?: any
	addonBefore?: string
}
const Index = (props: Props) => {
	const onChange = (val: string) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, val)
	}
	return (
		<div style={{ width: '100%', display: 'flex', alignItems: 'center' }}>
			<Space>
				<span>{props?.addonBefore}</span>
				<Space.Compact>
					{props?.value ? (
						<Select
							allowClear
							value={props?.value}
							options={props.options}
							style={{ width: '80px', fontSize: '14px', marginRight: 8 }}
							onChange={onChange}
						></Select>
					) : (
						<Select
							allowClear
							options={props.options}
							style={{ width: '80px', fontSize: '14px', marginRight: 8 }}
							onChange={onChange}
						></Select>
					)}
				</Space.Compact>
			</Space>
		</div>
	)
}
export default Index
