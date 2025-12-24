import React, { useMemo } from 'react'
import { WidgetProps } from '@shared/deps/form-render'
import { Checkbox, CheckboxProps, Divider, Space, Typography } from 'antd'
import style from './style.module.scss'

const Index: React.FC<WidgetProps> = props => {
	const { value, options, onChange } = props
	const checkAll = useMemo(() => value?.length === options?.length, [value])
	const indeterminate = useMemo(() => {
		return value?.length > 0 && value?.length < options?.length
	}, [value])
	const onCheckAllChange: CheckboxProps['onChange'] = e => {
		const plainOptions = options?.map((item: { value: string }) => item.value)
		onChange(e.target.checked ? plainOptions : [])
	}
	return (
		<div className={style.company}>
			<Checkbox indeterminate={indeterminate} checked={checkAll} onChange={onCheckAllChange}>
				全选
			</Checkbox>
			<Divider size={'small'} />
			<Checkbox.Group
				value={value}
				options={options}
				onChange={onChange}
				style={{ flexDirection: 'column', rowGap: 8 }}
			/>
		</div>
	)
}

export default React.memo(Index)
