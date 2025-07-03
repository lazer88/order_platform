import { getItemListByCommodityId, shoppingCartAdd, userCustomizableCheck } from '@/api/detail'
import { useBoolean } from '@/hooks'
import { ExclamationCircleOutlined, MinusOutlined } from '@ant-design/icons'
import { PlusOutlined } from '@/assets/images/icons'
import {
	Button,
	Descriptions,
	Form,
	Input,
	InputNumber,
	message,
	Modal,
	Select,
	Space,
	Table,
	Typography,
	Radio
} from '@shared/deps/antd'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '../form-render'
import TitleBar from '../title-bar'
import { schema } from './const'
import { REG_EXP } from '@/const'
import { useDispatch } from 'react-redux'
import { setShoppingCartNum } from '@/store/features/counter'
import { editCustom, getCateNum, getCustomDetail } from '@/api/shopping-cart'
import { getOrderLineCustomized } from '@/api/order/detail'
import type { RadioChangeEvent } from '@shared/deps/antd'
import modules from './index.module.scss'

export interface Iprops {
	attribute?: string | number
	commodityId: number
	commodityKey?: string | number //购物车商品key
	commodityModel: string
	commodityCode: string
	open: boolean
	disable?: boolean
	onClose: Function
	num?: number
	type?: string
	customizedList?: any
	customizedFileList?: any
	isUserCustom: boolean
	isShoppingCart?: boolean
}
interface DataType {
	key: string
	type?: number
	name?: string
	nonstandardPointItemId?: number | string
	instruction?: string
	deliveryPeriod?: number
	detail?: string
	errorText?: string
	failType?: number
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	name: string
	inputType: 'input' | 'select'
	record: DataType[]
	index: number
	options: any
	children: React.ReactNode
}
export default function index(props: Iprops) {
	const {
		open,
		disable = false,
		attribute,
		commodityId,
		commodityKey,
		commodityModel,
		commodityCode,
		isUserCustom = false,
		isShoppingCart
	} = props
	const formRef = useRef<FormInstance>(null)
	const dispatch = useDispatch()
	const [form] = Form.useForm()
	const [editingKey, setEditingKey] = useState('')
	const isEditing = (record: DataType) => record.key === editingKey
	const [dotOption, setDotOption] = useState<any>([])
	const [tableData, setTableData] = useState<DataType[]>([])
	const [submitLoading, setSubmitLoading] = useBoolean(false)
	useEffect(() => {
		if (isShoppingCart) {
			userCustomizableCheck({ commodityId })
				.then((res: { data: boolean }) => {
					const { data } = res
					formRef.current?.setValues({ customizableCheck: !data })
				})
				.catch((err: { data: boolean }) => {
					console.log('err==>', err)
					const { data } = err
					formRef.current?.setValues({ customizableCheck: !data })
				})
		}
	}, [isShoppingCart])
	const TextNode = ({ value, style }: { value?: any; style?: any }) => <div style={style}>{value}</div>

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
		const getItemNode = (inputType: string, index: number) => {
			const obj: { [key: string]: JSX.Element } = {
				input: <Input placeholder="请输入" maxLength={500} />,
				select: (
					<Select
						placeholder="请选择"
						style={{ width: 250 }}
						options={options}
						fieldNames={{ value: 'nonstandardPointItemId', label: 'name' }}
						onChange={e => changeNodot(e)}
					/>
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
									message: inputType == 'input' ? `请输入${name}! ` : `请选择${name}!`
								},
								{
									required: true,
									validator: async (_: any, value: string) => {
										if (value && (!REG_EXP[7].test(value) || /\s+/g.test(value))) {
											throw new Error('请输入中英文、数字、标点符号、特殊符号')
										}
									}
								}
							]}
						>
							{getItemNode(inputType, index)}
						</Form.Item>
					</>
				) : (
					children
				)}
			</td>
		)
	}
	const changeNodot = (e: any) => {
		const newData = [...tableData]
		const row = dotOption?.find((item: any) => item.nonstandardPointItemId == e)
		const index = tableData?.findIndex((item: any) => editingKey === item.key)
		const item = newData[index]
		// item.errorText ? delete item.errorText : ''
		newData.splice(index, 1, {
			...item,
			...row
		})
		form.setFieldsValue(row)
		// setTableData([...newData])
	}
	const getDetail = () => {
		getCustomDetail({
			commodityId: props.commodityId,
			commodityKey: props.commodityKey
		}).then(res => {
			console.log(res.data, formRef)
			setTableData(
				res.data.customVOList.map((v: any) => {
					v.key = v.id
					v.errorText = v.finishedMessage
					return v
				})
			)
			formRef.current?.setValueByPath?.('tableContent', res.data.customVOList)
			formRef?.current?.setValueByPath?.('fileList', res.data.fileVOList)
			formRef?.current?.setValueByPath?.('userCustomizationContent', res.data.userCustomizationContent)
			formRef?.current?.setValueByPath?.('userCustomizationFlag', res.data.userCustomization)
			if (!res.data.userCustomization && res.data.customVOList) setDisabled(false)
			if (res.data.userCustomization) setDisabled(false)
		})
	}
	const getList = () => {
		getOrderLineCustomized(props.commodityId)
			.then((res: any) => {
				const { data } = res
				const { orderInfoLineCustomizedDTOS, orderInfoLineCustomizedFileDTOS } = data
				let tableArr = orderInfoLineCustomizedDTOS?.map(
					({
						id,
						name,
						instruction,
						deliveryPeriod,
						detail
					}: {
						id: number
						name: string
						instruction: string
						deliveryPeriod: number
						detail: string
					}) => ({ key: id, name, instruction, deliveryPeriod, detail })
				)
				let fileArr = orderInfoLineCustomizedFileDTOS?.map(
					({ id, fileUrl, fileName }: { id: number; fileUrl: string; fileName: string }) => ({
						id,
						name: fileName
					})
				)
				console.log('tableArr', tableArr)

				setTableData(tableArr)
				formRef.current?.setValueByPath?.('tableContent', tableArr)
				formRef?.current?.setValueByPath?.('fileList', fileArr)
			})
			.finally(() => {})
	}
	useEffect(() => {
		if (props.open) {
			props.commodityId && !props.disable && onGetItemListByCommodityId(+props.commodityId)

			if (props.type == 'edit' && props?.customizedFileList) {
				return getOrderDetailCus()
			}
			props.type == 'edit' && getDetail()
			props.disable && getList()
		}
	}, [props.open])
	const getOrderDetailCus = () => {
		console.log(props)
		setTableData(
			props.customizedList.map((v: any) => {
				v.key = v.id
				v.errorText = v.finishedMessage
				v.nonstandardPointItemId = v.commodityNonstandardPointItemId
				return v
			})
		)
		formRef.current?.setValueByPath?.('tableContent', props.customizedList)
		formRef?.current?.setValueByPath?.(
			'fileList',
			props.customizedFileList?.map((v: any) => ({
				id: v.id,
				name: v.fileName
			}))
		)
	}
	const onGetItemListByCommodityId = (id: number) => {
		getItemListByCommodityId(+id).then((res: any) => {
			const { data } = res
			let options = data?.nonstandardPointItemVOList.map(
				(i: { id: number; name: string; instruction: string; deliveryPeriod: number }) => {
					const obj = {
						nonstandardPointItemId: i.id,
						name: i.name,
						instruction: i.instruction,
						deliveryPeriod: i.deliveryPeriod
					}
					return obj
				}
			)
			setDotOption([...options])
		})
	}
	const columns = [
		{
			title: '序号',
			dataIndex: 'key',
			width: 70,
			render: (text: string, record: DataType, index: number) => (
				<>
					<Form.Item name="name" noStyle>
						<TextNode style={{ visibility: 'hidden', position: 'absolute' }}></TextNode>
					</Form.Item>
					{index + 1}
				</>
			)
		},
		...(!disable
			? [
					{
						title: '操作',
						dataIndex: 'operation',
						width: 100,
						render: (text: string, record: DataType, index: number) => {
							const editable = isEditing(record)
							return editable ? (
								<Space>
									<a onClick={() => goSave(record)}>{record.type == 1 ? '新增' : '保存'}</a>
									<a onClick={() => goCancel(record)}>取消</a>
								</Space>
							) : (
								<Space>
									<Typography.Link disabled={editingKey !== ''} onClick={() => goEdit(record)}>
										编辑
									</Typography.Link>
									<Typography.Link disabled={editingKey !== ''} onClick={() => goDel(record)}>
										删除
									</Typography.Link>
								</Space>
							)
						}
					}
			  ]
			: []),
		...(!disable
			? [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								非标点
							</>
						),
						name: '非标点',
						width: 250,
						dataIndex: 'nonstandardPointItemId',
						inputType: 'select',
						editable: true,
						options: dotOption,
						render: (text: number, record: DataType) => (
							<>
								<div>
									{record.name || dotOption?.find((i: any) => i.nonstandardPointItemId == text)?.name}
								</div>
								{record?.errorText && (
									<div style={{ color: 'red' }}>
										<ExclamationCircleOutlined />
										{record?.errorText}
									</div>
								)}
							</>
						)
					}
			  ]
			: [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								非标点
							</>
						),
						name: '非标点',
						width: 250,
						dataIndex: 'name'
					}
			  ]),
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					非标点说明
				</>
			),
			name: '非标点说明',
			inputType: 'text',
			editable: true,
			width: 300,
			dataIndex: 'instruction'
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					供货期
				</>
			),
			name: '供货期',
			width: 150,
			inputType: 'text',
			editable: true,
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: DataType) => <>{text || text == 0 ? `${text}天` : ''}</>
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					详细描述
				</>
			),
			name: '详细描述',
			width: 300,
			dataIndex: 'detail',
			inputType: 'input',
			editable: true
		}
	]
	const mergedColumns = columns.map(col => {
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: DataType) => ({
				record,
				dataIndex: col.dataIndex,
				name: col.name,
				inputType: col.inputType,
				options: col.options,
				editing: isEditing(record)
			})
		}
	})
	const addTable = () => {
		form.resetFields()
		const newData: DataType = {
			key: new Date().getTime() + '',
			type: 1
		}
		setTableData([...tableData, newData])
		setEditingKey(newData.key)
	}
	const goSave = async (record: DataType) => {
		try {
			const row = (await form.validateFields()) as DataType
			const newData = [...tableData]
			const index = tableData.findIndex((item: any) => +record.key === +item.key)
			if (index > -1) {
				const item = newData[index]
				item.type = 2
				item.name = ''
				item.errorText = ''
				newData.splice(index, 1, {
					...item,
					...row
				})
				setEditingKey('')
				setTableData([...newData])
			}
			formRef.current?.setValueByPath?.('tableContent', newData)
			setDisabled(false)
		} catch (errInfo) {
			console.log('Validate Failed:', errInfo)
		}
	}
	const goCancel = (record: DataType) => {
		if (record?.type != 1) {
			if (editingKey == record.key) {
				setEditingKey('')
			}
		} else {
			if (editingKey == record.key) {
				setEditingKey('')
			}
			let newData = tableData.filter((item: DataType) => item.key != record.key)
			setTableData(newData)
		}
		form.resetFields()
	}
	const goEdit = (record: DataType) => {
		form.setFieldsValue({ ...record, ...(record.errorText ? { nonstandardPointItemId: undefined } : {}) })
		setEditingKey(record.key)
	}
	const goDel = (record: DataType) => {
		if (editingKey == record.key) {
			setEditingKey('')
		}
		let newData = tableData.filter((item: DataType) => item.key != record.key)
		setTableData(newData)
		if (!newData.length) setDisabled(true)
	}
	const editTable = () => (
		<Form form={form} component={false}>
			<Table
				components={{
					body: {
						cell: EditableCell
					}
				}}
				columns={mergedColumns as any}
				dataSource={tableData}
				rowKey={(record: any) => record.key}
				pagination={false}
			/>
		</Form>
	)
	useEffect(() => {
		formRef.current?.setValues({ userCustomizationFlag: isUserCustom })
	}, [open, isUserCustom])
	const customerRadio = (props: any) => {
		const { onChange, value } = props
		const handleChange = (val: boolean) => {
			const tableLen = tableData?.length
			console.log('val', val)
			if (val) {
				setDisabled(false)
			} else {
				setDisabled((!!editingKey && editingKey !== '') || tableLen == 0)
			}
			onChange(val)
		}
		return (
			<>
				<div className="customized-radio">自定义</div>
				<Radio.Group
					value={value}
					defaultValue={isUserCustom || false}
					onChange={(e: RadioChangeEvent) => {
						handleChange(e.target.value)
					}}
				>
					<Radio value={true}>是</Radio>
					<Radio value={false}>否</Radio>
				</Radio.Group>
			</>
		)
	}
	const titleBar = (props: any) => <TitleBar {...props} />
	const button = (props: any) => (
		<Button type="primary" disabled={!!editingKey} onClick={addTable}>
			<PlusOutlined />
			{props.label}
		</Button>
	)
	const content = () => {
		const obj = [
			{ label: '型号', value: commodityModel },
			{ label: '编码', value: commodityCode }
		]
		return (
			<Descriptions style={{ width: '80%', margin: 'auto', marginBottom: '48px' }}>
				{obj.map((i: any) => {
					return (
						<Descriptions.Item
							key={i.label}
                            label={i.label}
                            styles={{
                                label: { color: '#9d9d9d', fontWeight: 'bold' },
                            }}
						>
							{i.value}
						</Descriptions.Item>
					)
				})}
			</Descriptions>
		)
	}
	// 关闭抽屉
	const onCloseDrawer = (datas?: any) => {
		formRef.current?.resetFields()
		setEditingKey('')
		setTableData([])
		setNumber(1)
		props.onClose(datas)
	}
	// 提交信息
	const onSubmit = () => {
		let datas = formRef.current?.getValues()
		if (datas.tableContent) {
			datas.tableContent?.forEach((i: any) => {
				delete i.key
				delete i.type
			})
		}
		datas.fileList?.forEach((i: any) => {
			i.ossUrl = i.src
			let suffix = i.name.slice(i.name.lastIndexOf('.') + 1)
			if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(suffix)) {
				i.type = 1
			} else {
				i.type = 2
			}
		})
		if (props.type == 'edit' && props?.customizedList) {
			console.log('保存', datas)
			onCloseDrawer(datas)
			return
		}
		formRef.current
			?.validateFields()
			.then(() => {
				setSubmitLoading.on()
				let obj = {
					attribute,
					commodityCustomType: 2, //shopping_cart_commodity_custom_type 定制
					commodityId,
					commodityKey: commodityKey || null,
					num: number,
					customRequirementsDTOList: datas.userCustomizationFlag ? [] : tableData ? tableData : [],
					userCustomizationFlag: datas.userCustomizationFlag ? datas.userCustomizationFlag : false,
					userCustomizationContent: datas.userCustomizationContent ? datas.userCustomizationContent : '',
					fileDTOList: datas.fileList,
					commodityPriceType: 1
				}

				if (props.type == 'edit') {
					editCustom(obj)
						.then(res => {
							const { failInfoList, resultFlag } = res.data
							if (resultFlag) {
								message.success('编辑保存定制要求成功')
								onCloseDrawer()
							} else {
								if (failInfoList?.length > 0) {
									showResultErr(failInfoList)
								}
							}
						})
						.finally(() => {
							setSubmitLoading.off()
						})
				} else {
					shoppingCartAdd(obj)
						.then((res: any) => {
							const { data } = res
							const { failInfoList, resultFlag } = data
							if (resultFlag) {
								message.success('已成功加入购物车')
								getCateNum().then((res: { data: any }) => {
									dispatch(setShoppingCartNum(res.data.total))
								})
								onCloseDrawer()
							} else {
								if (failInfoList?.length > 0) {
									showResultErr(failInfoList)
								}
							}
						})
						.finally(() => {
							setSubmitLoading.off()
						})
				}
			})
			.catch(() => {})
	}

	const showResultErr = (failInfoList: object[]) => {
		tableData?.forEach((item: any) => {
			failInfoList.forEach((i: any) => {
				if (item.nonstandardPointItemId == i.nonstandardPointItemId) {
					item.errorText = i.finishedMessage
					item.failType = i.failType
				}
			})
		})
		onGetItemListByCommodityId(+props.commodityId)
		setTableData([...tableData])
	}

	const [number, setNumber] = useState<number>(props.num || 1)
	const handleIncrease = () => {
		number < 99999 && setNumber(+number + 1)
	}
	const handleDecrease = () => {
		number > 1 && setNumber(+number - 1)
	}
	const [disabled, setDisabled] = useState<boolean>(!isUserCustom)
	const footerConf = [
		!disable ? (
			<>
				{props.type != 'edit' && (
					<span>
						选择数量
						<Button type="text" onClick={handleDecrease}>
							<MinusOutlined />
						</Button>
						<InputNumber
							value={number}
							min={0}
							max={99999}
							controls={false}
							onChange={value => value && setNumber(value)}
						/>
						<Button type="text" onClick={handleIncrease}>
							<PlusOutlined />
						</Button>
					</span>
				)}

				<Button key="back" onClick={onCloseDrawer}>
					取消
				</Button>
				<Button key="submit" type="primary" disabled={disabled} loading={submitLoading} onClick={onSubmit}>
					{props.type == 'edit' ? '保存' : '加购'}
				</Button>
			</>
		) : (
			<Button key="back" onClick={onCloseDrawer}>
				关闭
			</Button>
		)
	]
	return (
		<>
			<Modal
				width={1200}
				title={'定制要求'}
				open={open}
				maskClosable={false}
				onCancel={onCloseDrawer}
				footer={footerConf}
			>
				<div className={modules['customer']}>
					<FormRender
						ref={formRef}
						colon={false}
						schema={schema(disable)}
						widgets={{ titleBar, content, button, editTable, customerRadio }}
					/>
				</div>
			</Modal>
		</>
	)
}
