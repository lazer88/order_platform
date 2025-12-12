import { categoryMap } from '@/views/sales-task/category'
import { WidgetProps } from '@shared/deps/form-render'
import { Tag } from 'antd'
import React from 'react'

const Index: React.FC<WidgetProps> = props => {
	return (
		<Tag color="processing" style={{ flexGrow: 'revert' }}>
			{categoryMap.get(props.value)}
		</Tag>
	)
}

export default React.memo(Index)
