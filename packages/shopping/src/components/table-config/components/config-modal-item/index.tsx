import React from '@shared/deps/react'
import { FCP, State } from './interface'
import { Form, Modal, Table, Typography } from '@shared/deps/antd'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { columns } from '../config-modal/config'
import { DndContext, DragEndEvent } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TableConfigColumns } from '../../interface'
import SortRow from '../sort-row'
import style from '../config-modal/style.module.scss'

const getColumnsMerge = (columns: Partial<TableConfigColumns>[], formData: Partial<TableConfigColumns>[]) => {
	return columns.map((item, index) => {
		const { title, originalWidth, code, items } = item
		const { align, width, show } = formData[index]
		return {
			title,
			originalWidth,
			code,
			items,
			align,
			width,
			show,
			sort: index + 1
		}
	})
}

const Index: React.FC<Partial<FCP>> = props => {
	const [form] = Form.useForm()
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const [state, setState] = useSetState<State>({ open: false, columns: [...(props.value ?? [])] })

	const onDragEnd = ({ active, over }: DragEndEvent) => {
		if (active.id !== over?.id) {
			const activeIndex = state.columns.findIndex(record => record.code === active?.id)
			const overIndex = state.columns.findIndex(record => record.code === over?.id)
			const columns = arrayMove(state.columns, activeIndex, overIndex)
			const items = arrayMove(form.getFieldValue('items'), activeIndex, overIndex)
			form.setFieldValue('items', items)
			setState({ columns })
		}
	}

	const onSubmit = useMemoizedFn(() => {
		form.validateFields().then(formData => {
			const value = getColumnsMerge(state.columns, formData.items)
			props.onChange?.(value)
			setFalse()
		})
	})

	const onView = useMemoizedFn(() => {
		form.setFieldsValue({ items: props.value })
		setTrue()
	})

	return (
		<>
			<Typography.Link onClick={onView}>查看</Typography.Link>
			<Form form={form} component={false}>
				<Modal
					title={`自定义配置-${props.title}`}
					open={open}
					wrapClassName={style.modal_wrapper}
					destroyOnHidden
					centered
					width={1000}
					onCancel={setFalse}
					onOk={onSubmit}
				>
					<DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
						<SortableContext
							items={state.columns.map(i => i.code as string)}
							strategy={verticalListSortingStrategy}
						>
							<Form.List name={'items'}>
								{() => (
									<Table
										rowKey={'code'}
										columns={columns}
										dataSource={state.columns}
										components={{ body: { row: SortRow } }}
										pagination={false}
										scroll={{ y: window.innerHeight - 216 }}
									/>
								)}
							</Form.List>
						</SortableContext>
					</DndContext>
				</Modal>
			</Form>
		</>
	)
}

export default React.memo(Index)
