import { Input, InputNumber } from '@shared/deps/antd'
import { PlusOutlined, MinusOutlined } from '@ant-design/icons'
import modules from './index.module.scss'
import { useCounter } from '@shared/deps/ahooks'
import { useEffect } from '@shared/deps/react'
export default ({
	value,
	onChange,
	type = 'card',
	disabled = false
}: {
	value?: number
	onChange?: Function
	type?: string
	disabled?: boolean
}) => {
	const [current, { inc, dec, set, reset }] = useCounter(value, { min: 0, max: 99999 })
	useEffect(() => {
		set(Number(value))
	}, [value])
	return (
		<div
			className={`${type == 'card' ? modules['card-style'] : ''} flex-v-center`}
			onClick={e => {
				e.preventDefault()
			}}
		>
			<div
				className={`${modules['btn']} flex-v-center flex-center`}
				onClick={e => {
					e.preventDefault()
					if (disabled) return
					!disabled && current > 1 && dec()
					current > 1 && onChange?.(current - 1)
				}}
				style={{
					cursor: current === 1 ? 'not-allowed' : 'pointer'
				}}
			>
				<MinusOutlined size={28} style={{ color: current === 1 ? 'rgba(0,0,0,0.25)' : '#503FA6' }} />
			</div>
			<InputNumber
				controls={false}
				defaultValue={value}
				precision={0}
				disabled={disabled}
				value={current}
				min={1}
				max={99999}
				className={`${modules['btn']} flex-v-center `}
				onChange={e => {
					Number(e) > 0 && set(Number(e))
					onChange?.(e)
				}}
				style={{ width: type == 'card' ? '40px' : '65px', margin: type == 'card' ? '0 4px' : '0 16px' }}
			/>
			<div
				className={`${modules['btn']} flex-v-center flex-center`}
				onClick={e => {
					e.preventDefault()
					if (disabled) return
					!disabled && inc()
					onChange?.(current + 1)
				}}
				style={{
					cursor: current === 99999 ? 'not-allowed' : 'pointer'
				}}
			>
				<PlusOutlined style={{ color: current === 99999 ? 'rgba(0,0,0,0.25)' : '#503FA6' }} />
			</div>
		</div>
	)
}
