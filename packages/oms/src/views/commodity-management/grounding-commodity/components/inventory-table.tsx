import { REG_EXP, RULES } from '@/const'
import { Form, Input, InputNumber, Space, Table, Typography, message } from '@shared/deps/antd'
import Item from 'antd/lib/descriptions/Item'
import { useEffect, useState } from '@shared/deps/react'
import modules from './create.module.scss'
interface Item {
	message?: string
	min?: number
	max?: number
	id: string
	initial: boolean
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	record: Item
	index: number
	options: { label: string; value: string }[]
	children: React.ReactNode
}

interface Props {
	value: { min: number; message: string, initial: boolean }[]
	onChange: (val: { min?: number; message?: string }[]) => void
	editingKeys: string,
	setEditingKeys: Function
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'number' | 'text';
    record: Item;
    index: number;
  }
export default function InventoryTable(props: Props) {
	const { value, onChange } = props
	const [form] = Form.useForm()
	const [editingKey, setEditingKey] = useState('')
	const [tableData, setTableData] = useState<Item[]>([])

	const EditableCell: React.FC<React.PropsWithChildren<EditableCellProps>> = ({
		editing,
        dataIndex,
        inputType,
		record,
		index,
		title,
		children,
		...restProps
    }) => {
        const inputNode = inputType === 'number' ?
            <InputNumber width={200} placeholder='请输入' controls={false} min={0} max={record?.max ? record?.max - 1 : 9999999} /> 
            :
            <Input placeholder='请输入' style={{ width: 100 }} maxLength={4} />
		return (
			<td {...restProps}>
				{editing ? (
					<Space>
						<Form.Item
							name={dataIndex}
							style={{ margin: 0 }}
							rules={
								dataIndex == 'min'
									? [
										{
											required: true,
											message: `请输入库存范围`
										}
									]
									: [
										{
											type: 'string',
											message: `仅支持中文`,
											validator: async (_, value: string) => {
												if (value && REG_EXP[4].test(value)) {
													throw new Error(`仅支持中文`)
												}
											}
										},
										{
											required: true,
											message: `请输入库存显示`
										}
									]
							}
						>
							{inputNode}
						</Form.Item>
						<span>{dataIndex == 'min' ? `≤库存< ${record.max || '+∞'}` : ''}</span>
					</Space>
				) : dataIndex == 'min' ? (
					`${typeof record?.min == 'number' ? record.min : ''} ≤库存< ${record.max || '+∞'}`
				) : (
					children
				)}
			</td>
		)
	}
	const onDelete = (record: Item, index: number) => {
		if (index == tableData.length - 1) {
			//删除最后一条，要把倒二的min改为0
			let list = tableData
				.map((i, idx) => {
					return idx == index - 1 ? { ...i, min: 0 } : i
				})
				.filter(i => i.id !== record.id)
			setTableData(list)
		} else {
			let list = tableData
				.map((i, idx) => {
					const dd: any = tableData.find((i, indexx) => indexx == index - 1)
					return idx == index + 1 ? { ...i, max: dd.min } : i
				})
				.filter(i => i.id !== record.id)
			setTableData(list)
		}
		setEditingKey('')
	}

	const isEditing = (record: Item) => record.id == editingKey

	// 保存逻辑：
	// 最小值为0，若有下一行，删除之后所有数据，该行为最后一行；若无下一行，结束编辑
	// 最小值不为0，若有下一行，下一行的最大值更新为该值；若无下一行，新建一行进入编辑状态
	const onSave = async (record: Item, index: number) => {
		const rowFrom = await form.validateFields()
		const nextItem = tableData.find((i, idx) => idx - 1 == index)
		if (rowFrom.min !== 0) {
			if (!nextItem) {
				const newId: number = Number(rowFrom.id) + 1
				const row = {
					id: newId,
					max: rowFrom.min
				}
				const newList = tableData.map(i => {
					return i.id == record.id ? rowFrom : i
				})
				if (tableData.length >= 10) {
					message.error('最后一行的库存范围需填写“0”')
					return false
				} else {
					setTableData([...newList, row])
					setEditingKey(newId + '')
					form.setFieldsValue(row)
				}
			} else {
				const newList = tableData.map((i, ind) => {
					return i.id == record.id ? rowFrom : ind == index + 1 ? { ...i, max: rowFrom.min } : i
				})
				setTableData(newList)
				setEditingKey('')
			}
		} else {
			if (!nextItem) {
				const newList = tableData.map(i => {
					return i.id == record.id ? rowFrom : i
				})
				setTableData(newList)
				setEditingKey('')
			} else {
				const newList = tableData
					.map(i => {
						return i.id == record.id ? rowFrom : i
					})
					.filter((i, idx) => {
						return idx <= index
					})
				setTableData(newList)
				setEditingKey('')
			}
		}
		form.resetFields()
	}
	const onEdit = (record: Item) => {
		setEditingKey(record.id)
		form.setFieldsValue(record)
	}

	useEffect(() => {
		onChange(tableData.map(i => ({ min: i.min, message: i.message, initial: i.initial })))
	}, [tableData])

	const columns = [
		{
			title: '序号',
			dataIndex: 'index',
			width: '70px',
			align: 'center',
			render: (text: string, record: any, index: number) => index + 1
		},
		{
			title: '操作',
			width: '120px',
			render: (text: string, record: Item, index: number) => {
				const editable = isEditing(record)
				return editable ? (
					<Space>
						<Typography.Link onClick={() => onSave(record, index)}>保存</Typography.Link>

						{index !== 0 && (
							<Typography.Link type="danger" onClick={() => onDelete(record, index)}>
								删除
							</Typography.Link>
						)}
						<Form.Item name="id" noStyle initialValue={index + 1}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item name="max" noStyle initialValue={tableData[index - 1]?.min}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
					</Space>
				) : (
					<Space>
						<Typography.Link onClick={() => onEdit(record)} disabled={!!editingKey}>
							编辑
						</Typography.Link>
						{index !== 0 && (
							<Typography.Link
								type="danger"
								onClick={() => onDelete(record, index)}
								disabled={!!editingKey}
							>
								删除
							</Typography.Link>
						)}
					</Space>
				)
			}
		},
		{
			title: <span><span className={modules.span}></span>库存范围</span>,
			dataIndex: 'min',
			editable: true,
			width: '220px',
		},
		{
			title: <span><span className={modules.span}></span>库存显示</span>,
			dataIndex: 'message',
			width: '130px',
			editable: true
		}
	]
	const mergedColumns = columns.map((col: any) => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: Item) => ({
				record,
                dataIndex: col.dataIndex,
                inputType: col.dataIndex === 'min' ? 'number' : 'text',
				title: col.title,
				align: 'left',
				editing: isEditing(record)
			})
		}
	})

	useEffect(() => {
		if (value?.length > 0) {
			setTableData(value.map((i, ind) => {
				if ((value[value.length - 1].min === undefined && value.length == ind + 1) || (value.length === 1 && i.initial)) {
                    setEditingKey(ind + 1 + '')
                    form.setFieldsValue(i)
				}
				return { ...i, id: ind + 1 + '', max: value[ind - 1]?.min }
			}
			))
		} else {
			const initList = [{ id: '1', min: 0, initial: true }]
			form.setFieldsValue(initList[0])
			setTableData(initList)
			setEditingKey('1')
		}
	}, [])
	return (
		<Form form={form} validateTrigger="onChange">
			<Table
				size="small"
				components={{
					body: {
						cell: EditableCell
					}
				}}
				rowKey={(record: Item) => record.id}
				dataSource={tableData}
				columns={mergedColumns}
				rowClassName="editable-row"
				pagination={false}
            />
		</Form>
	)
}
