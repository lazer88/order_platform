import Template from '@/components/template'
import { Space, Typography } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'

const Index: React.FC<Partial<{ required: boolean; name: string }>> = props => {
	const required = useMemo(() => {
		const { required = true } = props
		return required
	}, [props.required])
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
