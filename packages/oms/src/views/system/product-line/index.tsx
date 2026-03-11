import { useEffect, useState, useMemo } from '@shared/deps/react'
import { Button, Table, Space, Modal, Form, Select, Cascader, Typography, message } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { Schema, FormInstance } from '@shared/deps/form-render'
import {
	ProductLineList,
	addProductLine,
	editProductLine,
	getCategoryTreeOfProductLine
} from '@/api/system/product-line'
import Detail from './detail'
import { useSetState } from '@shared/deps/ahooks'
import { PlusOutlined } from '@/assets/images/icons'
import { showStringByLength, getDictInfo } from '@/utils/common'
import { useResetState } from '@shared/deps/ahooks'
import AuthWrapper from '@/components/auth-wrapper'
import HeadForm from '@/components/header-form'
import dayjs from '@shared/deps/dayjs'
import OverLine from '@/components/overLine'
import lodash from '@shared/deps/lodash'
import ScrollBar from 'react-custom-scrollbars'

interface DataType {
	[id: string]: string | number | boolean | DataType[] | undefined
	id: number
	name: string
	status: number
	// productLine: number
	updatedTime: string
}
interface Item {
	id: string
	type?: number
	productLine: string | number
	categoryIdList: any[]
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	title: string
	inputType: 'select' | 'cascader'
	record: Item[]
	index: number
	options: any
	children: React.ReactNode
}
type ModalState = {
	title: string
	type: number
	open: boolean
	arr: any
}

export default function Index() {
	const [form] = Form.useForm()
	const [params, setParams, resetParams] = useResetState({
		page: 1,
		size: 10
	})

	const [id, setId] = useState(0)
	const [visible, setVisible] = useState(false)

	const [treeData, setTreeData] = useState([])
	const [loading, setLoading] = useState(false)
	const [total, setTotal] = useState(0)
	const [lineArr, setLineArr] = useState<any>([])
	const [tableData, setTableData] = useState<any>([])
	const [modalObj, setModalObj] = useSetState<ModalState>({
		title: '新增',
		type: 1,
		open: false,
		arr: []
	})
	const [editingKey, setEditingKey] = useState('')
	const isEditing = (record: any) => record.id === editingKey
	const [lineOption, setLineOption] = useState<any | null>(null)
	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		title,
		inputType,
		record,
		index,
		children,
		options,
		...restProps
	}) => {
		const inputNode =
			inputType === 'select' ? (
				<Select placeholder="请选择" options={options} />
			) : (
				<Cascader
					multiple
					showSearch
					maxTagCount="responsive"
					options={options}
					fieldNames={{ label: 'name', value: 'id', children: 'children' }}
				/>
			)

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
									message: `请选择${title}!`
								}
							]}
						>
							{inputNode}
						</Form.Item>
						{/* <Form.Item shouldUpdate>
							{() => {
								return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
							}}
						</Form.Item> */}
					</>
				) : (
					children
				)}
			</td>
		)
	}
	const goAdd = () => {
		form.resetFields()
		setParams((res: any) => ({ ...res, size: params.size + 1 }))
		const temKey = +new Date() + ''
		let arr = [{ id: temKey, type: 1, categoryList: [] }, ...tableData]
		setEditingKey(temKey)
		setTableData(arr)
	}
	const getIds = (arr: any) => {
		let ids: any = []
		arr.forEach((i: any) => {
			ids.push(i.slice(-1))
		})
		return ids.flat(Infinity)
	}
	const goSave = async (record: Item) => {
		try {
			const row = (await form.validateFields()) as Item
			const newData = [...tableData]
			const index = tableData.findIndex((item: any) => +record.id === item.id)
			if (index > -1) {
				const item = newData[index]
				newData.splice(index, 1, {
					...item,
					...row
				})
				const newItem = { ...newData[index], ...row }
				let obj = {
					id: newItem?.id,
					productLine: newItem?.productLine,
					categoryIdList: getIds(row?.categoryIdList)
				}
				editProductLine(obj)
					.then((res: any) => {
						const { code, data } = res
						if (code === '00000') {
							message.success('编辑保存产品线成功!')
							setEditingKey('')
							init({ page: 1, size: 10 })
						}
					})
					.catch((err: any) => {
						const { code, data } = err
						if (code === 'G2820') {
							setModalObj({ title: '编辑', type: 1, open: true, arr: data })
						}
						if (code === 'G2822') {
							setModalObj({ title: '编辑', type: 2, open: true, arr: data })
						}
						setLoading(false)
					})
			} else {
				let obj = {
					productLine: row?.productLine,
					categoryIdList: getIds(row?.categoryIdList)
				}
				addProductLine(obj)
					.then((res: any) => {
						const { code, data } = res
						if (code === '00000') {
							setEditingKey('')
							message.success('新增产品线成功!')
							init({ page: 1, size: 10 })
						}
					})
					.catch((err: any) => {
						const { code, data } = err
						if (code === 'G2820') {
							setModalObj({ title: '新增', type: 1, open: true, arr: data })
						}
						if (code === 'G2822') {
							setModalObj({ title: '新增', type: 2, open: true, arr: data })
						}
						setLoading(false)
					})
			}
		} catch (errInfo) {
			console.log('Validate Failed:', errInfo)
		}
	}
	const goCancel = (record: any) => {
		if (record.type == 1) {
			setTableData(tableData.filter((item: any) => item.id !== editingKey))
			setParams((res: any) => ({ ...res, size: params.size - 1 }))
		}
		setEditingKey('')
	}
	const goEdit = (record: Item) => {
		form.setFieldsValue({ ...record })
		setEditingKey(record.id)
	}
	const goDetail = (record: Item) => {
		setId(+record.id)
		setVisible(true)
	}
	const filterOptions = useMemo(() => {
		let newLineArr = lineArr.filter((i: { id: number }) => i.id != +editingKey)
		let lineIds = newLineArr.map((i: { productLine: string }) => i.productLine)
		if (lineOption) {
			return lineOption?.map((i: { value: string }) => ({
				...i,
				disabled: lineIds?.includes(i.value) || false
			}))
		}
	}, [lineArr, lineOption, editingKey])

	const formInputList = (lineOption: any) => {
		const formInputList: Schema = {
			productLine: {
				type: 'string',
				widget: 'select',
				title: '产品线',
				placeholder: '请选择产品线',
				props: {
					allowClear: true,
					options: lineOption
				}
			},
			creator: {
				type: 'string',
				title: '创建人',
				placeholder: '请输入创建人',
				max: 100,
				props: {
					allowClear: true
				}
			},
			updateTime: {
				title: '更新时间',
				type: 'array',
				widget: 'dateRange'
			}
		}
		return formInputList
	}

	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},

		{
			title: '操作',
			dataIndex: 'operation',
			width: 100,
			render: (text: string, record: any, index: number) => {
				const editable = isEditing(record)
				return editable ? (
					<Space>
						{record.type == 1 ? (
							<a onClick={() => goSave(record)}>新增</a>
						) : (
							<a onClick={() => goSave(record)}>保存</a>
						)}
						<a onClick={() => goCancel(record)}>取消</a>
					</Space>
				) : (
					<Space>
						<AuthWrapper permissionId="/system/product-line/look">
							<Typography.Link disabled={editingKey !== ''} onClick={() => goDetail(record)}>
								查看
							</Typography.Link>
						</AuthWrapper>
						<AuthWrapper permissionId="/system/product-line/edit">
							<Typography.Link disabled={editingKey !== ''} onClick={() => goEdit(record)}>
								编辑
							</Typography.Link>
						</AuthWrapper>
					</Space>
				)
			}
		},
		{
			title: '产品线',
			dataIndex: 'productLine',
			editable: true,
			inputType: 'select',
			width: 130,
			options: filterOptions,
			render: (text: string, record: any) => (
				<>{showStringByLength(lineOption?.find((i: any) => i.value == text)?.label, 12)} </>
			)
		},
		{
			title: '商品类目',
			dataIndex: 'categoryIdList',
			editable: true,
			inputType: 'cascader',
			// width: 550,
			options: treeData,
			render: (text: string, record: any) => (
				<>
					<OverLine overLine={1}>
						{record?.categoryList
							.map((i: any, index: number) => {
								return i.pathName
							})
							.join('，')}
					</OverLine>
				</>
			)
		},
		{
			width: 130,
			title: '创建人',
			dataIndex: 'createdBy',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			width: 130,
			title: '更新人',
			dataIndex: 'updatedBy',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			width: 180,
			title: '更新时间',
			dataIndex: 'updatedTime',
			render: (_: any, record: any) => (
				<>{record.updatedTime ? dayjs(record.updatedTime).format('YYYY-MM-DD HH:mm:ss') : null}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.updatedTime)
				const bTime = +new Date(b.updatedTime)
				return aTime - bTime
			}
		}
	]
	const mergedColumns = columns.map(col => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: Item) => ({
				record,
				dataIndex: col.dataIndex,
				title: col.title,
				inputType: col.inputType,
				name: col.title,
				options: col.options || [],
				editing: isEditing(record)
			})
		}
	})
	useEffect(() => {
		init({ page: 1, size: 10 })
		onGetTree()
		getDict()
	}, [])
	const getDict = async () => {
		const dict = await getDictInfo('commodity_product_line_value', false, void 0, false)
		setLineOption(dict)
	}
	const onGetTree = () => {
		getCategoryTreeOfProductLine()
			.then(({ data }) => {
				setTreeData(data)
			})
			.catch(() => {})
	}
	const init = (params: any, obj?: { page: number; size: number }) => {
		setLoading(true)
		const newParams = lodash.cloneDeep(params)
		if (newParams.updateTime) {
			newParams.updatedTimeFrom = dayjs(newParams.updateTime[0]).format('YYYY-MM-DD') + ' 00:00:00'
			newParams.updatedTimeTo = dayjs(newParams.updateTime[1]).format('YYYY-MM-DD') + ' 23:59:59'
			delete newParams.updateTime
		}
		ProductLineList({ ...newParams, ...obj })
			.then((res: any) => {
				const { code, data } = res
				const { records, total } = data
				if (code === '00000') {
					let lineArr: any = []
					records?.forEach((item: any) => {
						item.productLine = item.productLine + ''
						lineArr.push({ id: item.id, productLine: item.productLine })
						item.categoryIdList = item.categoryList?.map((i: any) => i.pathIdList)
					})
					setLineArr(lineArr)
					setTableData(records)
					setTotal(total)
					setLoading(false)
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const submit = (e: any) => {
		setEditingKey('')
		init(e, { page: 1, size: 10 })
	}
	const reset = () => {
		setEditingKey('')
		init({ page: 1, size: 10 })
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setParams((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	const onOk = () => {
		setModalObj({ open: false })
	}
	return (
		<div>
			{lineOption && (
				<HeadForm
					schema={formInputList(lineOption)}
					submit={(e: any) => {
						submit(e)
					}}
					reset={reset}
				></HeadForm>
			)}
			<Space direction="vertical" size="middle" style={{ display: 'flex' }}>
				<AuthWrapper permissionId="/system/product-line/add">
					<Button type="primary" htmlType="submit" disabled={editingKey !== ''} onClick={() => goAdd()}>
						<PlusOutlined />
						新增
					</Button>
				</AuthWrapper>
				<Form form={form} component={false}>
					<Table
						components={{
							body: {
								cell: EditableCell
							}
						}}
						columns={mergedColumns as any}
						loading={loading}
						rowKey={record => record.id}
						dataSource={tableData}
						pagination={{
							disabled: editingKey !== '',
							current: params.page,
							pageSize: params.size,
							total: total,
							showTotal: () => `共 ${total} 条`,
							pageSizeOptions: [10, 20, 30, 50, 100],
							onShowSizeChange: sizeChangeHandle,
							onChange: pageChangeHandler
						}}
					/>
				</Form>
			</Space>
			<Modal
				width={modalObj.type == 1 ? 360 : 720}
				onOk={onOk}
				onCancel={onOk}
				cancelButtonProps={{ style: { display: 'none' } }}
				{...modalObj}
				title={(modalObj.title == '新增' ? '新增' : '编辑保存') + '失败'}
			>
				<ScrollBar autoHide style={{ height: modalObj?.arr?.length > 0 ? '480px' : '100px' }}>
					<div>
						<p style={{ fontWeight: 'bold', marginLeft: '16px' }}> {`${modalObj.title}产品线`}</p>
						<p style={{ marginLeft: '16px' }}>
							{modalObj.type == 1
								? '此产品线已被配置'
								: '以下类目（或其子类目/父类目）已被其他产品线配置'}
						</p>
						<p style={{ color: 'red' }}>
							<ExclamationCircleOutlined style={{ marginRight: '2px' }} />
							<span>{(modalObj.title == '新增' ? '新增' : '编辑保存') + '失败，请检查！'}</span>
						</p>
						<div>
							{modalObj?.arr?.map((i: any, index: number) => (
								<span
									key={index}
									style={{
										display: 'inline-block',
										background: '#D9D7E4',
										marginRight: '12px',
										marginBottom: '12px',
										padding: '5px 8px'
									}}
								>
									{i.pathName}
								</span>
							))}
						</div>
					</div>
				</ScrollBar>
			</Modal>
			<Detail id={id} visible={visible} lineOption={lineOption} onClose={() => setVisible(false)} />
		</div>
	)
}
