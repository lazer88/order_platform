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
import ChooseCustomer from './choose-customer'
import CommodityFailModal from '../../components/commodity-fail-modal'
import { IConfirmModalData, IFailModalData } from '../../interface'
import { ModalTypeEnum } from '../../modal-type.enum'
import OperateModal from '../../components/operate-modal'
import { toPrice } from '@/utils/common'
import RelateCommodity from './relate-commodity'
import lodash from '@shared/deps/lodash'
import styles from './styles.module.scss'

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	record: ICommodityTableItem
	index: number
	options: { label: string; value: number }[]
	children: React.ReactNode
}
interface ICommodityTableItem {
	id: number
	key: string
	type: string | number
	model: string
	code: string
	beforeAdjust: string
	policyNum: string
	policyPoint: string
	afterAdjust: string
	isNew: boolean //  判断是否为新增的数据，新增的数据点击取消删除整行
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
	const [numConfig, setNumConfig] = useState(0)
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
	const [loading, setLoading] = useState(false)
	const [existCustomer, setExistCustomer] = useState([])
	const [pagination, setPagination] = useSetState<{ page: number; size: number }>({
		page: 1,
		size: 10
	})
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
		let newOptions = options
		//  同一个商品筛选已有调整类型
		if (dataIndex === 'type') {
			const existIds = tableData.map(i => i.id)
			let typeArr: number[] = []
			if (existIds.includes(record.id) && existIds.filter(i => i === record.id).length > 1) {
				//  当同个商品需要调整两种以上情况时才需要做此禁选限制
				typeArr = tableData.filter(i => i.id === record.id).map((j: any) => j.type)
				newOptions = newOptions.map(i => {
					if (i.value === 2) {
						return {
							...i,
							disabled: typeArr.includes(2) || typeArr.includes(4) || typeArr.includes(5) ? true : false
						}
					} else if (i.value === 4) {
						return { ...i, disabled: typeArr.includes(2) || typeArr.includes(4) ? true : false }
					} else if (i.value === 5) {
						return { ...i, disabled: typeArr.includes(2) || typeArr.includes(5) ? true : false }
					} else return i
				})
			}
		}

		//  type:2,4,5;删除商品，调整数量，调整点位
		const getEditDom = () => {
			const currentType = form.getFieldValue('type')
			//  调整前
			if (dataIndex == 'beforeAdjust') {
				if (currentType == 2) return <span>-</span>
				else if (currentType == 4) return <span>{record.policyNum}</span>
				else if (currentType == 5) return <span>{'-' + toPrice(Number(record.policyPoint)) + '%'}</span>
				//  调整后
			} else if (dataIndex == 'afterAdjust') {
				if (currentType == 2) return <span>-</span>
				else if (currentType == 4)
					return (
						<Form.Item
							name={dataIndex}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请输入调整数量'
								},
								{
									validator: async (rule, value) => {
										if (value && (value > 99999 || value < 1)) {
											throw new Error('请输入1-99999的数')
										}
										const reg = /(^[1-9]\d*$)/
										if (value && !reg.test(value)) {
											throw new Error('请输入正整数')
										}
										if (value && Number(value) === Number(record.policyNum)) {
											throw new Error('不能等于调整前的值')
										}
									}
								}
							]}
						>
							<Input />
						</Form.Item>
					)
				else if (currentType == 5)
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
										if (
											value &&
											!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)
										) {
											throw new Error('请输入两位小数')
										}
										if (value && (value >= 100 || value < 0)) {
											throw new Error('请输入0-100的数')
										}
										if (value && Number(value) === Number(record.policyPoint)) {
											throw new Error('不能等于调整前的值')
										}
									}
								}
							]}
						>
							<Input
								onBlur={(e: any) => {
									if (Number(e.target.value) !== Number(record.policyPoint))
										form.setFieldsValue({
											afterAdjust: returnFloat(lodash.round(e.target.value, 2))
										})
								}}
							/>
						</Form.Item>
					)
			} else if (dataIndex == 'type') {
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
						<Select options={newOptions} onSelect={value => handleChange(record, value)} />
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
			options: dict.map.commodity_price_adjust_detail_type
				.map((i: { value: string }) => {
					return { ...i, value: Number(i.value) }
				})
				.filter((i: { value: number }) => [2, 4, 5].includes(i.value)),
			render: (text: string, record: ICommodityTableItem) => (
				<>
					{
						dict.map.commodity_price_adjust_detail_type.find(
							(i: { label: string; value: string }) => i.value == text
						)?.label
					}
				</>
			)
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
			render: (text: string, record: ICommodityTableItem) => (
				<>
					{record.type === 2
						? '-'
						: record.type === 5
						? '-' + toPrice(Number(record.policyPoint)) + '%'
						: record.policyNum}
				</>
			)
		},
		{
			title: '调整后',
			dataIndex: 'afterAdjust',
			editable: true,
			width: '150px',
			render: (text: string, record: ICommodityTableItem) => (
				<>{record.type === 2 ? '-' : record.type === 5 ? '-' + text + '%' : text}</>
			)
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
		const row = {
			...record,
			...rowFrom,
			isNew: false //  保存后变为不是新增的数据
		} //  删除商品时清空调整后价格
		let newTableData = JSON.parse(JSON.stringify(tableData))
		newTableData = newTableData.map((item: ICommodityTableItem) => {
			return item.key == row.key ? row : { ...item, isNew: false }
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
		form.setFieldsValue({ ...record })
		setEditingKey(record.key)
	}

	const isEditing = (record: ICommodityTableItem) => record.key === editingKey

	const handleChange = (record: ICommodityTableItem, value: string) => {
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
								policyPoint: i.beforeValue,
								policyNum: i.beforeValue,
								afterAdjust: i.afterValue,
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

	//  获取政策价格表详情
	const getDetails = () => {
		adjustBasic({ priceId: id, type: 2 }).then((res: any) => {
			setBasicInfo({
				name: res.data.name,
				type: res.data.type,
				status: res.data.status,
				beginTime: dayjs(res.data.beginTime).format('YYYY-MM-DD'),
				endTime: dayjs(res.data.endTime).format('YYYY-MM-DD')
			})
			setCustomerScopeConfig(res.data.customerScopeConfig)
			setNumConfig(res.data.numConfig)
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
		form.validateFields().then(res => {
			const dataList: any = tableData.map((i: any) => {
				return {
					afterValue: i.type == 2 ? '-' : i.afterAdjust,
					beforeValue:
						i.type == 2 ? '-' : i.type == 4 ? i.policyNum : returnFloat(lodash.round(i.policyPoint, 2)),
					businessId: i.id,
					relationId: i.relationId,
					type: i.type
				}
			})
			// console.log(dataList)
			// return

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
					priceAdjustId: priceAdjustId,
					priceId: id,
					type: 2
				}
				editAdjustPrice(params)
					.then(({ data }) => {
						if (data.result) {
							message.success('调整成功')
							updateData()
							closeDrawer()
						} else {
							setFailModalData({
								visible: true,
								tipTitle: '提交价格单',
								tipContext: data.failMsg,
								warnMsg: '操作失败，请检查！',
								failList: data.commodityFailList,
								type: 'commodity'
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
					type: 2
				}
				// console.log(params)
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
						<span style={{ marginRight: 16 }}>政策数量：{dict.commodity_price_num_config[numConfig]}</span>
						{numConfig === 1 && (
							<>
								<ExclamationCircleTwoTone twoToneColor="#FF5F67" style={{ marginRight: 4 }} />
								<span style={{ color: '#F03C3C' }}>不支持调整数量</span>
							</>
						)}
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
