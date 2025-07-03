import { DatePicker } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { RangePickerProps } from 'antd/lib/date-picker'

interface Props {
	addons: any
	tip: string
	value: any
	disabled: boolean
}
const Index = (props: Props) => {
	const { RangePicker } = DatePicker
	const dateFormat = 'YYYY-MM-DD'
	const endTime = props.addons.dependValues[0] && props.addons.dependValues[0][1] ? true : false
	const disabledTime = !endTime || props.disabled
	const disabledDate: RangePickerProps['disabledDate'] = current => {
		if (endTime) {
			const startDate = dayjs(props.addons.dependValues[0][1]).add(1, 'day')
			return current && props.addons.dependValues[0] && current < startDate
		} else {
			return false
		}
	}

	const onChange: RangePickerProps['onChange'] = (dates, dateStrings) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, dateStrings)
	}
	return (
		<div style={{ width: '100%' }}>
			{props.value && props.value[0] ? (
				<RangePicker
					disabled={disabledTime}
					defaultValue={[dayjs(props.value[0], dateFormat), dayjs(props.value[1], dateFormat)]}
					style={{ width: '95%' }}
					disabledDate={disabledDate}
					onChange={onChange}
				/>
			) : (
				<RangePicker
					disabled={disabledTime}
					format={dateFormat}
					style={{ width: '95%' }}
					disabledDate={disabledDate}
					onChange={onChange}
				/>
			)}
		</div>
	)
}
export default Index
