import useLocation from '@/hooks/use-location'
import HeaderForm from '@/components/header-form'
import TitleBar from '@/components/title-bar'
import { dict, PRICE_TYPE_ENUM } from '@/views/finance/price-list/config'
import { Button, Form, message, Radio, Space, Table } from '@shared/deps/antd'
import { getCustomerColumns, getSearchSchema } from './config'
import { ICustomerData, ISearchState, ISetPriceData } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FC, useEffect, useState } from '@shared/deps/react'
import ChooseCustomer from '@/views/finance/price-list/components/choose-customer'
import SetPrice from './components/set-price'
import { ICustomerTable } from '@/views/finance/price-list/components/choose-customer/interface'
import { ModalTypeEnum } from '@/views/finance/price-list/modal-type.enum'
import { CUSTOMER_ADJUST_ENUM, IConfirmModalData } from '@/views/finance/price-list/interface'
import OperateModal from '@/views/finance/price-list/components/operate-modal'

import { getListApplicationScopeWithPriceConfigs } from '@/api/finance/price-list'
import { IBasicCommodityItem } from '../../../interface'

interface IProps {}

const CustomerScope: FC<IProps> = (props: IProps) => {
	const [tableData, setTableData] = useSetState<{
		data: ICustomerData[]
	}>({
		data: []
	}) //  data：当前筛选的数据
	const form = Form.useFormInstance()
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [customerDrawer, setCustomerDrawer] = useState(false)
	const [setPriceDrawer, setSetPriceDrawer] = useSetState<{
		open: boolean
		customerNameList: string[]
		priceConfigList: ISetPriceData[]
		ids: number[]
	}>({
		open: false,
		customerNameList: [],
		priceConfigList: [],
		ids: []
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const { state } = useLocation()

	//  重置
	const reset = useMemoizedFn(() => {
		setSelectedRowKey([])
		getSelectedData()
	})

	//  搜索
	const submit = useMemoizedFn((e: ISearchState) => {
		setSelectedRowKey([])
		getSelectedData(e)
	})

	//  新建和编辑的分页需前端手动筛选
	const getSelectedData = useMemoizedFn((values?: ISearchState) => {
		let filterData = form.getFieldValue('customerScope') ?? []
		const { name } = values ?? {}
		if (name) {
			filterData = filterData.filter((i: ICustomerData) => i.name.indexOf(name || '') > -1)
		}
		setTableData({ data: filterData })
	})

	//  选择客户
	const onConfirmCustomer = useMemoizedFn((data: ICustomerTable[]) => {
		const chooseData = data.map(i => {
			return {
				...i,
				priceConfigList: form.getFieldValue('commodityPrice')
			}
		})
		const currentData = form.getFieldValue('customerScope') ?? []
		const newData = [...chooseData, ...currentData]
		form.setFieldsValue({ customerScope: newData })
		setTableData({ data: newData })
	})

	//  删除
	const onDelete = useMemoizedFn((id: number) => {
		const newData = form.getFieldValue('customerScope').filter((item: ICustomerData) => item.id !== id)
		const newTableData = tableData.data.filter((item: ICustomerData) => item.id !== id)
		form.setFieldsValue({ customerScope: newData })
		setTableData({ data: newTableData })
	})

	//  打开批量删除弹窗
	const openBatch = useMemoizedFn(() => {
		setModalData({
			num: selectedRowKey.length,
			visible: true,
			operateType: ModalTypeEnum.BATCH_DEL,
			description: '删除客户',
			onConfirm: () => batchDelete()
		})
	})

	//  批量删除
	const batchDelete = useMemoizedFn(() => {
		const newData = form
			.getFieldValue('customerScope')
			.filter((item: ICustomerData) => !selectedRowKey.includes(item.id))
		const newTableData = tableData.data.filter((item: ICustomerData) => !selectedRowKey.includes(item.id))
		form.setFieldsValue({ customerScope: newData })
		setTableData({ data: newTableData })
		setSelectedRowKey([])
		setModalData({ visible: false, operateType: '' })
	})

	//  打开设置价格弹窗
	const openSetPriceDrawer = useMemoizedFn((record: ICustomerData) => {
		const { name, id } = record
		const { customerScope, commodityPrice } = form.getFieldsValue()
		const currentPriceConfigList = customerScope?.find((i: ICustomerData) => i?.id === record?.id)?.priceConfigList
		const priceConfigList = commodityPrice?.map((i: IBasicCommodityItem) => {
			const currentDataIndex = currentPriceConfigList?.findIndex((j: ISetPriceData) => j.key === i.key)
			if (currentDataIndex > -1) {
				return { ...i, ...currentPriceConfigList[currentDataIndex] } //  取最新的商品数据并覆盖
			} else {
				return i
			}
		})
		setSetPriceDrawer({
			open: true,
			customerNameList: [name],
			priceConfigList,
			ids: [id]
		})
	})

	//  确认设置价格
	const confirmSetPrice = useMemoizedFn((values: ISetPriceData[]) => {
		const _handleData = (data: ICustomerData[]) => {
			const newData = data?.map((i: ICustomerData) => {
				return { ...i, priceConfigList: setPriceDrawer.ids.includes(i.id) ? values : i.priceConfigList }
			})
			return newData
		}
		const newFormData = _handleData(form.getFieldValue('customerScope') ?? [])
		const newTableData = _handleData(tableData.data)
		form.setFieldsValue({ customerScope: newFormData })
		setTableData({ data: newTableData })
	})

	//  打开批量设置弹窗
	const openBatchSet = useMemoizedFn(() => {
		if (selectedRowKey.length === 0) return message.error('请选择客户')
		let customerNameList: string[] = []
		let ids: number[] = []
		form.getFieldValue('customerScope').forEach((i: ICustomerData) => {
			if (selectedRowKey.includes(i.id)) {
				customerNameList.push(i.name)
				ids.push(i.id)
			}
		})
		setSetPriceDrawer({
			open: true,
			customerNameList: customerNameList,
			priceConfigList: form.getFieldValue('commodityPrice'),
			ids: ids
		})
	})

	//  编辑回显获取数据
	useEffect(() => {
		if (state?.id) {
			getCustomerData()
		}
	}, [state?.id])

	//  获取编辑回显数据
	const getCustomerData = useMemoizedFn(() => {
		getListApplicationScopeWithPriceConfigs(state.id).then(({ data }) => {
			const handleData = data.map(
				(i: {
					channelOutletsName: string
					channelOutletsId: number
					priceConfigList: { commodityId: number; productionCodeId: number }[]
				}) => {
					const handlePriceConfigList = i.priceConfigList.map(j => {
						return { ...j, key: `${j.commodityId}+${j.productionCodeId}` }
					})
					return {
						...i,
						name: i.channelOutletsName,
						id: i.channelOutletsId,
						priceConfigList: handlePriceConfigList
					}
				}
			)
			form.setFieldsValue({ customerScope: handleData })
			setTableData({ data: handleData })
		})
	})

	return (
		<>
			<TitleBar label="客户范围" />
			<Form.Item
				label="适用客户"
				rules={[{ required: true, message: '请选择适用客户' }]}
				initialValue={'2'}
				name="customer"
				colon={false}
				style={{ marginLeft: '24px' }}
			>
				<Radio.Group disabled={true}>
					{dict.map.commodity_price_customer_scope_config.map((i: { value: string; label: string }) => {
						return <Radio value={i.value}>{i.label}</Radio>
					})}
				</Radio.Group>
			</Form.Item>
			<HeaderForm
				schema={getSearchSchema()}
				submit={(e: ISearchState) => submit(e)}
				reset={reset}
				colon={false}
			/>
			<div style={{ display: 'flex', justifyContent: 'space-between' }}>
				<Space size={16} style={{ marginBottom: '16px' }}>
					<Button type="primary" onClick={() => setCustomerDrawer(true)}>
						选择客户
					</Button>
					{selectedRowKey.length > 0 && (
						<Button danger ghost onClick={openBatch}>
							批量删除
						</Button>
					)}
					<Button type="primary" onClick={openBatchSet}>
						批量设置价格
					</Button>
				</Space>
				{selectedRowKey.length > 0 && <span>已选择{selectedRowKey.length}项</span>}
			</div>
			<Form.List
				name="customerScope"
				rules={[
					{
						async validator(_, value) {
							if (!value?.length) {
								return Promise.reject(new Error('请选择客户信息'))
							}
						}
					}
				]}
			>
				{(fields, { add }, { errors }) => {
					return (
						<>
							<Table
								columns={getCustomerColumns(onDelete, openSetPriceDrawer, form)}
								dataSource={tableData.data}
								style={{ marginBottom: '16px' }}
								rowKey={'id'}
								scroll={{ y: 400 }}
								virtual={tableData.data?.length > 250 ? true : false}
								rowSelection={{
									type: 'checkbox',
									selectedRowKeys: selectedRowKey,
									onChange: (selectedRowKeys: React.Key[], selectedRows: ICustomerData[]) => {
										setSelectedRowKey(selectedRowKeys)
									},
									columnWidth: 60
								}}
								pagination={false}
							></Table>
							<Form.ErrorList errors={[<span style={{ color: 'red' }}>{errors}</span>]} />
						</>
					)
				}}
			</Form.List>
			<ChooseCustomer
				open={customerDrawer}
				type={CUSTOMER_ADJUST_ENUM.ADD}
				selectedIds={form.getFieldValue('customerScope')?.map((i: { id: number }) => i.id) ?? []}
				onClose={() => setCustomerDrawer(false)}
				onConfirm={onConfirmCustomer}
			/>
			<SetPrice
				open={setPriceDrawer.open}
				onClose={() => setSetPriceDrawer({ open: false, ids: [] })}
				customerNameList={setPriceDrawer.customerNameList}
				priceConfigList={setPriceDrawer.priceConfigList}
				confirm={confirmSetPrice}
			/>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
		</>
	)
}
export default CustomerScope
