import Drawer from '@/components/drawer'
import {
	Button,
	Col,
	DatePicker,
	Descriptions,
	Form,
	Input,
	Row,
	Select,
	Space,
	Table,
	Typography,
	message
} from '@shared/deps/antd'
import { returnFloat, STATUS_COLOR } from '../../config'
import { useEffect, useState } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import TitleBar from '@/components/title-bar'
import { ColumnsType } from '@shared/deps/antd'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import {
	adjustBasic,
	adjustPrice,
	editAdjustPrice,
	getPriceAdjustDetail,
	getPriceScope
} from '@/api/finance/price-list'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import CommodityFailModal from '../../components/commodity-fail-modal'
import { IConfirmModalData, IFailModalData } from '../../interface'
import { ModalTypeEnum } from '../../modal-type.enum'
import OperateModal from '../../components/operate-modal'
import { toPrice } from '@/utils/common'
import ChooseCustomer from './choose-customer'
import RelateCommodity from './relate-commodity'
import lodash from '@shared/deps/lodash'
import styles from './styles.module.scss'

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	record: ICommodityTableItem
	index: number
	options: { label: string; value: string }[]
	children: React.ReactNode
}
interface ICommodityTableItem {
	id: number
	key: string
	type: number
	model: string
	code: string
	beforeAdjust: string
	specifiedPoint: number
	specifiedUnitPrice: number
	afterAdjust: string
	sign: number
	isNew: boolean //  判断是否为新增的数据，新增的数据点击取消删除整行
	productionCodeId: number
}
interface Props {
	open: boolean
	onClose: () => void
	dict: Record<string, any>
	id: number
	updateData: Function
	priceAdjustId?: number
}

interface ICustomerTableItem {
	id: number
	type: number
	name: string
}

const AdjustPrice: React.FC<Props> = props => {
	const { open, onClose, dict, id, updateData, priceAdjustId } = props
	const [form] = Form.useForm()
	const [adjustEndTime, setAdjustEndTime] = useState<boolean>(false)
	const [customerData, setCustomerData] = useState<any>([])
	const [customerDrawer, setCusotmerDrawer] = useSetState<{ open: boolean; type: 'add' | 'del' }>({
		open: false,
		type: 'add'
	})
	const [editingKey, setEditingKey] = useState('')
	const [chooseVisible, setChooseVisible] = useState<boolean>(false)
	const [basicInfo, setBasicInfo] = useSetState<{
		name: string
		type: string
		status: number
		beginTime: string
		endTime: string
	}>({ name: '', type: '', status: 0, beginTime: '', endTime: '' })
	const [tableData, setTableData] = useState<ICommodityTableItem[]>([])
	const [customerScopeConfig, setCustomerScopeConfig] = useState(0)
	const [specifiedTypeConfig, setSpecifiedTypeConfig] = useState(0)
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [existCustomer, setExistCustomer] = useState([])
	const [pagination, setPagination] = useSetState<{ page: number; size: number }>({
		page: 1,
		size: 10
	})
	const [loading, setLoading] = useState(false)
	const closeDrawer = () => {
		form.resetFields()
		setPagination({ page: 1, size: 10 })
		onClose()
	}

	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		record,
		index,
		children,
		options,
		...restProps
	}) => {
		//  type:2,1,5;删除商品，调整单价，调整点位
		const getEditDom = () => {
			const currentType = form.getFieldValue('type')
			//  调整前
			if (dataIndex === 'beforeAdjust') {
				if (currentType === 2) return <span>-</span>
				else if (currentType === 1)
					return (
						<span>
							{Number(record.specifiedUnitPrice) >= 0
								? Number(record.specifiedUnitPrice)?.toFixed(2)
								: record.specifiedUnitPrice}
						</span>
					)
				else if (currentType === 5) return <span>{Number(record.specifiedPoint).toFixed(2) + '%'}</span>
				//  调整后
			} else if (dataIndex === 'afterAdjust') {
				if (currentType === 2) return <span>-</span>
				else if (currentType === 1)
					return (
						<Form.Item
							name={dataIndex}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请输入调整单价'
								},
								{
									validator: async (rule, value) => {
										if (
											value &&
											!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)
										) {
											throw new Error('请输入两位小数')
										}
										if (value && (value > 99999999.99 || value < 0)) {
											throw new Error('请输入0.00-99999999.99的数')
										}
										if (value && Number(value) === Number(record.specifiedUnitPrice)) {
											throw new Error('不能等于调整前的值')
										}
									}
								}
							]}
						>
							<Input
								onBlur={(e: any) => {
									if (
										e.target.value &&
										e.target.value &&
										(e.target.value > 99999999.99 || e.target.value < 0)
									)
										return
									if (e.target.value && Number(e.target.value) === Number(record.specifiedUnitPrice))
										return

									if (e.target.value)
										form.setFieldsValue({
											afterAdjust: returnFloat(lodash.round(e.target.value, 2))
										})
								}}
							/>
						</Form.Item>
					)
				else if (currentType === 5)
					return (
						<Form.Item
							name={dataIndex}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请填写调整点位'
								},
								{
									validator: async (rule, value) => {
										console.log(11111)
										if (
											value &&
											!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)
										) {
											throw new Error('请输入两位小数')
										}
										if (value && (value >= 100 || value < 0)) {
											throw new Error('请输入0-100的数')
										}
										if (
											value &&
											Number(record.sign === 2 ? 0 - value : value) ===
												Number(record.specifiedPoint)
										) {
											throw new Error('不能等于调整前的值')
										}
									}
								}
							]}
						>
							<Input
								addonBefore={
									<Select
										style={{ width: 55 }}
										value={record.sign}
										options={[
											{ label: '+', value: 1 },
											{ label: '-', value: 2 }
										]}
										onChange={value => {
											let newTableData = JSON.parse(JSON.stringify(tableData))
											newTableData = newTableData.map((i: ICommodityTableItem) => {
												if (i.id === record.id) {
													return { ...i, sign: value }
												} else return i
											})
											setTableData(newTableData)
										}}
									></Select>
								}
								addonAfter="%"
								onBlur={(e: any) => {
									// if (
									// 	e.target.value &&
									// 	!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(e.target.value)
									// )
									// 	return
									if (e.target.value && (Number(e.target.value) >= 100 || Number(e.target.value) < 0))
										return
									if (
										e.target.value &&
										Number(record.sign === 2 ? 0 - e.target.value : e.target.value) !==
											Number(record.specifiedPoint)
									)
										form.setFieldsValue({
											afterAdjust: returnFloat(lodash.round(e.target.value, 2))
										})
								}}
							/>
						</Form.Item>
					)
			} else if (dataIndex === 'type') {
				return (
					<Form.Item
						name={dataIndex}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: '请选择调整类型'
							}
						]}
					>
						<Select options={options} onSelect={value => handleChange(record, value)} />
					</Form.Item>
				)
			}
		}

		return <td {...restProps}>{editing ? getEditDom() : children}</td>
	}

	const customerColumns: ColumnsType<ICustomerTableItem> = [
		{
			title: '序号',
			render: (text: string, record: ICustomerTableItem, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (text: string, record: ICustomerTableItem, index: number) => (
				<Typography.Link onClick={() => delCustomer(index)}>删除</Typography.Link>
			)
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			render: (text: string) => <>{dict.commodity_price_adjust_detail_type[text]}</>
		},
		{
			title: '客户名称',
			dataIndex: 'name'
		}
	]

	const commodityColumns = [
		{
			title: '操作',
			width: '120px',
			render: (text: string, record: ICommodityTableItem) => {
				const editable = isEditing(record)
				return editable ? (
					<Space>
						<Typography.Link onClick={() => onCancel(record)}>取消</Typography.Link>
						<Typography.Link onClick={() => onSave(record)}>保存</Typography.Link>
					</Space>
				) : (
					<Space>
						<Typography.Link onClick={() => onDelete(record)} disabled={editingKey !== ''}>
							删除
						</Typography.Link>
						<Typography.Link onClick={() => onEdit(record)} disabled={editingKey !== ''}>
							编辑
						</Typography.Link>
					</Space>
				)
			}
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			editable: true,
			width: '150px',
			options:
				specifiedTypeConfig === 1
					? dict.map.commodity_price_adjust_specified_point_drop_down.map((i: { value: string }) => {
							return { ...i, value: Number(i.value) }
					  })
					: specifiedTypeConfig === 2
					? dict.map.commodity_price_adjust_specified_price_drop_down.map((i: { value: string }) => {
							return { ...i, value: Number(i.value) }
					  })
					: [],
			render: (text: number, record: ICommodityTableItem) => {
				const options =
					specifiedTypeConfig === 1
						? dict.map.commodity_price_adjust_specified_point_drop_down.map((i: { value: string }) => {
								return { ...i, value: Number(i.value) }
						  })
						: specifiedTypeConfig === 2
						? dict.map.commodity_price_adjust_specified_price_drop_down.map((i: { value: string }) => {
								return { ...i, value: Number(i.value) }
						  })
						: []
				return <>{options.find((i: { label: string; value: number }) => i.value === text)?.label}</>
			}
		},
		// {
		// 	title: '商品',
		// 	dataIndex: 'model',
		// 	render: (text: string, record: ICommodityTableItem) => <>{`${text}(${record.code})`}</>
		// },
		{
			title: '型号',
			dataIndex: 'model',
			width: '200px'
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: '100px'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: '100px',
			render: (text: string) => (text === null ? '--' : text)
		},
		{
			title: '调整前',
			dataIndex: 'beforeAdjust',
			editable: true,
			width: '150px',
			render: (text: string, record: ICommodityTableItem) => {
				const displayObj: Record<number, JSX.Element> = {
					2: <span>-</span>,
					5: <span>{Number(record.specifiedPoint)?.toFixed(2) + '%'}</span>,
					1: (
						<span>
							{Number(record.specifiedUnitPrice) >= 0
								? Number(record.specifiedUnitPrice)?.toFixed(2)
								: record.specifiedUnitPrice}
						</span>
					)
				}
				return <>{displayObj[record.type]}</>
			}
		},
		{
			title: '调整后',
			dataIndex: 'afterAdjust',
			editable: true,
			width: '150px',
			render: (text: string, record: ICommodityTableItem) => {
				console.log(text, record.type, record.sign)
				const displayObj: Record<number, JSX.Element> = {
					2: <span>-</span>,
					5: <span>{Number(text)?.toFixed(2) + '%'}</span>,
					1: <span>{Number(text) >= 0 ? Number(text)?.toFixed(2) : text}</span>
				}
				return <>{displayObj[record.type]}</>
			}
		}
	]

	const onCancel = (record: ICommodityTableItem) => {
		// console.log(record)
		// console.log(tableData)
		if (record.isNew) {
			onDelete(record) //  如果是新增的数据，取消则删除这条数据，不是新增的数据，取消则取消编辑状态
		} else {
			setTableData([...tableData])
		}
		setEditingKey('')
	}

	const onSave = async (record: ICommodityTableItem) => {
		const rowFrom = await form.validateFields()
		console.log(rowFrom)
		const row = {
			...record,
			...rowFrom,
			isNew: false //  保存后变为不是新增的数据
		} //  删除商品时清空调整后价格
		let newTableData = JSON.parse(JSON.stringify(tableData))
		newTableData = newTableData.map((item: ICommodityTableItem) => {
			return item.key == row.key
				? {
						...row,
						...(row.type === 5 && item.sign === 2 ? { afterAdjust: 0 - Number(row.afterAdjust) } : {})
				  } //  调整点位时需要根据sign属性，计算正负来展示数据
				: { ...item, isNew: false }
		})
		setTableData(newTableData)
		setEditingKey('')
	}

	const onDelete = (record: ICommodityTableItem) => {
		let newTableData = JSON.parse(JSON.stringify(tableData))
		newTableData.splice(
			newTableData.findIndex((i: ICommodityTableItem) => i.key == record.key),
			1
		)
		setTableData(newTableData)
	}

	const onEdit = (record: ICommodityTableItem) => {
		form.setFieldsValue({
			...record,
			...(record.type === 5 && Number(record.afterAdjust) < 0
				? { afterAdjust: Math.abs(Number(record.afterAdjust)) }
				: {})
		})
		setEditingKey(record.key)
	}

	const isEditing = (record: ICommodityTableItem) => record.key === editingKey

	const handleChange = (record: ICommodityTableItem, value: number) => {
		form.setFieldsValue({ afterAdjust: '' })
	}

	const delCustomer = (index: number) => {
		const newData = customerData.filter((i: any, index2: number) => index2 !== index)
		setCustomerData(newData)
	}

	const mergedColumns = commodityColumns.map((col: any) => {
		col.align = 'center'
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: ICommodityTableItem) => ({
				record,
				dataIndex: col.dataIndex,
				title: col.title,
				align: 'center',
				options: col.options,
				editing: isEditing(record)
			})
		}
	})

	useEffect(() => {
		if (open) {
			getDetails()
			getCustomerData()
			setEditingKey('')
			setCustomerData([])
			setTableData([])
			setAdjustEndTime(false)
		}
	}, [open])

	useEffect(() => {
		if (priceAdjustId) getAdjustDetails(priceAdjustId)
	}, [priceAdjustId])

	//  获取调整单详情
	const getAdjustDetails = (priceAdjustId: number) => {
		getPriceAdjustDetail(priceAdjustId).then(({ data }) => {
			const commodityData = data.detailVOList.filter((i: { type: number }) => [1, 2, 4, 5].includes(i.type))
			const endTimeData = data.detailVOList.filter((i: { type: number }) => i.type === 3)
			const customerData = data.detailVOList.filter((i: { type: number }) => [6, 7].includes(i.type))
			if (commodityData.length > 0) {
				setTableData(
					commodityData.map(
						(
							i: {
								type: number
								model: string
								code: string
								beforeValue: string
								afterValue: string
								businessId: number
							},
							index: number
						) => {
							return {
								...i,
								id: i.businessId, //  商品id
								model: i.model,
								code: i.code,
								beforeAdjust: i.beforeValue,
								specifiedPoint: i.beforeValue,
								specifiedUnitPrice: i.beforeValue,
								afterAdjust: i.afterValue,
								sign: i.type === 5 && Number(i.afterValue) < 0 ? 2 : 1,
								key: (index + 1).toString()
							}
						}
					)
				)
			}
			if (endTimeData.length > 0) {
				setAdjustEndTime(true)
				form.setFieldsValue({ endTime: dayjs(endTimeData[0].afterValue) })
			}
			if (customerData.length > 0) {
				setCustomerData(
					customerData.map((i: { content: string }) => {
						return {
							...i,
							name: i.content
						}
					})
				)
			}
			console.log(data)
		})
	}

	//  获取指定价格表详情
	const getDetails = () => {
		adjustBasic({ priceId: id, type: 3 }).then((res: any) => {
			setBasicInfo({
				name: res.data.name,
				type: res.data.type,
				status: res.data.status,
				beginTime: dayjs(res.data.beginTime).format('YYYY-MM-DD'),
				endTime: dayjs(res.data.endTime).format('YYYY-MM-DD')
			})
			setCustomerScopeConfig(res.data.customerScopeConfig)
			setSpecifiedTypeConfig(res.data.specifiedTypeConfig)
		})
	}

	//  获取客户范围数据
	const getCustomerData = () => {
		getPriceScope(id).then((res: any) => {
			setExistCustomer(res.data.map((i: { channelOutletsId: number }) => i.channelOutletsId))
		})
	}

	const confirmComodity = (data: any) => {
		// 添加表格
		let newRol: ICommodityTableItem = {
			key: (tableData.length + 1).toString(),
			type: '',
			commodity: '',
			beforeAdjust: '',
			afterAdjust: '',
			isEdit: false,
			isNew: true,
			sign: 2,
			...data[0]
		}
		const newData = JSON.parse(JSON.stringify(tableData))
		newData.push(newRol)
		form.setFieldsValue({
			key: newRol.key,
			type: '',
			commodity: '',
			beforeAdjust: data[0].beforeAdjust,
			afterAdjust: ''
		})
		setTableData(newData)
		setEditingKey(newRol.key)
	}

	const confirmCustomer = (data: any) => {
		console.log([...customerData, ...data])
		setCustomerData([...customerData, ...data])
	}

	const Footer = () => (
		<Space style={{ display: 'flex', justifyContent: 'end' }}>
			<Button type="primary" ghost onClick={() => closeDrawer()}>
				取消
			</Button>
			<Button type="primary" onClick={() => onOk()} disabled={editingKey !== ''} loading={loading}>
				确定
			</Button>
		</Space>
	)

	const onOk = () => {
		// console.log(tableData)
		// console.log(customerData)
		if (customerData.length === 0 && tableData.length === 0 && !adjustEndTime) {
			return message.error('调整明细不能为空')
		}
		console.log(tableData)
		form.validateFields().then(res => {
			const dataList: any = tableData.map((i: any) => {
				return {
					afterValue: i.type === 2 ? '-' : i.afterAdjust,
					beforeValue:
						i.type === 2
							? '-'
							: i.type === 5
							? i.specifiedPoint
							: returnFloat(lodash.round(i.specifiedUnitPrice, 2)),
					businessId: i.id,
					relationId: i.relationId,
					type: i.type
				}
			})
			const customerList = customerData.map((i: any) => {
				return {
					afterValue: '-',
					beforeValue: '-',
					businessId: i.businessId,
					relationId: i.relationId,
					type: i.type
				}
			})
			if (res.endTime) {
				//  如果选择调整结束时间
				dataList.push({
					afterValue: dayjs(res.endTime).format('YYYY-MM-DD'),
					beforeValue: basicInfo.endTime,
					type: 3
				})
			}
			setLoading(true)
			if (priceAdjustId) {
				const params = {
					detailDTOList: [...dataList, ...customerList],
					priceId: id,
					priceAdjustId: priceAdjustId,
					type: 3
				}
				console.log(params)
				editAdjustPrice(params)
					.then(({ data }) => {
						if (data.result) {
							message.success('调整成功')
							updateData()
							closeDrawer()
						} else {
							const applicationScopeFailList = data?.applicationScopeFailList?.map(
								(i: any, index: number) => {
									return { ...i, key: index }
								}
							)
							const failList = data.commodityFailList || applicationScopeFailList
							setFailModalData({
								visible: true,
								tipTitle: '提交调整单',
								tipContext: data.failMsg,
								warnMsg: '操作失败，请检查！',
								failList: failList,
								type:
									data.commodityFailList && data.commodityFailList.length > 0
										? 'commodity'
										: 'customer'
							})
						}
					})
					.catch(err => {
						if (err.response?.data?.popupType == 2) {
							setModalData({
								failData: { type: '调整', context: err.response.data.msg },
								visible: true,
								operateType: ModalTypeEnum.OPERATE_FAIL
							})
						}
					})
					.finally(() => {
						setLoading(false)
					})
			} else {
				const params = {
					detailDTOList: [...dataList, ...customerList],
					priceId: id,
					type: 3
				}
				console.log(params)
				adjustPrice(params)
					.then(({ data }) => {
						if (data.result) {
							message.success('调整成功')
							updateData()
							closeDrawer()
						} else {
							const applicationScopeFailList = data?.applicationScopeFailList?.map(
								(i: any, index: number) => {
									return { ...i, key: index }
								}
							)
							const failList = data.commodityFailList || applicationScopeFailList
							setFailModalData({
								visible: true,
								tipTitle: '提交调整单',
								tipContext: res.data.failMsg,
								warnMsg: '操作失败，请检查！',
								failList: failList,
								type:
									data.commodityFailList && data.commodityFailList.length > 0
										? 'commodity'
										: 'customer'
							})
						}
					})
					.catch(err => {
						if (err.response?.data?.popupType == 2) {
							setModalData({
								failData: { type: '调整', context: err.response.data.msg },
								visible: true,
								operateType: ModalTypeEnum.OPERATE_FAIL
							})
						}
					})
					.finally(() => {
						setLoading(false)
					})
			}
		})
	}

	const onChangePagination = useMemoizedFn((page: number, size: number) => {
		setPagination({ page, size })
	})

	return (
		<>
			<Drawer
				open={open}
				onClose={closeDrawer}
				title={<span style={{ fontWeight: 600 }}>调整</span>}
				width={1000}
				onOk={onOk}
				footer={<Footer />}
			>
				<Form form={form}>
					<div className={styles.adjust_info}>
						<Row>
							<Col span={24} className={styles.col}>
								<span className={styles.label}>价格表名称:</span>
								<span>{basicInfo.name}</span>
							</Col>
							<Col span={24} className={styles.col}>
								<span className={styles.label}>价格表类型:</span>
								<span>{dict.commodity_price_type[basicInfo.type]}</span>
							</Col>
							<Col span={24} className={styles.col}>
								<span className={styles.label}>状态:</span>
								<span>{dict.commodity_price_status[basicInfo.status]}</span>
							</Col>
							<Col span={8} className={styles.col}>
								<span className={styles.label}>开始时间:</span>
								<span>{basicInfo.beginTime}</span>
							</Col>
							<Col span={8} className={styles.col}>
								<span className={styles.label}>结束时间:</span>
								<span>{basicInfo.endTime}</span>
							</Col>
							<Col span={8} className={styles.col} style={{ top: adjustEndTime ? '-5px' : '0' }}>
								{adjustEndTime ? (
									<div style={{ display: 'flex', alignItems: 'baseline' }}>
										<Form.Item
											label="调整结束时间"
											name="endTime"
											rules={[
												{ required: true },
												{
													validator: async (rule, value) => {
														if (
															value &&
															basicInfo.beginTime &&
															dayjs(value)
																.startOf('days')
																.diff(dayjs(basicInfo.beginTime), 'days') < 0
														) {
															throw new Error('结束时间需大于等于开始时间')
														}
														// return true
													}
												}
											]}
										>
											<DatePicker
												disabledDate={(current: any) => {
													return current && current < dayjs().subtract(1, 'days')
												}}
											/>
										</Form.Item>
										<Typography.Link
											style={{ marginLeft: '5px' }}
											onClick={() => {
												setAdjustEndTime(false)
											}}
										>
											删除
										</Typography.Link>
									</div>
								) : (
									<Typography.Link
										style={{ cursor: 'pointer' }}
										onClick={() => {
											setAdjustEndTime(true)
										}}
									>
										调整结束时间
									</Typography.Link>
								)}
							</Col>
						</Row>
					</div>
					<TitleBar label="调整客户" />
					<div style={{ marginBottom: 16 }}>
						<span style={{ marginRight: 16 }}>
							适用客户：{dict.commodity_price_customer_scope_config[customerScopeConfig]}
						</span>
						{customerScopeConfig === 1 && (
							<>
								<ExclamationCircleTwoTone twoToneColor="#FF5F67" style={{ marginRight: 4 }} />
								<span style={{ color: '#F03C3C' }}>不支持调整客户</span>
							</>
						)}
					</div>
					{customerScopeConfig === 2 && (
						<>
							<Space style={{ marginBottom: 16 }}>
								<Button type="primary" onClick={() => setCusotmerDrawer({ open: true, type: 'del' })}>
									删除客户
								</Button>
								<Button type="primary" onClick={() => setCusotmerDrawer({ open: true, type: 'add' })}>
									新增客户
								</Button>
							</Space>
							<Table columns={customerColumns} dataSource={customerData} pagination={false}></Table>
						</>
					)}
					<TitleBar label="调整商品" />
					<div style={{ marginBottom: 16 }}>
						<span style={{ marginRight: 16 }}>
							指定类型：{dict.commodity_price_specified_type_config[specifiedTypeConfig]}
						</span>
					</div>
					<div style={{ marginBottom: 16 }}>
						<Button type="primary" onClick={() => setChooseVisible(true)} disabled={editingKey !== ''}>
							选择商品
						</Button>
					</div>
					<Table
						components={{
							body: {
								cell: EditableCell
							}
						}}
						rowKey={(record: ICommodityTableItem) => record.key}
						dataSource={tableData}
						columns={mergedColumns}
						rowClassName="editable-row"
						pagination={{
							hideOnSinglePage: true,
							current: pagination.page,
							pageSize: pagination.size,
							onChange: onChangePagination,
							showTotal: () => `共 ${tableData?.length} 条记录`
						}}
					/>
				</Form>
			</Drawer>
			<RelateCommodity
				visible={chooseVisible}
				onClose={() => setChooseVisible(false)}
				onConfirm={confirmComodity}
				id={id}
				selectedIds={tableData.map(i => `${i.id}+${i.productionCodeId}`)}
			/>
			<ChooseCustomer
				id={id}
				open={customerDrawer.open}
				type={customerDrawer.type}
				selectedIds={[
					...customerData
						.filter((i: { type: number }) => (customerDrawer.type === 'add' ? i.type === 6 : i.type === 7))
						.map((i: any) => {
							return i.id
						}),
					...(customerDrawer.type === 'add' ? existCustomer : [])
				]}
				onClose={() => setCusotmerDrawer({ open: false })}
				onConfirm={confirmCustomer}
			/>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				updateData={updateData}
				priceType={2}
			/>
		</>
	)
}

export default AdjustPrice
