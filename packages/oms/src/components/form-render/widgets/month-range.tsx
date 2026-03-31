import { DatePicker } from '@shared/deps/antd'
import type { DatePickerProps } from '@shared/deps/antd'
interface Props {
	addons: any
}

const Index = (props: Props) => {
	const onChange: DatePickerProps['onChange'] = (date, dateString) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, dateString)
	}
	return <DatePicker style={{ width: '100%' }} picker="month" onChange={onChange} />
}

export default Index
