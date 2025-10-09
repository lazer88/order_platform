import {
	Button,
	Cascader,
	Form,
	Input,
	Modal,
	Select,
	Space,
	Switch,
	Table,
	Typography,
	message
} from '@shared/deps/antd'
import { TypeDeliveryType, ISelfReceiveTable } from '../interface'
import { BthName, columnsConfig } from '../config'
import { useEffect, useState } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { OptionType } from '@/store/features/counter'
import { EditableCellProps } from './interface'
import { StoreState } from '@/store'
import { useSelector } from 'react-redux'
import { checkIdCard, deepCopy, inputLimitedReg, showStringByLength } from '@/utils/common'
import { getFourLevelAddress } from '@/api/request'
import { ColumnsType } from '@shared/deps/antd'
import { dict } from '../../../config'
import { getRules } from './config'
import {
	createDelivery,
	createSelf,
	editDelivery,
	editSelf,
	getDeliveryList,
	getSalesCompanyWarehouseList,
	getSelfList,
	setDefaultDelivery,
	setDefaultSelf
} from '@/api/send-out-goods/send-order/add'
import { useEye } from '../use-eye'

interface Props {
	deliveryType: TypeDeliveryType
	open: boolean
	onClose: () => void
	selectedId: number
	onConfirm: (data: ISelfReceiveTable[]) => void
}
const myWhole: Record<string, string> = {}

const SelfReceiveModal = (props: Props) => {
	const { deliveryType, open, onClose, selectedId, onConfirm } = props
	const [form] = Form.useForm()
	const [editingKey, setEditingKey] = useState(0)
	const [tableData, setTableData] = useSetState<{ data: ISelfReceiveTable[]; loading: boolean }>({
		data: [],
		loading: false
	})
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const [editAddress, setEditAddress] = useState<OptionType[] | undefined>([])
	const isEditing = (record: ISelfReceiveTable) => record.id === editingKey
    const [eyeOpen, EyeWrapper] = useEye()

	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		record,
		index,
		children,
		options,
		title,
		...restProps
	}) => {
		const [addressOptions, setOptions] = useState<Partial<OptionType>[]>()
		const handling = (arr?: Partial<OptionType>[]) => {
			return arr?.map(e => {
				const obj: Partial<OptionType> = {
					...e
				}
				if (!obj.children) {
					obj.isLeaf = false
				}
				const children = handling(e.children)
				children && (obj.children = children)

				return obj
			})
		}
		useEffect(() => {
			if (!addressOptions?.length && addressOptions !== undefined) return
			setOptions(handling(administrativeCode?.options))
		}, [])
		useEffect(() => {
			if (!editAddress?.length) return
			setOptions(handling(editAddress))
		}, [editAddress])
		const handleFourAddress = (arr: { code: number; name: string; parentCode: number }[]) => {
			const newArr = arr.map(v => {
				myWhole[v.code] = v.name
				return {
					label: v.name,
					value: v.code,
					parentCode: v.parentCode
				}
			})
			return newArr
		}
		const loadData = async (selectedOptions: any) => {
			if (selectedOptions.length != 3) return
			const targetOption = selectedOptions[selectedOptions.length - 1]
			targetOption.loading = true
			let res: any = await getFourLevelAddress(targetOption.value)
			targetOption.loading = false
			targetOption.children = handleFourAddress(res.data)
			setOptions([...addressOptions!])
		}
		const inputNode = <Input />
		// const selectNode = <Select options={options} />
		const addressNode = (
			<Space.Compact>
				<Form.Item
					name={[dataIndex, 'address']}
					rules={[
						{
							required: true,
							message: '请选择地址!'
						},
						{
							validator: async (_: any, value: string) => {
								if (value && value.length < 4) {
									throw new Error('请选择完整地址')
								}
								return true
							}
						}
					]}
				>
					<Cascader options={addressOptions} loadData={loadData} style={{ width: '120px' }} />
				</Form.Item>
				<Form.Item
					name={[dataIndex, 'details']}
					rules={[
						{
							required: true,
							message: '请输入地址!'
						},
						{
							validator: async (_: any, value: string) => {
								if (value && inputLimitedReg(7).test(value)) {
									throw new Error('请输入中英文数字、标点符号、特殊符号')
								}
								return true
							}
						}
					]}
				>
					<Input maxLength={100} />
				</Form.Item>
			</Space.Compact>
		)

		return (
			<td {...restProps}>
				{editing ? (
					<>
						{dataIndex == 'detailAddress' ? (
							addressNode
						) : (
							<Form.Item name={dataIndex} style={{ margin: 0 }} rules={getRules(dataIndex, title || '')}>
								{inputNode}
							</Form.Item>
						)}
					</>
				) : (
					children
				)}
			</td>
		)
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKey: React.Key[]) => {
			setSelectedRowKey(selectedRowKey)
		},
		getCheckboxProps: () => ({
			disabled: editingKey !== 0
		})
	}

	useEffect(() => {
		if (selectedId) setSelectedRowKey([selectedId])
	}, [selectedId])

	const onSave = (record: ISelfReceiveTable) => {
		// setEditingKey(0)
		if (record.isNew) {
			createData() //  创建
		} else {
			editData(record) //   编辑
		}
	}

	//  新建保存
	const createData = async () => {
		const rowFrom = await form.validateFields()
		const paramsCom = {
			name: rowFrom.consigneeName,
			mobilePhone: rowFrom.consigneePhoneNumber,
			isDefault: rowFrom.isDefault ? 1 : 0
		}
		const params = ['3', '6'].includes(deliveryType)
			? {
					...paramsCom,
					idCardNumber: rowFrom.idCardNumber,
					licensePlateNumber: rowFrom.licensePlateNumber
			  }
			: {
					...paramsCom,
					detailAddress: rowFrom.detailAddress?.details,
					// addressType: rowFrom.addressType,
					provinceName: administrativeCode?.whole[rowFrom.detailAddress.address[0]],
					provinceCode: rowFrom.detailAddress.address[0],
					cityName: administrativeCode?.whole[rowFrom.detailAddress.address[1]],
					cityCode: rowFrom.detailAddress.address[1],
					downtownName: administrativeCode?.whole[rowFrom.detailAddress.address[2]],
					downtownCode: rowFrom.detailAddress.address[2],
					townName: myWhole[rowFrom.detailAddress.address[3]],
					townCode: rowFrom.detailAddress.address[3],
					idCardNumber: deliveryType === '2' ? rowFrom.idCardNumber : undefined
			  }
		if (['3', '6'].includes(deliveryType)) {
			createSelf(params).then((res: any) => {
				message.success('创建成功')
				setEditingKey(0)
				getDataSource()
			})
		} else {
			createDelivery(params).then((res: any) => {
				message.success('创建成功')
				setEditingKey(0)
				getDataSource()
			})
		}
	}

	//  修改保存
	const editData = async (record: ISelfReceiveTable) => {
		const rowFrom = await form.validateFields()
		const paramsCom = {
			id: record.id,
			name: rowFrom.consigneeName,
			mobilePhone: rowFrom.consigneePhoneNumber,
			isDefault: rowFrom.isDefault ? 1 : 0
		}
		const params = ['3', '6'].includes(deliveryType)
			? {
					...paramsCom, //  自提
					idCardNumber: rowFrom.idCardNumber,
					licensePlateNumber: rowFrom.licensePlateNumber
			  }
			: {
					...paramsCom,
					detailAddress: rowFrom.detailAddress?.details,
					// addressType: rowFrom.addressType,
					provinceName: administrativeCode?.whole[rowFrom.detailAddress.address[0]],
					provinceCode: rowFrom.detailAddress.address[0],
					cityName: administrativeCode?.whole[rowFrom.detailAddress.address[1]],
					cityCode: rowFrom.detailAddress.address[1],
					downtownName: administrativeCode?.whole[rowFrom.detailAddress.address[2]],
					downtownCode: rowFrom.detailAddress.address[2],
					townName: myWhole[rowFrom.detailAddress.address[3]],
					townCode: rowFrom.detailAddress.address[3],
					idCardNumber: rowFrom.idCardNumber
			  }
		// return
		setTableData({ loading: true })
		if (['3', '6'].includes(deliveryType)) {
			editSelf(params)
				.then((res: any) => {
					message.success('编辑成功')
					setEditingKey(0)
					getDataSource()
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		} else {
			editDelivery(params)
				.then((res: any) => {
					message.success('编辑成功')
					setEditingKey(0)
					getDataSource()
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		}
	}

	//  取消
	const onCancel = (record: ISelfReceiveTable) => {
		if (record.isNew) {
			//  如果是新增的数据，取消的时候删除这条数据
			let newTableData = JSON.parse(JSON.stringify(tableData.data))
			newTableData.splice(
				newTableData.findIndex((i: ISelfReceiveTable) => i.id == record.id),
				1
			)
			setTableData({ data: newTableData })
		}
		setEditingKey(0)
		form.resetFields()
		// addons?.setValues({ editingKey: 0 })
	}

	//  修改
	const onEdit = async (record: ISelfReceiveTable) => {
		if (record?.townCode || record.downtownCode) {
			let res: any = await getFourLevelAddress(record.downtownCode!)
			let options: OptionType[] | undefined = deepCopy(administrativeCode?.options)
			const newArr = res.data.map((v: { code: string | number; name: string; parentCode: any }) => {
				myWhole[v.code] = v.name
				return {
					label: v.name,
					value: v.code,
					parentCode: v.parentCode,
					children: []
				}
			})
			let newOptions = options?.map(v => {
				if (v.value == record?.provinceCode) {
					v.children?.map(e => {
						if (e.value == record?.cityCode) {
							e.children?.map(val => {
								if (val.value == record?.downtownCode) {
									val.children = newArr
								}
								return val
							})
						}
						return e
					})
				}
				return v
			})
			setEditAddress(newOptions)
		}
		form.setFieldsValue({
			...record,
			detailAddress: {
				address: record?.townCode
					? [record.provinceCode, record.cityCode, record.downtownCode, record?.townCode]
					: [record.provinceCode, record.cityCode, record.downtownCode],
				details: record.detailAddress
			}
			// addressType: `${record.addressType}`
		})
		setEditingKey(record.id)
		// addons?.setValues({ editingKey: record.id })
	}

	const onChangeDefault = (id: number) => {
		if (['3', '6'].includes(deliveryType)) {
			setTableData({ loading: true })
			setDefaultSelf({ id: id })
				.then((res: any) => {
					message.success('设置成功')
					getDataSource()
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		} else {
			setTableData({ loading: true })
			setDefaultDelivery({ id: id })
				.then((res: any) => {
					message.success('设置成功')
					getDataSource()
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		}
	}

	const columns = [
		{
			title: '序号',
			width: 80,
			render: (text: string, record: ISelfReceiveTable, index: number) => <>{index + 1}</>
		},
		...(deliveryType !== '1'
			? [
					{
						title: '操作',
						render: (text: string, record: ISelfReceiveTable) => {
							const editable = isEditing(record)
							return (
								<Space>
									{editable ? (
										<>
											<Typography.Link onClick={() => onSave(record)}>保存</Typography.Link>
											<Typography.Link onClick={() => onCancel(record)}>取消</Typography.Link>
											<Form.Item name="isDefault" initialValue={false}>
												<Switch checkedChildren="已默认" unCheckedChildren="非默认"></Switch>
											</Form.Item>
										</>
									) : (
										<>
											<Typography.Link onClick={() => onEdit(record)} disabled={editingKey !== 0}>
												修改
											</Typography.Link>
											<Switch
												checkedChildren="已默认"
												unCheckedChildren="非默认"
												checked={record.isDefault == 1}
												onChange={() => onChangeDefault(record.id)}
												disabled={editingKey !== 0}
											></Switch>
										</>
									)}
								</Space>
							)
						}
					}
			  ]
			: []),
		// {
		// 	title: '姓名',
		// 	dataIndex: 'name',
		// 	editable: true,
		// 	render: (text: string) => <>{showStringByLength(text, 5)}</>
		// },
		// {
		// 	title: '电话',
		// 	dataIndex: 'mobilePhone',
		// 	editable: true,
		// 	render: (text: string) => <span>{text.slice(0, 3) + '****' + text.slice(7)}</span>
		// },
		// ...(!['3', '6'].includes(deliveryType)
		// 	? [
		// 			{
		// 				title: '详细地址',
		// 				dataIndex: 'detailAddress',
		// 				editable: true,
		// 				render: (text: string, record: ISelfReceiveTable, index: number) => (
		// 					<>{`${record.provinceName}${record.cityName}${record.downtownName}${record?.townName}****`}</>
		// 				)
		// 			}
		// 	  ]
		// 	: [
		// 			{
		// 				title: '身份证号码',
		// 				dataIndex: 'idCardNumber',
		// 				editable: true,
		// 				render: (text: string) => <span>{text?.slice(0, 6) + '****' + text?.slice(15)}</span>
		// 			},
		// 			{
		// 				title: '车牌号',
		// 				dataIndex: 'licensePlateNumber',
		// 				editable: true,
		// 				render: (text: string) => (
		// 					<span>
		// 						{text?.slice(0, 2) + '****' + (text?.length == 8 ? text?.slice(6) : text?.slice(5))}
		// 					</span>
		// 				)
		// 			}
		// 	  ])
		...columnsConfig(deliveryType, eyeOpen),
	]

	const mergedColumns = columns.map((col: any) => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: ISelfReceiveTable) => ({
				record,
				dataIndex: col.dataIndex,
				title: col.title,
				options: col.options,
				// align: 'center',
				editing: isEditing(record)
			})
		}
	})

	// 添加表格
	const addTable = () => {
		let newRol: ISelfReceiveTable = {
			id: new Date().getTime(),
			consigneeName: '',
			consigneePhoneNumber: '',
			isNew: true,
			...(!['3', '6'].includes(deliveryType)
				? { detailAddress: '' }
				: { idCardNumber: '', licensePlateNumber: '' })
		}
		const newData = [...tableData.data]
		newData.push(newRol)
		form.setFieldsValue(newRol)
		setTableData({ data: newData })
		setEditingKey(newRol.id)
	}

	const closeModal = () => {
		form.resetFields()
		onClose()
		setEditingKey(0)
	}

	useEffect(() => {
		if (open) getDataSource()
	}, [open])

	const getDataSource = () => {
		//  1-小库，2-工地，3-自提，4-外仓，5-基地，6-外仓提货
		switch (deliveryType) {
			case '1':
				getSales()
				break
			case '2':
				getReceive()
				break
			case '3':
				getSelf()
				break
			case '6':
				getSelf()
				break
			default:
				break
		}
	}

	//  获取自提人数据
	const getSelf = () => {
		setTableData({ loading: true })
		getSelfList({})
			.then(({ data }) => {
				//  与提交发货单时的字段名称不同，需要转换
				const tableData = data.map((i: { name: string; mobilePhone: string }) => {
					return { ...i, consigneeName: i.name, consigneePhoneNumber: i.mobilePhone }
				})
				setTableData({ data: tableData })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	//  获取收货人数据
	const getReceive = () => {
		setTableData({ loading: true })
		getDeliveryList({})
			.then(({ data }) => {
				//  与提交发货单时的字段名称不同，需要转换
				const tableData = data.map((i: { name: string; mobilePhone: string }) => {
					return { ...i, consigneeName: i.name, consigneePhoneNumber: i.mobilePhone }
				})
				console.log(tableData)
				setTableData({ data: tableData })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	//  查询销司小库配置数据
	const getSales = () => {
		setTableData({ loading: true })
		getSalesCompanyWarehouseList({})
			.then(({ data }) => {
				setTableData({ data: data })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	const onOk = () => {
		const chooseData = tableData.data.filter(i => selectedRowKey.includes(i.id))
		if (['2', '3', '6'].includes(deliveryType) && chooseData.some(i => !i.idCardNumber))
			return message.error('身份证号码为空，请先补充后再选择')
		onConfirm(chooseData)
		closeModal()
	}

	return (
		<Modal
			title={BthName[deliveryType]}
			open={open}
			width={1400}
			onCancel={closeModal}
			okButtonProps={{ disabled: editingKey !== 0 }}
			onOk={onOk}
		>
			<div>
				{deliveryType !== '1' && (
					<Button
						type="primary"
						style={{ marginBottom: '16px' }}
						onClick={addTable}
						disabled={editingKey > 0}
					>
						+新增{['3', '6'].includes(deliveryType) ? '自提' : '收货'}人信息
					</Button>
				)}
                {EyeWrapper}
				<Form form={form}>
					<Table
						columns={mergedColumns}
						loading={tableData.loading}
						dataSource={tableData.data}
						rowKey="id"
						components={{
							body: {
								cell: EditableCell
							}
						}}
						scroll={{ y: 500 }}
						pagination={false}
						rowSelection={{ type: 'radio', ...rowSelection }}
					></Table>
				</Form>
			</div>
		</Modal>
	)
}

export default SelfReceiveModal
