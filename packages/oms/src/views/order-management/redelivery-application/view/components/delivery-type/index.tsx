import { WidgetProps } from '@/components/form-render'
import { Tag } from 'antd'
import React from 'react'
import { dict } from '../../config'

const Index: React.FC<WidgetProps> = props => {
	return (
		<div>
			<Tag color="processing">{dict.order_delivery_type?.[props.value]}</Tag>
		</div>
	)
}

export default Index
