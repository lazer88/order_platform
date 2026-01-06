import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import { WidgetProps } from '@shared/deps/form-render'
import { Tag } from 'antd'
import React from 'react'

const Index: React.FC<WidgetProps> = props => {
	return (
		<Tag color="processing" style={{ flexGrow: 'revert' }}>
			{CATEGORY_MAP.get(props.value)?.name}
		</Tag>
	)
}

export default React.memo(Index)
