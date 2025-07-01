import React from 'react'
import { Table } from 'antd'
import { WidgetProps } from 'form-render'
import TableConfig from '@/components/table-config'

interface FCP extends WidgetProps {}

const Index: React.FC<FCP> = props => {
	return <TableConfig tableId={props.id} pagination={false} {...props} dataSource={props.value} />
}

export default Index
