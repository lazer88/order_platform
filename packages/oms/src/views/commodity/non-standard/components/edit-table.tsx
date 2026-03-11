import { Button, Form, Input, InputNumber, Select, Space, Table, Typography, Switch } from '@shared/deps/antd'
import React, { useEffect, useImperativeHandle, useState } from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { CN_DEFAULT } from '@/const'
import { getDictInfo } from '@/utils/common'
import { NonStandardItem, NonStandardJustifyItem } from '../types'
import './edit-table.scss'

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	title: any
	align?: 'left' | 'center' | 'right' | 'justify' | 'char' | undefined
	inputType: 'number' | 'text' | 'select'
	record: NonStandardJustifyItem
	index: number
	children: React.ReactNode
	required?: boolean
}

const dict = await getDictInfo(
	'commodity_nonstandard_point_status,commodity_nonstandard_point_adjust_status,commodity_nonstandard_point_adjust_detail_type',
	false,
	void 0
)

const EditTable = ({
	list,
	formRef,
	type = 'justify',
	buttonList,
	submit,
	cancel,
	customizationSwitch
}: {
	list: NonStandardJustifyItem[]
	formRef: any
	type?: string
	buttonList: object[]
	submit: (isUserCustomization: boolean) => void
	cancel: () => void
	customizationSwitch?: boolean
}) => {
	const [form] = Form.useForm()
	const [data, setData] = useState<NonStandardJustifyItem[]>(list)
	const [editingKey, setEditingKey] = useState<React.Key | null>(null)
	const [disabled, setDisabled] = useState(false)
	const [savedKey, setSavedKey] = useState(false)
	const isEditing = (record: NonStandardJustifyItem) => record.id == editingKey

	const columns = [
		{ title: '序号', render: (text: string, record: NonStandardJustifyItem, index: number) => <>{index + 1}</> },
		{
			title: '操作',
			width: 180,
			render: (text: string, row: NonStandardJustifyItem, index: number) => {
				const editable = isEditing(row)
				return !editable ? (
					<Space>
						<Typography.Link disabled={!!editingKey} onClick={() => edit(row)}>
							编辑
						</Typography.Link>
						<Typography.Link disabled={!!editingKey} type="danger" onClick={() => remove(row.id)}>
							删除
						</Typography.Link>
					</Space>
				) : (
					<Space>
						<Typography.Link onClick={() => save(row.id)}>保存</Typography.Link>
						<Typography.Link onClick={() => onCancel(row.id)}>取消</Typography.Link>
					</Space>
				)
			}
		},
		...(type == 'justify'
			? [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								调整类型
							</>
						),
						dataIndex: 'type',
						inputType: 'select',
						editable: true,
						required: true,
						render: (_: number, record: NonStandardJustifyItem) =>
							dict['commodity_nonstandard_point_adjust_detail_type'].find((i: any) => i.value == _)?.label
					}
			  ]
			: []),
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					非标点
				</>
			),
			dataIndex: 'name',
			editable: true,
			inputType: 'text',
			key: 'name',
			width: 280,
			required: true
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					非标点说明
				</>
			),
			dataIndex: 'instruction',
			key: 'instruction',
			inputType: 'text',
			editable: true,
			width: 280,
			required: true
		},
		{
			key: 'deliveryPeriod',
			title: '供货期(天)',
			inputType: 'number',
			dataIndex: 'deliveryPeriod',
			editable: true
		},
		{
			title: '备注',
			dataIndex: 'note',
			width: 280,
			inputType: 'text',
			editable: true
		}
	]
	const onCancel = (key: React.Key) => {
		setEditingKey(null)
		form.resetFields()
		if (!savedKey) {
			const newData = data.filter(item => item.id !== key)
			setData(newData)
			setSavedKey(false)
		}
	}
	const onchange = (e: number) => {
		setDisabled(e == 3)
	}
	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		title,
		inputType,
		record,
		index,
		required,
		children,
		...restProps
	}) => {
		return (
			<td {...restProps}>
				<Form.Item
					name={dataIndex}
					style={{ margin: 0 }}
					getValueFromEvent={
						editing && inputType == 'text' ? (e: any) => e?.target?.value?.replace(/[\s]/g, '') : undefined
					}
					rules={[
						{
							required: required && editing,
							message: `${
								inputType == 'select'
									? `请选择调整类型`
									: `请输入${
											typeof title == 'string'
												? title
												: dataIndex == 'name'
												? '非标点'
												: '非标点说明'
									  }`
							}`
						},
						...(editing
							? CN_DEFAULT.concat([
									{
                                    validator: async (_: any, value: string) => {
											if (
												form.getFieldValue('type') != '3' && editing &&
												!!value &&
												['name', 'instruction'].includes(_.field) &&
												data.length > 1 &&
												data.filter(
													i =>
														i.type != 3 &&
														i['name'] == form.getFieldValue('name') &&
														i['instruction'] == form.getFieldValue('instruction') &&
														i.id !== editingKey
												).length
											) {
												throw new Error(`已存在相同的非标点！`)
											}
										}
									}
							  ])
							: [
									{
										validator: async (_: any, value: string) => {
											if (
												editing &&
												!!value &&
												_.field == 'name' &&
												data.length > 1 &&
												data.filter(i => i.type != 3 && i.name == value && i.id !== editingKey)
													.length
											) {
												throw new Error(`非标点不可重复！`)
											}
										}
									}
							  ])
					]}
				>
					{editing ? (
						dataIndex === 'type' ? (
							<Select
								disabled={record.type == 1}
								options={
									record.type == 1
										? [{ label: '新增', value: '1' }]
										: dict['commodity_nonstandard_point_adjust_detail_type'].filter(
												(i: any) => i.label !== '新增'
										  )
								}
								onChange={e => onchange(e)}
								placeholder="请选择"
							></Select>
						) : dataIndex === 'deliveryPeriod' ? (
							disabled ? (
								children
							) : (
								<InputNumber precision={0} max={9999} min={1} placeholder={`请输入${title}`} />
							)
						) : disabled ? (
							children
						) : (
							<Input
								maxLength={dataIndex === 'name' ? 50 : 100}
								placeholder={`请输入${
									typeof title == 'string' ? title : dataIndex == 'name' ? '非标点' : '非标点说明'
								}`}
							/>
						)
					) : (
						children
					)}
				</Form.Item>
			</td>
		)
	}

	const mergedColumns = columns.map(col => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: NonStandardJustifyItem) => ({
				record,
				dataIndex: col.dataIndex,
				title: col.title,
				inputType: col.inputType,
				editing: isEditing(record),
				required: col.required
			})
		}
	})

	const remove = (key: React.Key) => {
		const newData = data.filter(item => item.id !== key)
		setData(newData)
	}

	const edit = (record: Partial<NonStandardJustifyItem> & { id: React.Key }) => {
		form.setFieldsValue({ ...record })
		setEditingKey(record.id)
		setDisabled(record.type == 3 ? true : false)
		setSavedKey(true)
	}

	const save = async (id: React.Key) => {
		try {
			const row = await form.validateFields()

			const newData = [...data]
			const index = newData.findIndex(item => id === item.id)
			if (index > -1) {
				const item = newData[index]
				newData.splice(index, 1, {
					...item,
					...row
				})
				setData(newData)
				setEditingKey('')
			} else {
				newData.push(row)
				setData(newData)
				setEditingKey('')
			}
			form.resetFields()
			setSavedKey(true)
		} catch (errInfo) {
			console.log('Validate Failed:', errInfo)
		}
	}

	useImperativeHandle(formRef, () => ({
		list: data,
		setList: (data: NonStandardJustifyItem[]) => setData(data),
		addItem: (item: NonStandardJustifyItem) => {
			setData(data.concat([item]))
			setDisabled(false)
			form.setFieldsValue(item)
			setEditingKey(item.id || null)
			setSavedKey(false)
		}
	}))
	const [isUserCustomization, setIsUserCustomization] = useState<boolean>(false)
	useEffect(() => {
		setIsUserCustomization(Boolean(customizationSwitch))
	}, [customizationSwitch])
	const switchChange = (checked: boolean) => {
		setIsUserCustomization(checked)
	}

	return (
		<>
			<Space
				style={{
					marginBottom: 16
				}}
			>
				{buttonList.map((o, index) => (
					<Button key={index} {...o} disabled={!!editingKey}></Button>
				))}
			</Space>
			<Form form={form} className="non-stand-table" validateTrigger={['submit']}>
				<div className="customization-switch">
					<div className="customization-switch-text">自定义：{isUserCustomization}</div>
					<Switch
						checkedChildren="允许"
						unCheckedChildren="不允许"
						checked={isUserCustomization}
						onChange={switchChange}
					/>
				</div>
				<Table
					rowKey={'id'}
					dataSource={data}
					columns={mergedColumns as any}
					rowClassName="editable-row"
					pagination={false}
					components={{
						body: {
							cell: EditableCell
						}
					}}
				/>
			</Form>
			<div className="non-stand-btn">
				<Space>
					<Button type="primary" ghost onClick={cancel}>
						取消
					</Button>
					<Button
						disabled={type == 'create'? (data.length == 0 || !data[0].name || !!editingKey): !!editingKey}
						type="primary"
						onClick={() => form.validateFields().then(() => submit(isUserCustomization))}
					>
						保存
					</Button>
				</Space>
			</div>
		</>
	)
}
export default EditTable
