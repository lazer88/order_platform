import { InputNumber, InputNumberProps } from '@shared/deps/antd'
import { FC, useState } from '@shared/deps/react'
import Style from './index.module.scss'
import { cx } from '@shared/deps'
import { useMemoizedFn } from '@shared/deps/ahooks'

interface IProps extends Omit<InputNumberProps, 'value'> {
	addons?: any
	value?: [number | undefined, number | undefined]
}

const NumberRange: FC<IProps> = ({ addons, value, ...props }) => {
	const [isFocus, setIsFocus] = useState(false)

	const handleChange = useMemoizedFn((number, type: 'prev' | 'next') => {
		let newV: any = Array.isArray(value) ? [...value] : []
		const [prevNumber, nextNumber] = newV
		if (type === 'prev') {
			if (nextNumber && number !== null && number > nextNumber) {
				newV = [nextNumber, nextNumber]
			} else {
				newV = [number, nextNumber]
			}
		}
		if (type === 'next') {
			if (prevNumber && number !== null && number < prevNumber) {
				newV = [prevNumber, prevNumber]
			} else {
				newV = [prevNumber, number]
			}
		}
		addons?.setValueByPath?.(addons?.dataPath, newV)
	})

	return (
		<div
			className={cx(Style['number-range'], {
				[Style['number-range-focus']]: isFocus
			})}
		>
			<InputNumber
				{...props}
				onChange={(v: any) => handleChange(v, 'prev')}
				value={value?.[0]}
				onFocus={() => setIsFocus(true)}
				onBlur={() => setIsFocus(false)}
				className={Style['number-range-item']}
				variant={'borderless'}
			/>
			<span>~</span>
			<InputNumber
				{...props}
				onChange={(v: any) => handleChange(v, 'next')}
				value={value?.[1]}
				onFocus={() => setIsFocus(true)}
				onBlur={() => setIsFocus(false)}
				className={Style['number-range-item']}
				variant={'borderless'}
			/>
		</div>
	)
}

export default NumberRange
