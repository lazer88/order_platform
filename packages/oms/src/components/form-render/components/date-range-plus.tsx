import React, { useState } from '@shared/deps/react'
import { DatePicker, message, RangePickerProps } from '@shared/deps/antd'
import dayjs, { Dayjs, ManipulateType } from '@shared/deps/dayjs'
import { useDebounceFn } from '@shared/deps/ahooks'
import type { DatePickerProps } from '@shared/deps/antd'
interface FCP extends Omit<RangePickerProps, 'value' | 'onChange'> {
	value?: [number, number]
	cycle: number
	cycleUnit: ManipulateType
	onChange: (value?: [number, number]) => void
}

type RangeValue = [Dayjs | null, Dayjs | null] | null

const units: { units: ManipulateType[]; label: string }[] = [
	{
		units: ['year', 'years', 'y'],
		label: '年'
	},
	{
		units: ['month', 'months', 'M'],
		label: '个月'
	},
	{
		units: ['week', 'weeks', 'w'],
		label: '周'
	},
	{
		units: ['day', 'days', 'd'],
		label: '天'
	},
	{
		units: ['hour', 'hours', 'h'],
		label: '个小时'
	},
	{
		units: ['minute', 'minutes', 'm'],
		label: '分钟'
	},
	{
		units: ['second', 'seconds', 's'],
		label: '秒'
	},
	{
		units: ['millisecond', 'milliseconds', 'ms'],
		label: '毫秒'
	}
]

const Index: React.FC<FCP> = props => {
	const {
		value,
		cycle,
		cycleUnit,
		disabledDate: _disabledDate,
		onCalendarChange: _onCalendarChange,
		onOpenChange: _onOpenChange,
		onChange,
		..._props
	} = props
	const [timeStart, timeEnd] = value ?? []
	const values: [Dayjs, Dayjs] | undefined = value ? [dayjs(timeStart), dayjs(timeEnd)] : void 0
	const [initDates, setInitDates] = useState<[number, number] | undefined>(void 0)
	const [dates, setDates] = useState<RangeValue>(null)
	const [firstOpen, setFirstOpen] = useState<'start' | 'end' | undefined>()
    
	const disabledDate: DatePickerProps['disabledDate'] = (current: Dayjs, { from }) => {
		let d: any = dates ?? []
		if (!dates) {
			return false
		}
		if (from) {
			if (firstOpen === 'start' && !d[0]) {
				d[0] = from
			} else if (firstOpen === 'end' && !d[1]) {
				d[1] = from
			}
		}
		if (!dates || (!dates[0] && !dates[1])) {
			return false
		}
		if (firstOpen === 'start' && current.isBefore(d[0])) {
			return true
		}
		if (firstOpen === 'end' && current.isAfter(d[1])) {
			return true
		}

		const tooLate = d[0] && current.diff(d[0], cycleUnit) >= cycle
		const tooEarly = d[1] && d[1].diff(current, cycleUnit) >= cycle

		return !!tooEarly || !!tooLate
	}

	const onOpenChange = (open: boolean) => {
		if (open) {
			setInitDates(props.value)
			setDates([null, null])
		} else {
			if (props.value) {
				const [start, end] = props.value
				if (dayjs(end).diff(start, cycleUnit) > cycle) {
					const unit = units.find(item => item.units.includes(cycleUnit))?.label ?? ''
					message.error(`时间范围不能超过 ${cycle} ${unit}，请从新选择`)
					props.onChange(initDates)
				}
			}
			setDates(null)
		}
	}

	const onRangeChange = (values: RangeValue) => {
		const [start, end] = values ?? []
		const value: [number, number] = [
			dayjs(start?.format('YYYY-MM-DD')).valueOf(),
			dayjs(end?.format('YYYY-MM-DD 23:59:59')).valueOf()
		]
		onChange(values ? value : void 0)
	}

	const { run: onCalendarChange } = useDebounceFn(
		(dates, _, info) => {
			// 防止二次点击会超出范围的情况
			if (dates) {
				const overRange =
					dates[1] && dates[1].diff(dates[0], 'D') >= 0 ? dates[1].diff(dates[0], cycleUnit) >= cycle : true
				if (dates[1] && overRange) {
					if (info.range === 'end') {
						dates[0] = dates[1]!.clone().subtract(cycle, cycleUnit).add(1, 'day')
					} else {
						dates[1] = dates[0]!.clone().add(cycle, cycleUnit).subtract(1, 'day')
					}
				}
			}
			if (!dates) {
				// allowClear的情况下，置空
				onChange(undefined)
			}
			// 防止刚开始点击只点击一个，另一个没值的情况，
			if (dates && dates[0] && dates[1]) {
				onRangeChange(dates)
			}
			setDates(dates)
		},
		{
			leading: true,
			trailing: false,
			wait: 500
		}
	)

	return (
		<DatePicker.RangePicker
			value={values}
			disabledDate={disabledDate}
			// onCalendarChange={dates => setDates(dates)}
			onCalendarChange={onCalendarChange}
			onOpenChange={onOpenChange}
			onChange={onRangeChange}
			onBlur={(e, info) => {
				// 记录第一次点击的输入框
				if (!dates || !dates[0]) {
					setFirstOpen(info.range)
				}
			}}
			{..._props}
		/>
	)
}

export default Index
