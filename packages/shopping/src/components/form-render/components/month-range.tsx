import { DatePicker } from 'antd'
import type { DatePickerProps } from 'antd'
import dayjs from 'dayjs'

interface Props {
	addons: any
	value: any
}

const Index = (props: Props) => {
	const onChange: DatePickerProps['onChange'] = (date, dateString) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, dateString)
	}

	return (
		<div style={{ width: '100%' }}>
			{props?.value ? (
				<div style={{ width: '100%' }}>
					<DatePicker
						defaultValue={dayjs(props.value, 'YYYY-MM')}
						style={{ width: '100%' }}
						picker="month"
						onChange={onChange}
					/>
				</div>
			) : (
				<DatePicker style={{ width: '100%' }} picker="month" onChange={onChange} />
			)}
		</div>
	)
}

export default Index
