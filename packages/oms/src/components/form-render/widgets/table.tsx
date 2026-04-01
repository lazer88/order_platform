import React from '@shared/deps/react'
import { Table } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'
import TableConfig from '@/components/table-config'

interface FCP extends WidgetProps {}

const Index: React.FC<FCP> = props => {
	return <TableConfig tableId={props.id} pagination={false} {...props} dataSource={props.value} />
}

export default Index
