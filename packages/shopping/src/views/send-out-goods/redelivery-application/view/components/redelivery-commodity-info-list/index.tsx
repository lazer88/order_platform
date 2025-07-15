import React from '@shared/deps/react'
import { Space, Typography } from '@shared/deps/antd'
import { columns } from './config'
import { FCP } from './interface'
import Table from '@/components/table-config'

const Index: React.FC<Partial<FCP>> = props => {
	return (
		<Space direction="vertical" style={{ width: '100%', marginTop: 8 }}>
			<Table
				rowKey={'id'}
				tableId={props.id}
				columns={columns}
				dataSource={props.value}
				pagination={false}
				scroll={{ x: 2600 }}
			/>
			<Typography.Text style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
				本次改派共计
				<Typography.Link strong>
					{props.value?.reduce((pre, cur) => pre + (cur.currentApplyQty ?? 0), 0)}
				</Typography.Link>
				件
			</Typography.Text>
		</Space>
	)
}

export default Index
