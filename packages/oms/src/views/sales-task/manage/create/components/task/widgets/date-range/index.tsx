import { WidgetProps } from '@shared/deps/form-render'
import React from 'react'

const Index: React.FC<WidgetProps> = props => {
	return <>{props.value?.join('~')}</>
}

export default React.memo(Index)
