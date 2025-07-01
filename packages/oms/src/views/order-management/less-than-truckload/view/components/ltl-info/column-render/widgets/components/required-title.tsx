import Template from '@/components/template'
import { Space, Typography } from 'antd'
import React from 'react'

const Index: React.FC<Partial<{ required: boolean; name: string }>> = props => {
	const { required = true } = props
	return (
		<Space>
			<Template open={required}>
				<Typography.Text type="danger">*</Typography.Text>
			</Template>
			{props.name}
		</Space>
	)
}

export default React.memo(Index)
