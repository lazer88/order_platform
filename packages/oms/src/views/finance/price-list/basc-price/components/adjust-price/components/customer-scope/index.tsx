import TitleBar from '@/components/title-bar'
import { Alert, Button, Form, message, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useState } from '@shared/deps/react'
import { ICustomerData, ISetPriceData } from '../../../../add/components/customer-scope/interface'
import { getCustomerColumns } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import SetPrice from '../../../../add/components/customer-scope/components/set-price'
import { getPriceScope } from '@/api/finance/price-list'
import React from '@shared/deps/react'
import { IBasicAdjustTableItem } from '../../../../interface'
import warningIcon from '@/assets/images/icons/warning.png'

interface IProps {
	openDrawer: boolean
	priceId: number
	priceAdjustId?: number
}

const CustomerScope: FC<IProps> = (props: IProps) => {
	const { openDrawer, priceId, priceAdjustId } = props
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const form = Form.useFormInstance()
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

	//  打开设置价格弹窗
	const openSetPriceDrawer = useMemoizedFn((record: ICustomerData) => {
		const { channelOutletsName, id, priceConfigList } = record
		const commodityAdjust = form.getFieldValue('commodityAdjust')
		const recentList = commodityAdjust
			.filter((i: IBasicAdjustTableItem) => i.type === 10)
			.map((i: IBasicAdjustTableItem) => {
				//  获取商品表单数据
				const currentData = priceConfigList?.find(j => j?.key === i?.key)
				return { ...currentData, price: i?.price } //  更新并覆盖商品单价
			})
		setSetPriceDrawer({
			open: true,
			customerNameList: [channelOutletsName],
			priceConfigList: recentList,
			ids: [id]
		})
	})

	useEffect(() => {
		if (openDrawer && !priceAdjustId) {
			getCustomerData()
		}
		if (openDrawer === false) {
			setSelectedRowKey([])
		}
	}, [openDrawer, priceAdjustId])

	const getCustomerData = useMemoizedFn(() => {
		getPriceScope(priceId).then(({ data }) => {
			form.setFieldsValue({ customerScope: data })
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
		form.setFieldsValue({ customerScope: newFormData })
		setSetPriceDrawer({ open: false, ids: [] })
	})

	//  打开批量设置弹窗
	const openBatchSet = useMemoizedFn(() => {
		if (selectedRowKey.length === 0) return message.error('请选择客户')
		let customerNameList: string[] = []
		let ids: number[] = []
		const { commodityAdjust = [], customerScope = [] } = form.getFieldsValue()
		customerScope.forEach((i: ICustomerData) => {
			if (selectedRowKey.includes(i.id)) {
				customerNameList.push(i.channelOutletsName)
				ids.push(i.id)
			}
		})
		const addData = commodityAdjust?.filter((i: IBasicAdjustTableItem) => i.type === 10)
		setSetPriceDrawer({
			open: true,
			customerNameList: customerNameList,
			priceConfigList: addData,
			ids: ids
		})
	})

	return (
		<>
			<TitleBar label="客户范围" />
			<Alert
				type="error"
				showIcon
				icon={<img src={warningIcon} style={{ marginRight: '5px' }} height={14} width={14} />}
				message="本次【商品价格】调整存在【新增商品】时，需对【客户范围】【设置价格】"
				style={{ marginBottom: '16px' }}
			/>
			<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
				<Button type="primary" onClick={openBatchSet}>
					批量设置价格
				</Button>
				{selectedRowKey.length > 0 && <span>已选择{selectedRowKey.length}项</span>}
			</div>
			<Form.List name="customerScope">
				{() => {
					const value = form.getFieldValue('customerScope') ?? []
					return (
						<Table
							columns={getCustomerColumns(openSetPriceDrawer)}
							dataSource={value}
							style={{ marginBottom: '16px' }}
							rowKey={'id'}
							scroll={{ y: 400 }}
							virtual={value?.length > 100 ? true : false}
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
					)
				}}
			</Form.List>
			<SetPrice
				open={setPriceDrawer.open}
				onClose={() => setSetPriceDrawer({ open: false, ids: [] })}
				customerNameList={setPriceDrawer.customerNameList}
				priceConfigList={setPriceDrawer.priceConfigList}
				confirm={confirmSetPrice}
			/>
		</>
	)
}

export default React.memo(CustomerScope)
