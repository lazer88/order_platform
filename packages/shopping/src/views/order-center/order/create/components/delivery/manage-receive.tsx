import React, { useState, useRef, useEffect, useImperativeHandle } from '@shared/deps/react'
import { Select, Button, Input, Table, Space, Form, Typography, Switch, message, Cascader } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { checkIdCard, deepCopy, inputLimitedReg } from '@/utils/common'
import {
	createDelivery,
	createSelf,
	editDelivery,
	editSelf,
	getDeliveryList,
	getSelfList,
	setDefaultDelivery,
	setDefaultSelf
} from '@/api/send-out-goods/send-order/add'
import { StoreState } from '@/store'
import { useSelector } from 'react-redux'
import modules from './manage-receive.module.scss'
import { FormInstance } from '@shared/deps/form-render'
import OverLine from '@/components/overLine'
import { OptionType } from '@/store/features/counter'
import { getFourLevelAddress } from '@/api/request'
import { EditableCellProps, Item, config, getColumns } from './config'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
interface Props {
	type: 1 | 2 | 3 // 配送类型 1：小库，2：工地，3：自提，4：外仓，5：基地，6：外仓提货
	dict: Record<string, any>
	defaultSelect?: number
	manageRef?: any
	addons?: {
		dataPath: string
	} & FormInstance
	setIsTabEdit: any
	eyeShow: boolean
}
const myWhole: Record<string, string> = {}

const ManageReceive = (props: Props) => {

	const { type, dict, defaultSelect, manageRef, addons, eyeShow } = props

	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const [tableData, setTableData] = useSetState<{ data: Item[]; loading: boolean }>({ data: [], loading: false })
	const [editingKey, setEditingKey] = useState(0)
	const [form] = Form.useForm()
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [editAddress, setEditAddress] = useState<OptionType[] | undefined>([])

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
		const loadData = useMemoizedFn(async (selectedOptions: any) => {
			if (selectedOptions.length != 3) return
			const targetOption = selectedOptions[selectedOptions.length - 1]
			targetOption.loading = true
			let res: any = await getFourLevelAddress(targetOption.value)
			targetOption.loading = false
			targetOption.children = handleFourAddress(res.data)
			console.log(targetOption, addressOptions)
			setOptions([...addressOptions!])
		})
		const inputNode = <Input />
		const addressNode = (
			<Space.Compact>
				<Form.Item
					name={[dataIndex, 'address']}
					rules={[
						{
							required: true,
							message: '请输入地址!'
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
					<Cascader options={addressOptions} loadData={loadData} changeOnSelect style={{ width: '120px' }} />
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
		const nameRules = [
			{
				validator: async (_: any, value: string) => {

					if (value && inputLimitedReg(10).test(value)) {
						throw new Error('请输入中英文、标点符号、特殊符号')
					} else if (value?.length > 10) {
						throw new Error('最多10个字符')
					}
					return true
				}
			}
		]
		const phoneRules = [
			{
				validator: async (_: any, value: string) => {
					if (value && !inputLimitedReg(3).test(value)) {
						throw new Error('请输入正确的手机号码')
					}
				}
			}
		]
		const identRules = [
			{
				validator: async (_: any, value: string) => {
					if (value && !checkIdCard(value.toString())) {
						throw new Error('请输入正确的身份证号码')
					}
				}
			}
		]
		const carRules = [
			{
				validator: async (_: any, value: string) => {
					if (
						value &&
						!/^(([京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z](([0-9]{5}[DF])|([DF]([A-HJ-NP-Z0-9])[0-9]{4})))|([京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z][A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳使领]))$/.test(
							value
						)
					) {
						throw new Error('请输入正确的车牌号')
					}
				}
			}
		]

		return (
			<td {...restProps}>
				{editing ? (
					dataIndex == 'detailAddress' ? addressNode :
						<Form.Item
							name={dataIndex}
							style={{ margin: 0 }}
							rules={[
								...(dataIndex == 'name' ? nameRules : []),
								...(dataIndex == 'mobilePhone' ? phoneRules : []),
								...(dataIndex == 'idCardNumber' ? identRules : []),
								...(dataIndex == 'licensePlateNumber' ? carRules : [])
							]}
						>
							{inputNode}
						</Form.Item>
				) : (
					children
				)}
			</td>
		)
	}

	useEffect(() => {
		getDataSource()
	}, [type])

	useEffect(() => {
		if (defaultSelect) setSelectedRowKey([defaultSelect])
	}, [defaultSelect])

	const getDataSource = () => {
		setTableData({ loading: true })
		config[type]
			?.list({})
			.then(({ data }) => {
				setTableData({
					data: data?.map((val: Item) => ({
						...val,
						name: type == 1 ? val.consigneeName : val.name,
						storeName: type == 1 ? val.name : '',
						downtownName: type == 1 ? val?.areaName : val?.downtownName,
						downtownCode: type == 1 ? val.areaCode : val?.downtownCode,
						mobilePhone: type == 1 ? val.consigneePhoneNumber : val.mobilePhone,
						companyWarehouseCode: val.warehouseCode
					})),
					loading: false
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}
	const isEditing = (record: Item) => record.id === editingKey

	const onSave = (record: Item) => {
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
			name: rowFrom.name,
			mobilePhone: rowFrom.mobilePhone,
			isDefault: rowFrom.isDefault ? 1 : 0,
			...(type == 2
				? {
					idCardNumber: rowFrom?.idCardNumber,
					detailAddress: rowFrom.detailAddress?.details,
					provinceName: administrativeCode?.whole[rowFrom.detailAddress.address[0]],
					provinceCode: rowFrom.detailAddress.address[0],
					cityName: administrativeCode?.whole[rowFrom.detailAddress.address[1]],
					cityCode: rowFrom.detailAddress.address[1],
					downtownName: administrativeCode?.whole[rowFrom.detailAddress.address[2]],
					downtownCode: rowFrom.detailAddress.address[2],
					townName: myWhole[rowFrom.detailAddress.address[3]],
					townCode: rowFrom.detailAddress.address[3]
				}
				: {
					idCardNumber: rowFrom.idCardNumber,
					licensePlateNumber: rowFrom.licensePlateNumber
				})
		}
		type != 1 &&
			config[type]?.create(paramsCom).then(res => {
				message.success('创建成功')
				setEditingKey(0)
				getDataSource()
			})
	}

	//  修改保存
	const editData = async (record: Item) => {
		const rowFrom = await form.validateFields()

		let params = {
			id: record.id,
			name: rowFrom.name,
			mobilePhone: rowFrom.mobilePhone,
			isDefault: rowFrom.isDefault ? 1 : 0,
			...(type == 2
				? {
					idCardNumber: rowFrom?.idCardNumber,
					detailAddress: rowFrom.detailAddress?.details,
					provinceName: administrativeCode?.whole[rowFrom.detailAddress.address[0]],
					provinceCode: rowFrom.detailAddress.address[0],
					cityName: administrativeCode?.whole[rowFrom.detailAddress.address[1]],
					cityCode: rowFrom.detailAddress.address[1],
					downtownName: administrativeCode?.whole[rowFrom.detailAddress.address[2]],
					downtownCode: rowFrom.detailAddress.address[2],
					townName: myWhole[rowFrom.detailAddress.address[3]],
					townCode: rowFrom.detailAddress.address[3]
				}
				: {
					idCardNumber: rowFrom.idCardNumber,
					licensePlateNumber: rowFrom.licensePlateNumber
				})
		}
		type != 1 &&
			config[type]?.update(params).then(res => {
				message.success('编辑成功')
				setEditingKey(0)
				getDataSource()
			})
	}

	//  取消
	const onCancel = (record: Item) => {
		if (record.isNew) {
			//  如果是新增的数据，取消的时候删除这条数据
			let newTableData = JSON.parse(JSON.stringify(tableData.data))
			newTableData.splice(
				newTableData.findIndex((i: Item) => i.id == record.id),
				1
			)
			setTableData({ data: newTableData })
		}
		setEditingKey(0)
	}

	//  修改
	const onEdit = async (record: Item) => {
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
		})
		setEditingKey(record.id)
	}

	const onChangeDefault = (id: number) => {
		if (type == 3) {
			//  自提人
			setDefaultSelf({ id: id }).then((res: any) => {
				if (res.code == '00000') {
					message.success('设置成功')
					getDataSource()
				}
			})
		} else if (type == 2) {
			//  收货人
			setDefaultDelivery({ id: id }).then((res: any) => {
				if (res.code == '00000') {
					message.success('设置成功')
					getDataSource()
				}
			})
		}
	}
	const mergedColumns = getColumns({ type, isEditing, editingKey, onSave, onEdit, onChangeDefault, onCancel, eyeShow }).map(
		(col: any) => {
			col.align = 'center'
			if (!col.editable) {
				return col
			}
			return {
				...col,
				onCell: (record: Item) => ({
					record,
					dataIndex: col.dataIndex,
					title: col.title,
					options: col.options,
					align: 'center',
					editing: isEditing(record)
				})
			}
		}
	)
	// 添加表格
	const addTable = () => {
		let newRol: Item = {
			id: new Date().getTime(),
			name: '',
			mobilePhone: '',
			isNew: true,
			...(type != 3 ? { detailAddress: '', idCardNumber: '' } : { idCardNumber: '', licensePlateNumber: '' })
		}
		const newData = [...tableData.data]
		newData.push(newRol)
		setTableData({ data: newData })
		form.setFieldsValue({
			name: '',
			mobilePhone: '',
			isNew: true,
			...(type != 3 ? { detailAddress: '', idCardNumber: '' } : { idCardNumber: '', licensePlateNumber: '' })
		})
		setEditingKey(newRol.id)
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKey: React.Key[], selectedRows: Item[]) => {
			setSelectedRowKey(selectedRowKey)
			addons && addons?.setValues({ editDelivery: tableData.data.filter(i => i.id == selectedRowKey[0]) })
		}
	}

	useImperativeHandle(manageRef, () => ({
		chooseData: () => {
			const data = tableData.data.filter(i => i.id == selectedRowKey[0])
			return data
		},
		getEditingKey: () => {
			return editingKey
		}
	}))

	useEffect(() => {
		if (addons) {
			addons.setValues({ editingKey: editingKey })
		}
		props?.setIsTabEdit(editingKey ? true : false)
	}, [editingKey])

	return (
		<div className={modules.manage}>
			<Space>
				{type != 1 && (
					<Button type="primary" style={{ marginBottom: '16px' }} onClick={addTable} disabled={editingKey > 0}>
						+新增{type != 3 ? '收货' : '自提'}人信息
					</Button>
				)}

			</Space>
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
					pagination={false}
					rowSelection={{ type: 'radio', ...rowSelection }}
				></Table>
			</Form>
		</div>
	)
}

export default ManageReceive
