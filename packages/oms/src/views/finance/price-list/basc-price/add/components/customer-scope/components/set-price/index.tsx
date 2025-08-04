import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, Drawer, Dropdown, Form, message, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useState } from '@shared/deps/react'
import { CloseOutlined } from '@ant-design/icons'
import { IBasicCommodityItem } from '@/views/finance/price-list/basc-price/interface'
import { getSetPriceColumns } from './config'
import HeaderForm from '@/components/header-form'
import { ISearchState } from '../../../commodity-price/interface'
import { getSelectSchema } from '../../../commodity-price/config'
import OperateModal from '@/views/finance/price-list/components/operate-modal'
import { PRICE_TYPE_ENUM } from '@/views/finance/price-list/config'
import { IConfirmModalData, IFailModalData } from '@/views/finance/price-list/interface'
import { ModalTypeEnum } from '@/views/finance/price-list/modal-type.enum'
import CommodityFailModal from '@/views/finance/price-list/components/commodity-fail-modal'
import { CUSTOMER_BATCH_SET_ENUM, ISetPriceData } from '../../interface'
import { getAuthorizationCategoryTree } from '@/api/auth-management'

interface IProps {
	open: boolean
	onClose: () => void
	customerNameList: string[]
	priceConfigList: ISetPriceData[]
	confirm: (values: ISetPriceData[]) => void
}

const SetPrice: FC<IProps> = (props: IProps) => {
	const { open, onClose, customerNameList, priceConfigList, confirm } = props
	const [form] = Form.useForm()
	const [stateData, setStateData, resetStateData] = useResetState<ISearchState>({ size: 10, page: 1 })
	const closeDrawer = useMemoizedFn(() => {
		setStateData({ page: 1, size: 10 })
		setSelectedRowKey([])
		form.resetFields()
		reset()
		onClose()
	})
	const [cateOptions, setCateOptions] = useState([])
	const [tableData, setTableData] = useSetState<{
		data: ISetPriceData[]
		total: number
	}>({
		data: [],
		total: 0
	}) //  data：当前筛选的数据
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [modalData, setModalData] = useSetState<IConfirmModalData & { setType: CUSTOMER_BATCH_SET_ENUM }>({
		visible: false,
		operateType: '',
		id: 0,
		setType: CUSTOMER_BATCH_SET_ENUM.BATCH
	})
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})

	const setPriceData = Form.useWatch('setPrice', form)

	useEffect(() => {
		if (open && priceConfigList) {
			const data = priceConfigList?.map((item: ISetPriceData) => {
				return { ...item, isPriceVisible: item.isPriceVisible ?? 1, directOrder: item.directOrder ?? 1 } //  默认值为1
			})
			form.setFieldsValue({ setPrice: data })
			setTableData({ data: data, total: data.length })
			getCateData()
		}
	}, [open, priceConfigList])

	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	const onConfirm = useMemoizedFn(() => {
		if (!form.getFieldValue('setPrice') || form.getFieldValue('setPrice').length === 0) {
			return message.error('请先选择商品')
		}
		form.validateFields().then(values => {
			const { setPrice } = values
			if (setPrice?.some((i: ISetPriceData) => !i.coefficient)) {
				//  分页数据无法表单校验
				const failList = setPrice
					.map((i: ISetPriceData) => {
						return {
							...i,
							categoryPathName: i.category,
							productCode: i.productionCode,
							failReason: !i.coefficient ? '价格系数未填写' : ''
						}
					})
					.filter((j: ISetPriceData & { failReason: string }) => j.failReason)
				return setFailModalData({
					visible: true,
					title: '操作失败',
					tipTitle: '设置价格',
					warnMsg: '操作失败，请检查！',
					tipContext: '以下商品无法设置成功，',
					failList: failList,
					type: 'commodity'
				})
			}
			confirm(setPrice)
			closeDrawer()
		})
	})

	//  分页获取数据
	useEffect(() => {
		getSelectedData()
	}, [stateData])

	//  需前端手动筛选
	const getSelectedData = useMemoizedFn(() => {
		let filterData = form.getFieldsValue().setPrice ?? []
		if (stateData.categoryIdList && stateData.categoryIdList?.length > 0) {
			const filterIds = stateData.categoryIdList.map(i => {
				return i[i.length - 1]
			})
			filterData = filterData.filter((i: IBasicCommodityItem) => filterIds.includes(i.categoryId))
		}
		if (stateData.code) {
			filterData = filterData.filter((i: IBasicCommodityItem) => i.code.indexOf(stateData.code || '') > -1)
		}
		if (stateData.model) {
			filterData = filterData.filter((i: IBasicCommodityItem) => i.model.indexOf(stateData.model || '') > -1)
		}
		setTableData({ data: filterData, total: filterData.length })
	})

	const submit = useMemoizedFn((e: ISearchState) => {
		setSelectedRowKey([])
		setStateData(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	})

	const reset = useMemoizedFn(() => {
		setSelectedRowKey([])
		resetStateData()
	})

	const sizeChangeHandle = useMemoizedFn((page: number, size: number) => {
		setStateData((state: ISearchState) => ({
			...state,
			page,
			size
		}))
	})

	const pageChangeHandler = useMemoizedFn((page: number, pageSize: number) => {
		setStateData((state: ISearchState) => ({
			...state,
			page
		}))
	})

	//  批量/全量设置是否可见，可直接下单，价格系数
	const batchSet = useMemoizedFn((values: any) => {
		const tableKeys = tableData.data?.map(i => i.key)
		const newFormData = batchSetData(form.getFieldValue('setPrice') ?? [], values, modalData.setType, tableKeys)
		const newTableData = batchSetData(tableData.data, values, modalData.setType)
		form.setFieldsValue({ setPrice: newFormData })
		setTableData({ data: newTableData })
	})

	//  批量/全量设置数据处理
	const batchSetData = useMemoizedFn(
		(currentData: ISetPriceData[], values: any, setType: CUSTOMER_BATCH_SET_ENUM, tableKeys?: string[]) => {
			const _handleData = (data: ISetPriceData[]) => {
				const newData = data?.map((i: ISetPriceData) => {
					if (setType === CUSTOMER_BATCH_SET_ENUM.BATCH) {
						//  批量设置
						if (selectedRowKey.includes(i.key)) {
							return { ...i, ...values }
						} else {
							return i
						}
					} else {
						if (tableKeys && tableKeys?.length > 0 && tableKeys.includes(i.key)) {
							//  全部设置时，若有筛选条件，只设置当前筛选数据
							return { ...i, ...values }
						} else {
							return i
						}
					}
				})
				return newData
			}
			const data = _handleData(currentData ?? [])
			return data
		}
	)

	const columns = useMemo(() => {
		return getSetPriceColumns(setPriceData)
	}, [setPriceData])

	//  批量设置/批量设置价格系数下拉
	const handleBatchSetDropMenu = useMemoizedFn((key: string, operateType: ModalTypeEnum) => {
		if (selectedRowKey.length === 0 && key === '1') {
			return message.error('请选择商品数据')
		}
		setModalData({
			num: selectedRowKey.length,
			visible: true,
			operateType: operateType,
			onConfirm: batchSet,
			setType: key === '1' ? CUSTOMER_BATCH_SET_ENUM.BATCH : CUSTOMER_BATCH_SET_ENUM.ALL
		})
	})

	return (
		<Drawer
			title={
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
					<span>设置价格</span>
					<CloseOutlined style={{ cursor: 'pointer' }} onClick={closeDrawer} />
				</div>
			}
			open={open}
			width={1200}
			onClose={closeDrawer}
			closeIcon={false}
			footer={
				<div style={{ display: 'flex', justifyContent: 'end' }}>
					<Space>
						<Button type="primary" ghost onClick={closeDrawer}>
							取消
						</Button>
						<Button type="primary" onClick={onConfirm}>
							确定
						</Button>
					</Space>
				</div>
			}
		>
			<div style={{ marginBottom: '16px', marginLeft: '34px', display: 'flex', flexWrap: 'wrap' }}>
				客户名称：
				{customerNameList.map(i => {
					return (
						<span
							style={{
								marginRight: '8px',
								backgroundColor: '#edebf6',
								paddingLeft: '6px',
								paddingRight: '6px',
								paddingTop: '2px',
								paddingBottom: '2px',
								borderRadius: '1px',
								marginBottom: '10px'
							}}
						>
							{i}
						</span>
					)
				})}
			</div>
			{cateOptions && cateOptions.length > 0 && (
				<div style={{ marginBottom: '16px' }}>
					<HeaderForm
						schema={getSelectSchema(cateOptions)}
						submit={(e: ISearchState) => submit(e)}
						reset={reset}
						colon={false}
					/>
				</div>
			)}
			<div style={{ display: 'flex', justifyContent: 'space-between' }}>
				<Space style={{ marginBottom: '16px' }}>
					<Dropdown
						menu={{
							items: [
								{ label: '已选择', key: '1' },
								{ label: '全部', key: '2' }
							],
							onClick: v => handleBatchSetDropMenu?.(v.key, ModalTypeEnum.BATCH_SET_PRICE)
						}}
						disabled={(priceConfigList ?? [])?.length === 0}
					>
						<Button type="primary">批量设置</Button>
					</Dropdown>

					<Dropdown
						menu={{
							items: [
								{ label: '已选择', key: '1' },
								{ label: '全部', key: '2' }
							],
							onClick: v => handleBatchSetDropMenu?.(v.key, ModalTypeEnum.BATCH_SET_PRICE_COEFFICIENT)
						}}
						disabled={(priceConfigList ?? [])?.length === 0}
					>
						<Button type="primary">批量填写价格系数</Button>
					</Dropdown>
				</Space>
				{selectedRowKey.length > 0 && <span>已选择{selectedRowKey.length}项</span>}
			</div>
			<Form form={form}>
				<Form.List name="setPrice">
					{() => {
						return (
							<Table
								dataSource={tableData.data}
								columns={columns}
								scroll={{ x: 900 }}
								rowKey={record => record.key}
								rowSelection={{
									type: 'checkbox',
									selectedRowKeys: selectedRowKey,
									onChange: (selectedRowKeys: React.Key[], selectedRows: ISetPriceData[]) => {
										setSelectedRowKey(selectedRowKeys)
									}
								}}
								pagination={{
									showQuickJumper: true,
									showSizeChanger: true,
									pageSize: stateData.size,
									current: stateData.page,
									total: tableData.total,
									showTotal: () => `共 ${tableData.total} 条记录`,
									pageSizeOptions: [10, 20, 30, 50],
									onShowSizeChange: sizeChangeHandle,
									onChange: pageChangeHandler
								}}
							></Table>
						)
					}}
				</Form.List>
			</Form>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
		</Drawer>
	)
}

export default SetPrice
