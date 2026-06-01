import useLocation from '@/hooks/use-location'
import { getOtherExternalWarehouseCommodityList } from '@/api/send-out-goods/send-order/add'
import { useSetState } from '@shared/deps/ahooks'
import { Button, Form, Input, Modal, Space, Table, message } from '@shared/deps/antd'
import { Rule } from '@shared/deps/antd'
import { ColumnsType } from '@/components/table-config/interface'
import { useEffect, useState } from '@shared/deps/react'
import { ICommodityTableItem } from '../interface'

import { checkBasicPrice, getStock } from '../until'

interface Props {
	open: boolean
	onClose: () => void
	infoObj: Partial<IInfoObj>
	onConfirm: (selectedData: ICommodityTableItem[]) => void
	selectedData: ICommodityTableItem[]
}

export interface IInfoObj {
	orderDeliveryInfoId: number
	commodityQueryList: { commodityModel: string; commodityQty: string }[]
	customerSource: number
	channelOutletsId: number
	productLine: number
	externalWarehouseCode: string
	isCreateOrEdit: boolean
	customerArchivesId: number
}

interface IWarehouseData {
	commodityModel: string
	orderInfoCode: string
	orderDeliveryInfoCode: string
	deliveryInfoDetailCode: string
	commodityTotalQty: string
	requestedShipmentQty: string
	shippedQty: string
	signedQty: string
	notShippedQtySum: number
	commodityQty: string
}

const ChooseOtherWarehouse = (props: Props) => {
	const { open, onClose, infoObj, onConfirm, selectedData } = props
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const { useForm } = Form
	const [form] = useForm()
	const [loading, setLoading] = useState(false)
	const { state } = useLocation()

	const columns: ColumnsType<IWarehouseData> = [
		{
			title: '序号',
			render: (text: string, record: IWarehouseData, index: number) => <>{index + 1}</>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode'
		},
		{
			title: '发货单行号',
			dataIndex: 'deliveryInfoDetailCode'
		},
		{
			title: '下单数量',
			dataIndex: 'commodityTotalQty',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '已申请数量',
			dataIndex: 'requestedShipmentQty',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '已发货数量',
			dataIndex: 'shippedQty',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '已签收数量',
			dataIndex: 'signedQty',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '可申请数量',
			dataIndex: 'notShippedQtySum',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '本次申请数量',
			dataIndex: 'commodityQty',
            required: true,
			render: (text: number, record: IWarehouseData, index: number) => (
				<Form.Item
					name={[index, 'commodityQty']}
					initialValue={text}
					rules={[
						...(selectedRowKeys.includes(record?.deliveryInfoDetailCode)
							? [
									{ required: true, message: '请填写本次申请数量' },
									{
										required: true,
										validator: async (rule: Rule, value: number) => {
											if (value > record.notShippedQtySum) {
												throw new Error('不能超过可申请数量')
											}
										}
									},
									{
										validator: async (rule: Rule, value: number) => {
											if (value && /[^0-9]/.test(value.toString())) {
												throw new Error('请输入数字')
											} else if (value && +value == 0) {
												throw new Error('最低数量不能小于1')
											}
										}
									}
							  ]
							: [])
					]}
				>
					<Input style={{ width: '80px' }}></Input>
				</Form.Item>
			)
		}
	]

	useEffect(() => {
		if (open) getData()
	}, [open])

	const getData = () => {
		console.log(infoObj)
		setLoading(true)
		getOtherExternalWarehouseCommodityList(infoObj)
			.then(({ data }) => {
				console.log(data)
				form.setFieldsValue({
					/*
					回填本次申请数量
					创建根据deliveryInfoDetailCode（新商品）
					编辑根据externalWarehouseDeliveryDetailCode（旧商品）
					外仓提货，新数据和旧数据的区别在于，旧数据才有externalWarehouseDeliveryDetailCode字段
					*/
					otherWarehouse: data.map((i: { deliveryInfoDetailCode: string }) => {
						return {
							...i,
							commodityQty: selectedData?.find(j =>
								state?.deliveryId && j.externalWarehouseDeliveryDetailCode
									? j.externalWarehouseDeliveryDetailCode === i.deliveryInfoDetailCode
									: j.deliveryInfoDetailCode === i.deliveryInfoDetailCode
							)?.commodityQty
						}
					})
				})
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const rowSelection = {
		selectedRowKeys,
		onChange: (selectedRowKeys: React.Key[]) => {
			setSelectedRowKeys(selectedRowKeys)
		}
	}

	useEffect(() => {
		if (selectedData?.length > 0) {
			/*
			创建时，都是未发外仓提货的数据（新数据），所以唯一标识都是deliveryInfoDetailCode
			编辑时，回填的数据是已经外仓提货的数据（旧数据），所以唯一标识是externalWarehouseDeliveryDetailCode
			如果编辑时，换了新数据，唯一标识还是deliveryInfoDetailCode
			外仓提货，新数据和旧数据的区别在于，旧数据才有externalWarehouseDeliveryDetailCode字段
			*/
			setSelectedRowKeys(
				selectedData.map((i: { deliveryInfoDetailCode: string; externalWarehouseDeliveryDetailCode: string }) =>
					state?.deliveryId && i.externalWarehouseDeliveryDetailCode
						? i.externalWarehouseDeliveryDetailCode
						: i.deliveryInfoDetailCode
				)
			)
		}
	}, [selectedData])

	const closeModal = () => {
		form.resetFields()
		onClose()
	}

	const onOk = () => {
		if (selectedRowKeys.length === 0) return message.error('请选择商品')
		form.validateFields().then(async res => {
			console.log(res)
			const selectedData = res.otherWarehouse.filter((i: { deliveryInfoDetailCode: string }) =>
				selectedRowKeys.includes(i.deliveryInfoDetailCode)
			)
			console.log(selectedData)
			let commodityData  = await getStock(selectedData)
			commodityData = await checkBasicPrice(commodityData)
			onConfirm(commodityData)
			closeModal()
		})
	}

	return (
		<Modal
			open={open}
			title="选择其他外仓发货单商品"
			onCancel={closeModal}
			width={1400}
			footer={
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
					<span>已选择{selectedRowKeys.length}项</span>
					<Space size={16}>
						<Button type="primary" ghost onClick={closeModal}>
							取消
						</Button>
						<Button type="primary" onClick={onOk}>
							确定
						</Button>
					</Space>
				</div>
			}
		>
			<Form form={form}>
				<Form.List name={'otherWarehouse'}>
					{() => {
						return (
							<Table
								columns={columns}
								dataSource={form.getFieldValue('otherWarehouse')}
								loading={loading}
								pagination={false}
								rowKey="deliveryInfoDetailCode" //  都是新商品（外仓单商品），所以key是deliveryInfoDetailCode
								rowSelection={{ type: 'checkbox', ...rowSelection }}
							></Table>
						)
					}}
				</Form.List>
			</Form>
		</Modal>
	)
}

export default ChooseOtherWarehouse
