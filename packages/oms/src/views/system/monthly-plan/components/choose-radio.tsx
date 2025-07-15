import { Space, Radio, RadioChangeEvent, Tooltip } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'
import { QuestionCircleOutlined } from '@ant-design/icons'

interface Props {
	addons?: {
		dataPath: string
	} & FormInstance
	tip: string
	option?: any[]
	value?: number
}
const Index = (props: Props) => {
	const radioOptions = props.option
		? props.option
		: [
				{ label: '是', value: 1 },
				{ label: '否', value: 0 }
		  ]
	const onChange = (e: RadioChangeEvent) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, e.target.value)
	}
	return (
		<Space>
			<Tooltip placement="top" title={props?.tip} arrow={{ pointAtCenter: true }}>
				<QuestionCircleOutlined />
			</Tooltip>
			<Radio.Group value={props?.value} options={radioOptions} onChange={onChange}></Radio.Group>
		</Space>
	)
}
export default Index
