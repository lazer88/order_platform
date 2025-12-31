import React, { useContext } from 'react'
import { FCP } from './interface'
import { Button, Form } from 'antd'
import { RowContext } from '../row'
import Template from '@/components/template'
import { MenuOutlined } from '@ant-design/icons'

const Index: React.FC<FCP> = props => {
	const { id, dataIndex, index, children, ...restProps } = props
	const { listeners, setActivatorNodeRef } = useContext(RowContext)
	return (
		<td {...restProps}>
			<Template open={dataIndex === 'sort'} fillers={children}>
				<Button
					type="text"
					size="small"
					icon={<MenuOutlined />}
					style={{ cursor: 'move' }}
					ref={setActivatorNodeRef}
					{...listeners}
				/>
			</Template>
		</td>
	)
}

export default React.memo(Index)
