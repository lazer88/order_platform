import React, { ReactElement } from '@shared/deps/react'
import {Cascader} from '@shared/deps/antd'
import type { WidgetProps } from '../index'

type FCProps = Omit<WidgetProps, 'children'> & {
	children: ReactElement
}

const Index: React.FC<FCProps> = props => {
	return <Cascader allowClear {...props} />
}

export default Index
