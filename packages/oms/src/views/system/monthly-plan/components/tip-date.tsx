import { DatePicker, Space, DatePickerProps, Tooltip } from '@shared/deps/antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import dayjs from '@shared/deps/dayjs'
import { RangePickerProps } from 'antd/lib/date-picker'

interface Props {
	addons: any
	tip: string
	value: any
	disabled: boolean
}
const Index = (props: Props) => {
	const dateFormat = 'YYYY-MM-DD'
	const disabledTime =
		props.addons.dependValues[0] && props.addons.dependValues[0][1] && !props.disabled ? true : false
	let obj: any = {}
	obj = props.addons?.getFieldValue()
	let entTime = ''
	if (Object.keys(obj).length > 0) {
		let middleTime = ''
		if (obj?.adjustTime && obj?.adjustTime[1] && obj?.timeoutSubmitTime && obj?.timeoutSubmitTime[1]) {
			middleTime =
				+new Date(obj?.adjustTime[1]) > +new Date(obj?.timeoutSubmitTime[1])
					? obj?.adjustTime[1]
					: obj?.timeoutSubmitTime[1]
		}
		entTime =
			middleTime ||
			(obj?.adjustTime && obj?.adjustTime[1]) ||
			(obj?.timeoutSubmitTime && obj?.timeoutSubmitTime[1]) ||
			(obj?.time && obj?.time[1])
	}
	const disabledDate: RangePickerProps['disabledDate'] = current => {
		if (entTime && entTime.length > 0) {
			const startDate = dayjs(entTime).add(1, 'day')
			return current && current < startDate
		} else {
			return false
		}
	}
	const onChange: DatePickerProps['onChange'] = (date, dateString) => {
		props.addons?.setValueByPath?.(props.addons?.dataPath, dateString)
	}
	return (
		<div style={{ width: '100%' }}>
			<Tooltip placement="top" title={props?.tip} arrow={{ pointAtCenter: true }}>
				<QuestionCircleOutlined />
			</Tooltip>
			{props.value ? (
				<DatePicker
					disabled={!disabledTime}
					value={dayjs(props.value, dateFormat)}
					style={{ width: '95%', marginLeft: 6 }}
					disabledDate={disabledDate}
					onChange={onChange}
				/>
			) : (
				<DatePicker
					disabled={!disabledTime}
					style={{ width: '95%', marginLeft: 6 }}
					disabledDate={disabledDate}
					onChange={onChange}
				/>
			)}
		</div>
	)
}
export default Index
