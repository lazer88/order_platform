import React, { ReactElement } from 'react'
import {Cascader} from 'antd'
import type { WidgetProps } from '../index'

type FCProps = Omit<WidgetProps, 'children'> & {
	children: ReactElement
}

const Index: React.FC<FCProps> = props => {
	return <Cascader allowClear {...props} />
}

export default Index
