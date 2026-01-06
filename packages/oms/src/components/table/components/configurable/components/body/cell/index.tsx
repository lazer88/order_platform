import React from '@shared/deps/react'
import { FCP } from './interface'

const Index: React.FC<Partial<FCP>> = props => {
	const { width, style, ...rest } = props
	return <td {...rest} style={{ ...style, '--x': props.width } as React.CSSProperties} />
}

export default React.memo(Index)
