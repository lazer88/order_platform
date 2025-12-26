import Template from '@/components/template'
import { Form, Modal, Table, Typography } from 'antd'
import React from 'react'
import { useBoolean } from 'ahooks'
import { FCP } from './interface'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { DndContext, DragEndEvent } from '@dnd-kit/core'
import { useMemoizedFn } from 'ahooks'
import { getCellId } from '../../../../../util'
import { AnyObject, ColumnsType } from '@shared/deps/antd'
import { useMemo } from '@shared/deps/react'
import { columns } from '../../config'
import { TableComponents } from 'rc-table/es/interface'
import { Column } from '../../../../../interface'
import row from '../body/row'
import cell from '../body/cell'

const Index: React.FC<Partial<FCP>> = props => {
	const { index = 0, value = [] } = props
	const [open, { setTrue, setFalse }] = useBoolean(false)

	const components: TableComponents<AnyObject> = useMemo(() => ({ body: { row, cell } }), [])

	const columnsMerge = useMemo(() => {
		return columns.map(item => {
			return {
				...item,
				onCell(record: Partial<Column>, index: number) {
					const { editable, element } = item
					const id = getCellId(record)
					if ('dataIndex' in item) {
						const { dataIndex } = item
						return { id, editable, dataIndex, element, index }
					}
					return { id, editable, element, index }
				}
			}
		}) as ColumnsType<AnyObject>
	}, [])

	const onDragEnd = useMemoizedFn(({ active, over }: DragEndEvent, move: (form: number, to: number) => void) => {
		if (active.id !== over?.id) {
			const activeIndex = value.findIndex(record => getCellId(record) === active?.id)
			const overIndex = value.findIndex(record => getCellId(record) === over?.id)
			move(activeIndex, overIndex)
		}
	})

	return (
		<Template open={!!value?.length} fillers={'--'}>
			<Typography.Link onClick={setTrue}>查看</Typography.Link>
			<Modal open={open} title={'子列'} width={1000} onCancel={setFalse} footer={null}>
				<Form.List name={[index, 'children']}>
					{(fields, { move }) => (
						<DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={drag => onDragEnd(drag, move)}>
							<SortableContext items={value.map(getCellId)} strategy={verticalListSortingStrategy}>
								<Table
									rowKey={getCellId}
									components={components}
									columns={columnsMerge}
									dataSource={value}
									pagination={false}
									scroll={{ y: 500 }}
								/>
							</SortableContext>
						</DndContext>
					)}
				</Form.List>
			</Modal>
		</Template>
	)
}

export default React.memo(Index)
