import React, { ChangeEvent } from '@shared/deps/react'
import { Input } from '@shared/deps/antd'

const Index: React.FC<{ replace: RegExp }> = props => {
	const onInput = (e: ChangeEvent<HTMLInputElement>) => {
		e.target.value = e.target.value?.replace(props.replace, '')
		return e
	}
	return <Input.Password allowClear onInput={onInput} {...props} />
}

export default Index
