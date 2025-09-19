import FormRender, { FormInstance } from '@/components/form-render'
import { Button, Drawer, Form, message, Space, Spin, Table } from '@shared/deps/antd'
import { getColumns, getSchema } from './config'
import { CloseOutlined } from '@ant-design/icons'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ChangeEvent, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
	checkBusinessLinkVerify,
	getChannelOutletsList,
	ordinaryDeliveryChooseOrder,
	ordinaryDeliveryModifyChooseOrder
} from '@/api/send-out-goods/send-order/add'
import { dict } from '../../config'
import styles from './styles.module.scss'
import { ICommodityInfo, ICommodityTableItem } from '../../interface'
import { checkBasicPrice, getStock } from '../../until'
import useConfirmModal from '@/hooks/use-comfirm-modal'
import ScrollBar from '@/components/scroll-bar'
import TableConfig from '@/components/table-config'
interface IProps {
	open: boolean
	onClose: () => void
	deliveryType: string
	externalWarehouseCode: string
	confirmCommodity: (data: {
		commodityData: ICommodityTableItem[]
		customerArchivesId: number
		customerSource: number
		channelOutletsId: number
		customerName: string
		productLine: number
		contractInfoId?: number
	}) => void
	selectedCommodity: ICommodityTableItem[]
	deliveryInfoType: number
	commodityInfo: ICommodityInfo
	orderType: number
}

const Index: React.FC<IProps> = ({
	open,
	onClose,
	deliveryType,
	externalWarehouseCode,
	confirmCommodity,
	selectedCommodity,
	deliveryInfoType,
	commodityInfo,
	orderType
}) => {
	const { state: HistoryState } = useLocation()
	const formRef = useRef<FormInstance>(null)
	const [form] = Form.useForm()
	const { deliveryId } = HistoryState ?? {}
	const [tableState, setTableState] = useSetState({ page: 1, size: 10, total: 0, loading: false })
	const [customerSource, setCustomerSource] = useState<number>(0) //  客户来源 1：渠道，2：客户
	const [loading, setLoading] = useState(false)
	const closeModal = useMemoizedFn(() => {
		formRef.current?.resetFields()
		setSelectedRowKeys([])
		selectedDataRef.current = new Map()
		setTableState({ page: 1, size: 10, total: 0, loading: false })
		form.setFieldsValue({ tableData: [] })
		onClose()
	})
	const navigate = useNavigate()
	const selectedDataRef = useRef<Map<string, ICommodityTableItem>>(new Map()) //  已勾选得数据存储，实现跨页缓存
	const [modal, ModalDOM] = useConfirmModal()

	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const schema = useMemo(() => {
		return getSchema()
	}, [])

	useEffect(() => {
		if (open) {
			getCustomerList()
		}
	}, [open])

	useEffect(() => {
		if (open && selectedCommodity && commodityInfo) {
			const selectedKeyArr = selectedCommodity.map(i => i.code)
			setSelectedRowKeys(selectedKeyArr)
			selectedCommodity.forEach(i => {
				selectedDataRef.current.set(i.code, i)
			})
		}
	}, [selectedCommodity, open, commodityInfo])

	//  获取客户数据
	const getCustomerList = useMemoizedFn(() => {
		getChannelOutletsList({ orderStatusList: [127, 128, 80, 81, 83, 129] }).then((res: any) => {
			if (res.code == '00000') {
				const customerData = res.data.map((i: any) => {
					const productLineList = i.productLineList.map((j: number) => {
						return {
							value: j,
							label: dict.map.commodity_product_line_value?.find(
								(k: { label: string; value: string | number }) => k.value == j
							)?.label
						}
					})
					const idVal = i.channelOutletsId || i.customerArchivesId
					return {
						value: idVal,
						label: i.customerName,
						productLineList
					}
				})
				formRef.current?.setSchemaByPath('customer', {
					disabled: customerData.length === 1,
					props: {
						options: customerData
					}
				})
				setCustomerSource(res.data[0]?.customerSource)
				const { customerSource, productLine, channelOutletsId, customerArchivesId } = commodityInfo
				if (customerSource) {
					//  编辑或已选择商品后，再次打开弹窗
					const customer = customerSource === 1 ? channelOutletsId : customerArchivesId
					const productLineOptions = customerData?.find(
						(i: { value: number }) => i.value === customer
					).productLineList
					setProductOptions(productLineOptions)
					formRef.current?.setValues({
						productLine: productLine,
						customer: customerSource === 1 ? channelOutletsId : customerArchivesId,
						...(orderType ? { orderType: orderType.toString() } : {}) //  回填订单类型
					})
					formRef.current?.setSchemaByPath('orderType', {
						disabled: orderType ? true : false //  存在已选商品禁选订单类型
					})
					getDataList()
				} else if (customerData.length == 1) {
					//  只有一个客户时，自动设置产品线
					const productLineOptions = customerData[0].productLineList
					setProductOptions(productLineOptions)
					formRef.current?.setValues({
						productLine: productLineOptions[0].value,
						customer: customerData[0].value
					})
					getDataList()
				}
			}
		})
	})

	//  设置产品线options
	const setProductOptions = useMemoizedFn(productLineOptions => {
		formRef.current?.setSchemaByPath('productLine', {
			disabled: productLineOptions?.length === 1,
			props: {
				options: productLineOptions
			}
		})
	})

	const watch = {
		customer: (e: number) => {
			const customerOptions = formRef.current?.getSchemaByPath('customer').props.options
			const productLineOptions = customerOptions?.find((i: { value: number }) => i.value === e)?.productLineList
			setProductOptions(productLineOptions)
			if (productLineOptions?.length === 1) {
				formRef.current?.setValues({ productLine: productLineOptions[0].value })
				setSelectedRowKeys([])
				selectedDataRef.current = new Map()
				getDataList()
			} else {
				formRef.current?.setValues({ productLine: '' })
			}
		},
		productLine: (e: number) => {
			setSelectedRowKeys([])
			selectedDataRef.current = new Map()
			getDataList()
		},
		orderType: (e: number) => {
			const { customer, productLine } = formRef.current?.getValues()
			if (customer && productLine) {
				setSelectedRowKeys([])
				selectedDataRef.current = new Map()
				getDataList()
			}
		}
	}

	const getDataList = useMemoizedFn((page?: { page: number; size: number }) => {
		const pageData = page ? page : { page: tableState.page, size: tableState.size }
		const formData = formRef.current?.getValues()
		const params = {
			customerSource: customerSource,
			...(customerSource === 1
				? { channelOutletsId: formData.customer }
				: { customerArchivesId: formData.customer }),
			productLine: formData.productLine,
			deliveryType: deliveryType,
            deliveryInfoType,
			externalWarehouseCode: externalWarehouseCode,
			...pageData,
			...formData,
			...(deliveryId ? { deliveryInfoId: deliveryId } : {})
		}
		delete params.customer
		const getDataMethod = deliveryId ? ordinaryDeliveryModifyChooseOrder : ordinaryDeliveryChooseOrder
		setTableState({ loading: true })
		getDataMethod(params)
			.then(({ data }) => {
				const { records, total } = data
				const tableData = records.map((i: ICommodityTableItem) => {
					const selectedCommodityQty = selectedDataRef.current.get(i.code)?.commodityQty
					return { ...i, commodityQty: selectedCommodityQty ? selectedCommodityQty : i.notShippedQtySum } //  回填已选数据的申请数量
				})
				form.setFieldsValue({
					tableData
				})
				setTableState({ total })
			})
			.finally(() => {
				setTableState({ loading: false })
			})
	})

	const searchBtnPage = useMemoizedFn(() => {
		const onReset = () => {
			formRef.current?.setValues({
				orderCodeAllLike: undefined,
				commodityModelAllLike: undefined,
				commodityCodeAllLike: undefined,
				batchAllLike: undefined
			})
			getDataList({ size: 10, page: 1 })
			setTableState({ size: 10, page: 1 })
		}
		const onSearch = () => {
			formRef.current?.validateFields().then(res => {
				getDataList({ size: 10, page: 1 })
				setTableState({ size: 10, page: 1 })
			})
		}
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
				<Space size={16}>
					<Button type="primary" ghost onClick={onReset}>
						重置
					</Button>
					<Button type="primary" htmlType="submit" onClick={onSearch}>
						查询
					</Button>
				</Space>
			</div>
		)
	})

	//  校验当前页勾选的数据是否填写本次申请发货数量
	const validateSelectedRows = () => {
		const values = form.getFieldValue('tableData')
		let hasError = false

		values.forEach((i: ICommodityTableItem) => {
			if (selectedRowKeys.includes(i.code)) {
				const index = values?.findIndex((j: ICommodityTableItem) => j.code === i.code)
				const fieldValue = values[index]?.commodityQty
				if (!fieldValue) {
					hasError = true
					form.setFields([
						{
							name: ['tableData', index, 'commodityQty'],
							errors: ['请填写本次申请发货数量']
						}
					])
				}
			}
		})

		return !hasError
	}

	const onConfirm = useMemoizedFn(() => {
		if (selectedRowKeys.length === 0) return message.error('请选择商品')
		if (!validateSelectedRows()) return
		const selectedData = [...selectedDataRef.current.values()]
		if (selectedData?.some(i => !i.commodityQty)) return message.error('存在未填写本次申请数量')
		form.validateFields().then(async res => {
			setLoading(true)
			try {
				const { customer, productLine } = formRef.current?.getValues()
				let commodityData = [...selectedData]
				const orderInfoIdArr = Array.from(new Set(selectedData.map(i => i.orderInfoId)))
				try {
					const result = await checkBusinessLinkVerify({
						orderInfoIds: orderInfoIdArr,
						deliveryInfoType: deliveryInfoType,
						deliveryType: deliveryType
					})
				} catch (error: any) {
					if (error?.response?.data?.msg) {
						modal.open({
							title: '操作失败',
							warningMsg: '不能提交到同个发货单，请检查！',
							description: '选择订单',
							content: error?.response?.data?.msg,
							footer: [{ btnText: '确定', type: 'primary', onClick: () => modal.close() }]
						})
						return
					}
				}
				commodityData = await getStock(commodityData)
				commodityData = await checkBasicPrice(commodityData)
				const customerOptions = formRef.current?.getSchemaByPath('customer').props.options
				const customerName = customerOptions?.find((i: { value: number }) => i.value === customer)?.label
				const contractId = commodityData?.find(i => i.contractId)?.contractId
				confirmCommodity({
					commodityData: commodityData,
					customerSource: customerSource,
					channelOutletsId: customerSource === 1 ? customer : 0,
					customerArchivesId: customerSource === 2 ? customer : 0,
					customerName: customerName,
					productLine: productLine,
					contractInfoId: contractId
				})
				closeModal()
			} finally {
				setLoading(false)
			}
		})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		setTableState({ page, size })
		getDataList({ page, size })
	})

	const rowSelection = useMemo(
		() => ({
			selectedRowKeys: selectedRowKeys,
			preserveSelectedRowKeys: true,
			onSelect: (record: ICommodityTableItem, selected: Boolean, selectedRows: ICommodityTableItem[]) => {
				if (selected) {
					const formData = form.getFieldValue('tableData')
					const currentData = formData?.find((j: { code: string }) => record?.code === j.code)
					selectedDataRef.current.set(record?.code as string, currentData)
				} else {
					selectedDataRef.current.delete(record?.code)
				}
			},
			onSelectAll: (
				selected: Boolean,
				selectedRows: ICommodityTableItem[],
				changeRows: ICommodityTableItem[]
			) => {
				if (selected) {
					changeRows.forEach(i => {
						selectedDataRef.current.set(i?.code as string, i)
					})
				} else {
					const codeList = changeRows?.map(i => i.code)
					codeList.forEach(i => selectedDataRef.current.delete(i))
				}
			},
			onChange: (selectedRowKeys: React.Key[]) => {
				setSelectedRowKeys(selectedRowKeys)
			}
		}),
		[selectedRowKeys, form]
	)

	//  处理已勾选储存的数据申请数量
	const onQtyBlur = useMemoizedFn((e: ChangeEvent<HTMLInputElement>, code: string) => {
		if (selectedRowKeys.includes(code)) {
			const formData = form.getFieldValue('tableData')
			const currentData = formData?.find((i: ICommodityTableItem) => i.code === code)
			selectedDataRef.current.set(code, currentData)
		}
	})

	//  跳转至订单详情
	const toOrderDetails = (id: number) => {
		navigate('/order-center/order/detail', { state: { id: id } })
	}

	const columns = useMemo(() => {
		return getColumns(onQtyBlur, toOrderDetails)
	}, [onQtyBlur, toOrderDetails])

	return (
		<Drawer
			open={open}
			title={
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
					<div>选择订单商品</div>
					<CloseOutlined style={{ cursor: 'pointer' }} onClick={closeModal} />
				</div>
			}
			width="90vw"
			closeIcon={false}
			className={styles.drawer}
			footer={
				<div style={{ display: 'flex', justifyContent: 'end' }}>
					<Space size={16}>
						<Button type="primary" ghost onClick={closeModal}>
							取消
						</Button>
						<Button type="primary" onClick={onConfirm}>
							确定
						</Button>
					</Space>
				</div>
			}
		>
			<Spin spinning={loading}>
				<ScrollBar style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 150px)' }}>
					<FormRender
						schema={schema}
						ref={formRef}
						watch={watch}
						widgets={{ searchBtnPage }}
						initialValues={{ orderType: '1' }}
					/>
					<Form form={form}>
						<Form.List name="tableData">
							{() => {
								const value = form.getFieldValue('tableData')
								return (
									<TableConfig
										tableId="chooseOrderCommodity"
										columns={columns}
										scroll={{ x: 2000, y: 380 }}
										dataSource={value}
										pagination={{
											showQuickJumper: true,
											showSizeChanger: true,
											pageSize: tableState.size,
											current: tableState.page,
											total: tableState.total,
											pageSizeOptions: [10, 20, 30, 50],
											showTotal: total => `共${total}条`,
											onChange: onPaginationChange
										}}
										loading={tableState.loading}
										rowKey={record => record.code}
										rowSelection={{
											type: 'checkbox',
											...rowSelection
										}}
									/>
								)
							}}
						</Form.List>
					</Form>
				</ScrollBar>
			</Spin>
			{ModalDOM}
		</Drawer>
	)
}

export default Index
