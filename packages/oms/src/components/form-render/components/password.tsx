import React, { ChangeEvent } from 'react'
import { Input } from 'antd'

const Index: React.FC<{ replace: RegExp }> = props => {
	const onInput = (e: ChangeEvent<HTMLInputElement>) => {
		e.target.value = e.target.value?.replace(props.replace, '')
		return e
	}
	return <Input.Password allowClear onInput={onInput} {...props} />
}

export default Index
