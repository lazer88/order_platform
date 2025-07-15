import { InputNumber, Input, Space } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'
interface Props {
	addons?: {
		dataPath: string
	} & FormInstance
	options: any[]
	value?: any
	addonAfter?: string
}
const Index = (props: Props) => {
	const onInputChange = (val: any) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, val)
	}
	return (
		<div style={{ width: '100%', display: 'flex', alignItems: 'center' }}>
			<Space>
				<Space.Compact>
					<InputNumber
						max={100}
						min={0}
						value={props?.value}
						style={{ width: '150px', fontSize: '14px' }}
						onChange={onInputChange}
						precision={0}
						controls={false}
						placeholder="请输入"
						addonAfter="%"
					/>
				</Space.Compact>
				<span>{props?.addonAfter}</span>
			</Space>
		</div>
	)
}
export default Index
