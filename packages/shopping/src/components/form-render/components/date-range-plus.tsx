import React, { useState } from '@shared/deps/react'
import { DatePicker } from '@shared/deps/antd'
import { RangePickerProps } from '@shared/deps/antd'
import dayjs, { Dayjs, ManipulateType } from '@shared/deps/dayjs'
import { useDebounceFn } from '@shared/deps/ahooks'
import type { DatePickerProps } from '@shared/deps/antd'

interface FCP {
	cycle: number // 周期
	cycleUnit: ManipulateType // 周期单位
	onChange: (value?: [number, number]) => void
}

type RangeValue = [Dayjs | null, Dayjs | null] | null

const Index: React.FC<Omit<RangePickerProps, 'onChange'> & FCP> = props => {
	const { value, cycle, cycleUnit, disabled, allowClear, format = 'YYYY-MM-DD', onChange, ..._props } = props
	const [startDate, endDate] = value ?? []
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
			setDates([null, null])
		} else {
			setDates(null)
		}
	}

	const onRangeChange = (values: RangeValue, formatString: [string, string]) => {
		const [start, end] = values ?? []
		const value: [number, number] = [
			dayjs(start?.format('YYYY-MM-DD')).valueOf(),
			dayjs(end?.format('YYYY-MM-DD 23:59:59')).valueOf()
		]
		onChange(values ? value : void 0)
	}

	const { run: onCalendarChange } = useDebounceFn(
		(dates: RangeValue, _, info) => {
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
				onRangeChange(dates, [dates[0]?.format('YYYY-MM-DD'), dates[1]?.format('YYYY-MM-DD')])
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
			value={value ? [dayjs(startDate), dayjs(endDate)] : void 0}
			disabled={disabled}
			allowClear={allowClear}
			format={format}
			disabledDate={disabledDate}
			onCalendarChange={onCalendarChange}
			onOpenChange={onOpenChange}
            onChange={onRangeChange}
			onBlur={(e, info) => {
				// 记录第一次点击的输入框
				if (!dates || !dates[0]) {
					setFirstOpen(info.range)
				}
			}}
			// onChange={onRangeChange}
			style={{ width: '100%' }}
			{..._props}
		/>
	)
}

export default Index
