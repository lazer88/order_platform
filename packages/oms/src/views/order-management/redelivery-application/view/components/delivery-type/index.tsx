import { WidgetProps } from '@/components/form-render'
import { Tag } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { dict } from '../../config'

const Index: React.FC<WidgetProps> = props => {
	return (
		<div>
			<Tag color="processing">{dict.order_delivery_type?.[props.value]}</Tag>
		</div>
	)
}

export default Index
