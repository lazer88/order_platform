import React, { useEffect, useState } from '@shared/deps/react'
import { Button, Col, Form, InputNumber, Modal, Row, Space, Table } from '@shared/deps/antd'
import { FCP } from './interface'
import { columns } from './config'
import { getColumnsMerge } from './utils'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { DndContext, DragEndEvent } from '@dnd-kit/core'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { TableConfigColumns } from '../../interface'
import { getTableConfigColumnsDefault } from '../../utils'
import style from './style.module.scss'
import SortRow from '../sort-row'

const Index: React.FC<Partial<FCP>> = props => {
	const [form] = Form.useForm()
	const [dataSource, setDataSource] = useState<Partial<TableConfigColumns>[]>([])

	const onDragEnd = ({ active, over }: DragEndEvent) => {
		if (active.id !== over?.id) {
			const activeIndex = dataSource.findIndex(record => record.code === active?.id)
			const overIndex = dataSource.findIndex(record => record.code === over?.id)
			const data = arrayMove(dataSource, activeIndex, overIndex)
			const columns = arrayMove(form.getFieldValue('tableConfigColumns'), activeIndex, overIndex)
			form.setFieldValue('tableConfigColumns', columns)
			setDataSource(data)
		}
	}

	const onReset = useMemoizedFn(() => {
		const { columns, scroll } = props
		const tableConfigColumns = getTableConfigColumnsDefault(columns)
		const tableConfigScrollX = typeof scroll?.x === 'number' ? scroll.x : void 0
		const fixedLeftSize = tableConfigColumns.filter(i => i.fixed === 'left' || i.fixed === true).length
		const fixedRightSize = tableConfigColumns.filter(i => i.fixed === 'right').length
		form.setFieldsValue({ tableConfigColumns, tableConfigScrollX, fixedLeftSize, fixedRightSize })
		setDataSource(tableConfigColumns)
	})

	const onSubmit = useMemoizedFn(() => {
		form.validateFields().then(formData => {
			const value = getColumnsMerge(dataSource, formData)
			props.onSubmit?.(value)
		})
	})

	const init = useMemoizedFn(() => {
		if (props.open) {
			const { tableConfigColumns = [], tableConfigScrollX } = props
			const fixedLeftSize = tableConfigColumns.filter(col => col.fixed === 'left' || col.fixed === true).length
			const fixedRightSize = tableConfigColumns.filter(col => col.fixed === 'right').length
			form.setFieldsValue({ tableConfigColumns, tableConfigScrollX, fixedLeftSize, fixedRightSize })
			setDataSource(tableConfigColumns)
		}
	})

	useEffect(init, [props.open])

	return (
		<Form form={form} component={false}>
			<Modal
				title="自定义配置"
				open={props.open}
				wrapClassName={style.modal_wrapper}
				centered
				width={1000}
				onCancel={props.onClose}
				footer={[
					<Button key={0} onClick={props.onClose}>
						取消
					</Button>,
					<Button type="primary" ghost key={1} onClick={onReset}>
						恢复默认值
					</Button>,
					<Button type="primary" key={2} {...props.okButtonProps} onClick={onSubmit}>
						确定
					</Button>
				]}
			>
				<Space direction="vertical" size={16} style={{ width: '100%' }}>
					<Row>
						<Col span={8}>
							<Form.Item
								label="左冻结列数"
								name="fixedLeftSize"
								labelCol={{ span: 8 }}
								wrapperCol={{ span: 16 }}
								rules={[
									{
										validator: async (rules, value) => {
											const fixedRightSize = form.getFieldValue('fixedRightSize')
											if (value > dataSource.length - fixedRightSize) {
												return Promise.reject(new Error('左右冻结列数之和不能大于总列数'))
											}
										}
									}
								]}
							>
								<InputNumber placeholder="请输入数字" min={0} max={dataSource.length} />
							</Form.Item>
						</Col>
						<Col span={8}>
							<Form.Item
								label="右冻结列数"
								name="fixedRightSize"
								labelCol={{ span: 8 }}
								wrapperCol={{ span: 16 }}
								rules={[
									{
										validator: async (rules, value) => {
											const fixedLeftSize = form.getFieldValue('fixedLeftSize')
											if (value > dataSource.length - fixedLeftSize) {
												return Promise.reject(new Error('左右冻结列数之和不能大于总列数'))
											}
										}
									}
								]}
							>
								<InputNumber placeholder="请输入数字" min={0} max={dataSource.length} />
							</Form.Item>
						</Col>
						<Col span={8}>
							<Form.Item
								label="列表总宽度"
								name="tableConfigScrollX"
								labelCol={{ span: 8 }}
								wrapperCol={{ span: 16 }}
							>
								<InputNumber placeholder="请输入数字" min={0} />
							</Form.Item>
						</Col>
					</Row>
					<DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
						<SortableContext
							items={dataSource.map(i => i.code as string)}
							strategy={verticalListSortingStrategy}
						>
							<Form.List name={'tableConfigColumns'}>
								{() => (
									<Table
										rowKey={'code'}
										columns={columns}
										dataSource={dataSource}
										components={{
											body: {
												row: SortRow
											}
										}}
										scroll={{ y: window.innerHeight - 300 }}
										pagination={false}
									/>
								)}
							</Form.List>
						</SortableContext>
					</DndContext>
				</Space>
			</Modal>
		</Form>
	)
}

export default React.memo(Index)
