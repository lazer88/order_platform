import { getItemListByCommodityId, shoppingCartAdd } from '@/api/detail'
import { useBoolean } from '@/hooks'
import { getDictDetails } from '@/utils/common'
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
	Typography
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
	userCustomizationFlag?: boolean //可自定义定制
	commodityPriceType?: number
	commodityPriceId?: number
	userCustomizationContent?: string //可自定义定制内容
	unUsePost?: boolean // 如果是不用当前组件更新定制信息，传true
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
		userCustomizationFlag = false,
		attribute,
		commodityId,
		commodityKey,
		commodityModel,
		commodityCode,
		commodityPriceType,
		commodityPriceId
	} = props
	console.log(props)

	const formRef = useRef<FormInstance>(null)
	const dispatch = useDispatch()
	const [form] = Form.useForm()
	const [editingKey, setEditingKey] = useState('')
	const isEditing = (record: DataType) => record.key === editingKey
	const [commodityCustomType, setCommodityCustomType] = useState<string | null>(null)
	const [dotOption, setDotOption] = useState<any>([])
	const [showCusFlag, setShowCusFlag] = useState<any>(false)
	const [tableData, setTableData] = useState<DataType[]>([])
	const [submitDisabled, setSubmitDisabled] = useBoolean(false)
	const [submitLoading, setSubmitLoading] = useBoolean(false)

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
			console.log(res, formRef)
			setTableData(
				res.data.customVOList.map((v: any) => {
					v.key = v.id
					v.errorText = v.finishedMessage
					return v
				})
			)
			formRef.current?.setValueByPath?.('tableContent', res.data.customVOList)
			formRef?.current?.setValueByPath?.('fileList', res.data.fileVOList)
			// formRef?.current?.setValueByPath?.('userCustomizationFlag', +res.data.userCustomizationFlag)
			// formRef?.current?.setValueByPath?.('userCustomizationContent', res.data.userCustomizationContent)
		})
	}
	const getList = () => {
		getOrderLineCustomized(props.commodityId)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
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
					// formRef?.current?.setValueByPath?.('userCustomizationFlag', +res.data.userCustomizationFlag)
					// formRef?.current?.setValueByPath?.('userCustomizationContent', res.data.userCustomizationContent)
				}
			})
			.finally(() => {})
	}
	useEffect(() => {
		console.log(props)

		if (props.open) {
			props.commodityId && !props.disable && onGetItemListByCommodityId(+props.commodityId)

			if (props.type == 'edit' && props?.customizedFileList) {
				return getOrderDetailCus()
			}
			props.type == 'edit' && getDetail()
			props.disable && getList()
			formRef.current?.setValueByPath?.('userCustomizationFlag', 0)
			setSubmitDisabled.on()
		}
	}, [props.open])
	const watch = {
		userCustomizationFlag: (value: number) => {
			console.log(value)

			const hasNonstandardPointItemId = tableData.some(item => item?.nonstandardPointItemId)

			console.log(value, tableData, hasNonstandardPointItemId)

			if ((value === 1 && showCusFlag) || (!value && hasNonstandardPointItemId)) {
				setSubmitDisabled.off()
			} else {
				setSubmitDisabled.on()
			}
		}
	}
	const getOrderDetailCus = () => {
		console.log(props)
		setTableData(
			props?.customizedList?.map((v: any, index: number) => {
				v.key = v.id || index + 1
				v.errorText = v.finishedMessage
				v.nonstandardPointItemId = v.commodityNonstandardPointItemId || v.nonstandardPointItemId
				return v
			})
		)
		formRef.current?.setValueByPath?.('tableContent', props.customizedList)
		formRef?.current?.setValueByPath?.(
			'fileList',
			props.customizedFileList?.map((v: any) => ({
				...v,
				id: v.id,
				name: v?.fileName || v?.name
			}))
		)
		formRef?.current?.setValueByPath?.(
			'userCustomizationFlag',
			props?.userCustomizationFlag ? +props.userCustomizationFlag : 0
		)
		formRef?.current?.setValueByPath?.('userCustomizationContent', props.userCustomizationContent)
		setSubmitDisabled.off()
	}
	const onGetItemListByCommodityId = (id: number) => {
		getItemListByCommodityId(+id).then((res: any) => {
			const { code, data } = res
			console.log('获取商品定制点信息', data)

			if (code === '00000') {
				let options = data?.nonstandardPointItemVOList?.map(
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
				setShowCusFlag(data.isUserCustomization ? true : false)
				setDotOption([...options])
			}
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
						width: 110,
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
			setSubmitDisabled.off()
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
		setSubmitDisabled.off()
	}
	const goEdit = (record: DataType) => {
		form.setFieldsValue({ ...record, ...(record.errorText ? { nonstandardPointItemId: undefined } : {}) })
		setEditingKey(record.key)
		setSubmitDisabled.on()
	}
	const goDel = (record: DataType) => {
		console.log('record', record, 'editingKey', editingKey)

		if (editingKey == record.key) {
			setEditingKey('')
		}
		let newData = tableData.filter((item: DataType) => item.key != record.key)
		setTableData(newData)
		formRef.current?.setValueByPath?.('tableContent', newData)
		if (!newData.length) setSubmitDisabled.on()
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
								label: { color: '#9d9d9d', fontWeight: 'bold' }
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
		console.log('props', props)
		let datas = formRef.current?.getValues()
		datas.tableContent?.forEach((i: any) => {
			delete i.key
			delete i.type
		})
		datas.fileList?.map((i: any) => {
			i.ossUrl = i.src
			let suffix = i.name.slice(i.name.lastIndexOf('.') + 1)
			if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(suffix)) {
				i.type = 1
			} else {
				i.type = 2
			}
			return i
		})
		if (props.type == 'edit' && props?.unUsePost) {
			formRef.current?.validateFields().then(res => {
				console.log('保存', datas, res)
				res.tableContent?.forEach((i: any) => {
					delete i.key
					delete i.type
				})
				onCloseDrawer({ ...datas, tableContent: res?.tableContent })
			})
			return
		}
		formRef.current
			?.validateFields()
			.then(() => {
				setSubmitLoading.on()
				let obj = {
					attribute,
					commodityCustomType: 2, //shopping_cart_commodity_custom_type 定制
					commodityPriceType,
					...(commodityPriceType === 3 ? { commodityPriceId: commodityPriceId } : {}), //价格类型是指定价时候传指定价id
					commodityId,
					commodityKey: commodityKey || null,
					num: number,
					customRequirementsDTOList: datas.tableContent,
					fileDTOList: datas.fileList,
					userCustomizationContent: datas.userCustomizationContent,
					userCustomizationFlag: !!datas.userCustomizationFlag
				}
				console.log(obj)
				if (props.type == 'edit') {
					editCustom(obj)
						.then(res => {
							const { failInfoList, resultFlag } = res.data
							if (resultFlag) {
								message.success('编辑保存定制要求成功')
								onCloseDrawer(datas)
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
							const { code, data, msg } = res
							if (code === '00000') {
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
							} else {
								message.error(msg)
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
				<Button
					key="submit"
					type="primary"
					disabled={submitDisabled}
					loading={submitLoading}
					onClick={onSubmit}
				>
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
				<div className={modules['customer-add']}>
					<FormRender
						ref={formRef}
						colon={false}
						watch={watch}
						schema={schema(disable, showCusFlag)}
						widgets={{ titleBar, content, button, editTable }}
					/>
				</div>
			</Modal>
		</>
	)
}
