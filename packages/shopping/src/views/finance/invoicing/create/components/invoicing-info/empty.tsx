import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { Empty, Space, Typography } from 'antd'
import React from 'react'

const Index: React.FC = () => {
	return (
		<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
			<Empty />
			<Space>
				<ExclamationCircleTwoTone twoToneColor="#ff4d4f" />
				<Typography.Text type="danger">开票信息不能为空</Typography.Text>
			</Space>
		</div>
	)
}

export default Index
