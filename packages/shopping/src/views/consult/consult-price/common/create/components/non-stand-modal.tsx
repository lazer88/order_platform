import { checkNonstandPoint, getNonStandDotList } from '@/api/consult/price'
import { Button, Form, Modal, Select, Space, Table, Typography, Input, message } from '@shared/deps/antd'
import { useEffect, useState, memo } from '@shared/deps/react'
import { PlusCircleOutlined } from '@ant-design/icons'
import { omit } from 'import { _ as lodash } from '@shared/deps'
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	name: string
	inputType: 'select'
	record: DataType
	index: number
	options: any
	children: React.ReactNode
}
interface DataType {
	deliveryPeriod?: number
	id?: number
	commodityNonstandardPointItemId: number
	instruction?: string
	name?: string
	note?: string
	key?: string
}

interface IProps {
	open: boolean
	commodityId: number
	handleSubmit: (e: any) => void
	handleCancel: () => void
	list: DataType[]
}
export default ({ open, commodityId, handleSubmit, handleCancel, list }: IProps) => {
	const [form] = Form.useForm()
	const [editingKey, setEditingKey] = useState<number | undefined>()
	const [tableData, setTableData] = useState<DataType[]>(list || [])
	const [dotOption, setDotOption] = useState<any>([])
	const isEditing = (record: DataType) => record.commodityNonstandardPointItemId == editingKey
	const TextNode = ({ value, style, record }: { value?: any; style?: any; errItem?: any; record?: any }) => {
		return <div style={style}>{value}</div>
	}

	const [errItem, setErrItem] = useState<any>({})
	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		name,
		inputType,
        record,
        index,
		options,
		children,
		...restProps
    }) => {
        const getItemNode = (inputType: string) => {
			const obj: { [key: string]: JSX.Element } = {
				input: <Input placeholder="请输入" maxLength={500} />,
				select: (
					<Select
						placeholder="请选择"
						style={{ width: 250 }}
						fieldNames={{ value: 'id', label: 'name' }}
						onChange={(val: string, option: any) => changeNodot(val, option, record)}
						options={options}
					></Select>
				),
				text: <TextNode />
			}
			return obj[inputType]
		}
		return (
			<td {...restProps}>
				{editing ? (
					<>
						<Form.Item
							name={dataIndex}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: `请选择非标点!`
								},
								{
                                    validator: async (_: any, value: string) => {
                                        const itemList = tableData.filter((i, idx) => {
                                            return (
												i.commodityNonstandardPointItemId ==
													form.getFieldValue('commodityNonstandardPointItemId') &&
												idx != index
											)
                                        })
										const isRemplicate = itemList.length > 0
										if (value && isRemplicate) {
											throw new Error('非标点重复')
										}
									}
								}
							]}
						>
							{getItemNode(inputType)}
						</Form.Item>
						<Form.Item
							name={'commodityNonstandardPointItemId'}
							initialValue={record.id}
							style={{ margin: 0 }}
							hidden
						></Form.Item>
						<Form.Item name={'instruction'} style={{ margin: 0 }} hidden></Form.Item>
					</>
				) : (
					children
				)}
			</td>
		)
	}
	const columns = [
		{
			title: '操作',
			dataIndex: 'operation',
			width: 150,
			render: (text: string, record: DataType, index: number) => {
				const editable = isEditing(record)
				return editable ? (
					<Space>
						<a onClick={() => goSave(record)}>保存</a>
						<a onClick={() => goCancel(record)}>取消</a>
					</Space>
				) : (
					<Space>
						<Typography.Link disabled={!!editingKey} onClick={() => goEdit(record)}>
							编辑
						</Typography.Link>
						<Typography.Link type="danger" disabled={!!editingKey} onClick={() => goDel(record)}>
							删除
						</Typography.Link>
					</Space>
				)
			}
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					非标点
				</>
			),
			width: 300,
			dataIndex: 'name',
			inputType: 'select',
			editable: true,
			options: dotOption,
			render: (_: any, record: any) => {
				return (
					<>
						<div>{_}</div>
						<Typography.Text type="danger">
							{errItem?.[record.commodityNonstandardPointItemId]}
						</Typography.Text>
					</>
				)
			}
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					非标点说明
				</>
			),
			width: 300,
			dataIndex: 'instruction',
			render: (_: string, record: DataType) => {
				const editable = isEditing(record)
				return editable ? (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const list = getFieldValue('instruction')
							return list || '--'
						}}
					</Form.Item>
				) : (
					_
				)
			}
		}
	]
	const mergedColumns = columns.map((col) => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: DataType, index: number) => ({
                record,
                index: index,
				dataIndex: col.dataIndex,
				inputType: col.inputType,
				options: col.options,
				editing: isEditing(record)
			})
		}
	})
	const goSave = (record: DataType) => {
		form.validateFields().then(values => {
			const newData = [...tableData]
			const index = tableData?.findIndex(
				(item: any) => editingKey === (item.key || item.commodityNonstandardPointItemId)
			)
			// item.errorText ? delete item.errorText : ''
			newData.splice(index, 1, form.getFieldsValue())
			setTableData([...newData])
			setEditingKey(undefined)
		})
	}

	const goDel = (record: DataType) => {
		if (editingKey == record.commodityNonstandardPointItemId) {
			setEditingKey(undefined)
		}
		let newData = tableData.filter(
			(item: DataType) => item.commodityNonstandardPointItemId != record.commodityNonstandardPointItemId
        )
        setErrItem({ ...omit(errItem, [record.commodityNonstandardPointItemId]) })
		setTableData(newData)
	}
	const goCancel = (record: DataType) => {
		let newData = tableData.filter(
			(item: DataType) => item.commodityNonstandardPointItemId != record.commodityNonstandardPointItemId
		)

		setTableData(record?.commodityNonstandardPointItemId > 10000 ? [...newData] : tableData)
		setEditingKey(undefined)
	}
	const goEdit = (record: DataType) => {
		form.setFieldsValue({ ...record, key: record.commodityNonstandardPointItemId })
		setEditingKey(record.commodityNonstandardPointItemId)
	}
    const changeNodot = (val: string, option: any, record: DataType) => {
        setErrItem({ ...omit(errItem, [record.commodityNonstandardPointItemId]) })
		form.setFieldsValue({ ...option, commodityNonstandardPointItemId: option?.id })
	}
	const addTable = () => {
		form.resetFields()
		const newData: DataType = {
			commodityNonstandardPointItemId: new Date().getTime()
		}
		setTableData([...tableData, newData])
		setEditingKey(newData.commodityNonstandardPointItemId)
	}
	const handleOk = () => {
		form.validateFields().then(() => {
			if (editingKey) {
				message.error('请保存')
            } else {
                checkPoint().then(() => {
				    handleSubmit(tableData)
                })
			}
		})
	}
    const checkPoint = () => {
        return new Promise((resolve, reject) => {
            if (tableData.length > 0) {
                checkNonstandPoint({
                    commodityId: commodityId,
                    customItemList: tableData
                }).then((res: any) => {
                    if (res.data.failInfoList?.length > 0) {
                        setErrItem(
                            Object.fromEntries(
                                res.data.failInfoList?.map(
                                    (item: { failType: number; finishedMessage: string; nonstandardPointItemId: number }) => [
                                        item.nonstandardPointItemId,
                                        item.finishedMessage
                                    ]
                                )
                            )
                        )
                        reject('')
                    } else {
                        setErrItem({})
                        resolve({})
                    }
                })
            } else {
                resolve({})
            }
        })
		
    }
    useEffect(() => {
        checkPoint()
    }, [])

	useEffect(() => {
		commodityId &&
			getNonStandDotList(commodityId).then(res => {
				setDotOption(res.data.nonstandardPointItemVOList)
			})
	}, [commodityId])
	return (
		<Modal
			open={open}
			title="选择非标点"
			width={700}
			okButtonProps={{
				disabled: Object.keys(errItem)?.length > 0
			}}
			onOk={handleOk}
			onCancel={handleCancel}
		>
			<Form form={form} component={false}>
				<Table
					components={{
						body: {
							cell: EditableCell
						}
					}}
					columns={mergedColumns as any}
					dataSource={tableData}
					rowKey={(record: any) => record.commodityNonstandardPointItemId}
					pagination={false}
				></Table>
			</Form>
			<Button type="dashed" icon={<PlusCircleOutlined />} block onClick={addTable} disabled={!!editingKey}>
				添加
			</Button>
		</Modal>
	)
}
