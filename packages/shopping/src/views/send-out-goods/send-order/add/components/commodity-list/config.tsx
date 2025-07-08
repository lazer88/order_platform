import { ICommodityInfo, ICommodityTableItem } from "../../interface";
import { Descriptions, Form, Input, Popover, Space, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import { dict } from "../../config";
import { InfoCircleOutlined } from "@ant-design/icons";
import { FormInstance } from "@/components/form-render";
import dayjs from "dayjs";
import { RefObject } from "@shared/deps/react";

//  商品明细列表
export const getCommodityColumns = (
	commodityInfo: ICommodityInfo,
	removeData: (record: ICommodityTableItem) => void,
	openOtherWarehouse: (record: ICommodityTableItem) => void,
	inventoryDisplay: boolean,
	deliveryId: number,
	baseForm: RefObject<FormInstance>,
	orderType: number,
): ColumnsType<ICommodityTableItem> => {
	const inventoryColumns = dict?.map?.order_warehouse_info?.map((i: { label: string; value: string }) => {
		return { title: i.label, dataIndex: i.value, width: i.label.length * 30 }
	})
	const columns: ColumnsType<ICommodityTableItem> = [
		{
			width: 90,
			title: '序号',
			dataIndex: 'key',
			fixed: 'left',
			render: (text: string, record: ICommodityTableItem, index: number) => <>{index + 1}</>
		},

		{
			title: '操作',
			width: 210,
			fixed: 'left' as any,
			hidden: commodityInfo?.isOperate,
			render: (text: string, record: ICommodityTableItem, index: number) => (
				<Space>
					<Typography.Text type="danger" style={{ cursor: 'pointer' }} onClick={() => removeData(record)}>
						移除
					</Typography.Text>
					{record?.isOtherExternalWarehouseCommodity === true && (
						<Typography.Link onClick={() => openOtherWarehouse(record)}>选择其他外仓单商品</Typography.Link>
					)}
				</Space>
			)
		},
		{
			title: '订单号',
			dataIndex: 'orderInfoCode',
			ellipsis: {
				showTitle: false
			},
			width: 150,
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '设备运达地点',
			dataIndex: 'orderEquipmentDeliveryAddressDTO',
			width: 150,
			hidden: orderType !== 4,
			ellipsis: {
				showTitle: false
			},
			render: (text: any) => {
				const { provinceName, cityName, areaName, detailedAddress } = text ?? {}
				const content = `${provinceName}${cityName}${areaName}${detailedAddress}`
				return text ? (
					<Popover content={content} placement="topLeft">
						<span>{content}</span>
					</Popover>
				) : (
					'--'
				)
			}
		},
		{
			title: '项目编号',
			dataIndex: 'opptyProjectInfoDTO',
			width: 150,
			hidden: orderType !== 4,
			ellipsis: {
				showTitle: false
			},
			// render: (text: any, record: ICommodityTableItem) => {
			// 	if (text) {
			// 		const {
			// 			projectCode,
			// 			name,
			// 			participationMode,
			// 			projectType,
			// 			contractUnitName,
			// 			executiveSubjectName,
			// 			opptyProjectAddressDTOS
			// 		} = text ?? {}
			// 		let address: string[] = []
			// 		opptyProjectAddressDTOS?.forEach(
			// 			(i: { provinceName: string; cityName: string; downtownName: string; detailAdress: string }) => {
			// 				const { provinceName, cityName, downtownName, detailAdress } = i
			// 				address.push(`${provinceName}${cityName}${downtownName}${detailAdress}`)
			// 			}
			// 		)
			// 		const Content = () => {
			// 			return (
			// 				<div style={{ width: '400px' }}>
			// 					<Descriptions column={1}>
			// 						<Descriptions.Item label="项目编号">{projectCode}</Descriptions.Item>
			// 						<Descriptions.Item label="项目名称">{name}</Descriptions.Item>
			// 						<Descriptions.Item label="总部参与方式">
			// 							{dict.oppty_participation_mode[participationMode]}
			// 						</Descriptions.Item>
			// 						<Descriptions.Item label="项目类型">
			// 							{dict.oppty_project_type[projectType]}
			// 						</Descriptions.Item>
			// 						<Descriptions.Item label="合同单位">{contractUnitName}</Descriptions.Item>
			// 						<Descriptions.Item label="执行单位">{executiveSubjectName}</Descriptions.Item>
			// 						<Descriptions.Item label="项目地址">{address.join(',')}</Descriptions.Item>
			// 					</Descriptions>
			// 				</div>
			// 			)
			// 		}
			// 		return (
			// 			<Popover content={<Content />} placement="topLeft">
			// 				<span>{projectCode}</span>
			// 			</Popover>
			// 		)
			// 	} else {
			// 		return '--'
			// 	}
			// }
		},
		{
			title: (
				<div>
					发货单号
					<Popover content="当前单号为发往外仓的发货单号">
						<InfoCircleOutlined style={{ cursor: 'pointer' }} />
					</Popover>
				</div>
			),
			width: 150,
			dataIndex: 'orderDeliveryInfoCode',
			hidden: baseForm.current?.getValues().deliveryType !== '6',
			ellipsis: {
				showTitle: false
			},
			render: (text: string, record: ICommodityTableItem) => {
				/*
						外仓提货，创建时：发货单号是orderDeliveryInfoCode，编辑时，编辑回填的数据发货单号是externalWarehouseDeliveryCode，
						通过externalWarehouseDeliveryCode来判断是外仓提货商品（已创建外仓提货的，编辑回显的）还是外仓单商品（未创建外仓提货的，创建时，或者编辑时新选的）
						外仓提货，新数据和旧数据的区别在于，旧数据才有externalWarehouseDeliveryDetailCode字段
						*/
				const value =
					baseForm.current?.getValues().deliveryType === '6' &&
					deliveryId &&
					record.externalWarehouseDeliveryCode
						? record.externalWarehouseDeliveryCode
						: text
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '发货单行号',
			dataIndex: 'deliveryInfoDetailCode',
			ellipsis: {
				showTitle: false
			},
			width: 165,
			hidden: baseForm.current?.getValues().deliveryType !== '6',
			render: (text: string, record: ICommodityTableItem) => {
				const value =
					baseForm.current?.getValues().deliveryType === '6' &&
					deliveryId &&
					record.externalWarehouseDeliveryDetailCode
						? record.externalWarehouseDeliveryDetailCode
						: text
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '订单类型',
			dataIndex: 'orderType',
			width: 120,
			render: (text: number) =>
				dict.map.order_type?.find((i: { value: string }) => i.value === text?.toString())?.label
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			ellipsis: {
				showTitle: false
			},
			width: 135,
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			width: 135,
			// render: (text: string, record: ICommodityTableItem, index: number) => {
			// 	return (
			// 		<Form.Item
			// 			name={[index, 'commodityCode']}
			// 			rules={[
			// 				{
			// 					validator: async (rule, value) => {
			// 						if (record?.commodityCode === null) {
			// 							throw new Error('未有商品编码，无法发货，请移除')
			// 						}
			// 					}
			// 				}
			// 			]}
			// 		>
			// 			{text === null ? '暂无' : showStringByLength(text, 12)}
			// 		</Form.Item>
			// 	)
			// }
		},
		{
			title: '规格',
			dataIndex: 'displayName',
			width: 135,
			render: (text: string, record: ICommodityTableItem) => {
				const tipValue = record?.commoditySpecifications
					? JSON.parse(record?.commoditySpecifications)
							.map((i: { name: string; value: string }) => {
								return `${i.name}：${i.value}`
							})
							.join('；')
					: ''
				return (
					<>
						{text ? (
							<Popover
								content={
									<div>
										<div style={{ borderBottom: '1px solid #ecebf0' }}>{record?.displayName}</div>
										<div>{tipValue}</div>
									</div>
								}
								placement="topLeft"
							>
								{text?.length > 12 ? `${text.slice(0, 12)}...` : text}
							</Popover>
						) : (
							'--'
						)}
					</>
				)
			}
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) =>
				text ? (
					<Popover content={text} placement="topLeft">
						{text}
					</Popover>
				) : (
					'--'
				)
		},
		{
			title: '批次号',
			dataIndex: 'batchNum',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) =>
				text ? (
					<Popover content={text} placement="topLeft">
						{text}
					</Popover>
				) : (
					'--'
				)
		},
		{
			title: '价格(元)',
			dataIndex: 'commodityPrice',
			width: 160,
			align: 'right',
			// render: (text: number, record: ICommodityTableItem) => {
			// 	/*
			// 			价格展示逻辑：
			// 			1.noPriceAvailable为true，前端展示暂无二字
			// 			2.noPriceAvailable为false，isShowPrice为true时,展示'--,--',
			// 			3.isShowPrice为false或null时,展示commodityPrice
			// 			*/
			// 	return (
			// 		<>
			// 			{record?.isEstimatedPrice === true && (
			// 				<span
			// 					style={{
			// 						border: '1px solid #f03c3c',
			// 						borderRadius: '16px',
			// 						padding: '2px 4px',
			// 						color: '#F03C3C',
			// 						background: '#fdebeb',
			// 						marginRight: '6px'
			// 					}}
			// 				>
			// 					预估
			// 				</span>
			// 			)}
			// 			<span>
			// 				{(record?.noPriceAvailable === true && '暂无') ||
			// 					(record?.isShowPrice === true && '￥--.--') ||
			// 					(text && toPrice(text))}
			// 			</span>
			// 		</>
			// 	)
			// }
		},
		{
			title: '价格类型',
			dataIndex: 'commodityPriceType',
			width: 280,
			ellipsis: {
				showTitle: false
			},
			// render: (text: number, record: ICommodityTableItem, index: number) => {
			// 	//  优先级：noPriceAvailable>isPriceTypeIsNone>priceType>specifiedPriceType>commodityPriceType
			// 	const content = (
			// 		<>
			// 			{((record?.noPriceAvailable === true || record?.isPriceTypeIsNone === true) && '暂无') ||
			// 				(record?.priceType && record?.priceType) || ( //  存在价格申请单时,要展示的价格类型
			// 					<>
			// 						<span>
			// 							{dict.map.commodity_price_type.find(
			// 								(i: { label: string; value: string }) => i.value === text?.toString()
			// 							)?.label || ''}
			// 						</span>
			// 						{record?.specifiedPriceName && ( //  价格类型为指定价的展示
			// 							<span>({record?.specifiedPriceName})</span>
			// 						)}
			// 					</>
			// 				)}
			// 		</>
			// 	)
			// 	return record?.isShowPriceTypeOptions === true &&
			// 		!commodityInfo?.isOperate &&
			// 		record?.orderType !== 4 ? (
			// 		<Form.Item name={[index, 'customizeType']} rules={[{ message: '请选择价格类型', required: true }]}>
			// 			<PriceTypeSelect
			// 				record={record}
			// 				commodityInfo={commodityInfo}
			// 				deliveryId={deliveryId}
			// 				rowIndex={index}
			// 				getPayableAmount={getPayableAmount}
			// 			/>
			// 		</Form.Item>
			// 	) : (
			// 		<Popover content={content} placement="topLeft">
			// 			{content}
			// 		</Popover>
			// 	)
			// }
		},
		{
			title: (
				<div>
					下单数量
					{baseForm.current?.getValues().deliveryType === '6' && (
						<Popover content="下单数量：来自该发货单发往外仓的商品数量">
							<InfoCircleOutlined style={{ cursor: 'pointer' }} />
						</Popover>
					)}
				</div>
			),
			width: 105,
			dataIndex: 'commodityTotalQty',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '产地',
			width: 120,
			dataIndex: 'productionBase',
			render: (text: string) => <>{text ? dict.order_warehouse_info?.[text] : '--'}</>
		},
		{
			title: '排产时间',
			width: 160,
			dataIndex: 'productionScheduleDate',
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			title: '完工数量',
			width: 120,
			dataIndex: 'completionQty',
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '可申请数量',
			dataIndex: 'notShippedQtySum',
			width: 105,
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '本次申请数量',
			dataIndex: 'commodityQty',
			width: 120,
			// render: (text: string, record: ICommodityTableItem, index: number) => {
			// 	return (
			// 		<Form.Item
			// 			name={[index, 'commodityQty']}
			// 			initialValue={text}
			// 			rules={[
			// 				{
			// 					required: true,
			// 					validator: async (rule, value) => {
			// 						if (value > record?.notShippedQtySum) {
			// 							throw new Error('不能超过可申请数量')
			// 						}
			// 					}
			// 				},
			// 				({ getFieldValue }) => {
			// 					const tableData = getFieldValue('commodityDetails')
			// 					return {
			// 						required: true,
			// 						validator: async (rule, value) => {
			// 							let totalCommodityQty = 0
			// 							tableData?.forEach(
			// 								(i: {
			// 									commodityQty: string
			// 									availableQty: number
			// 									priceApplicationPriceListId?: number
			// 								}) => {
			// 									if (
			// 										record?.priceApplicationPriceListId ===
			// 										i?.priceApplicationPriceListId
			// 									) {
			// 										totalCommodityQty += Number(i.availableQty)
			// 											? Number(i.commodityQty)
			// 											: 0 //  将关联了价格申请单的申请数量加起来，注意是同一个价格申请清单priceApplicationPriceListId
			// 									}
			// 								}
			// 							)
			// 							if (
			// 								totalCommodityQty &&
			// 								record?.availableQty &&
			// 								record?.priceApplicationPriceListId &&
			// 								totalCommodityQty > record?.availableQty
			// 							) {
			// 								throw new Error('不能超过价格申请单可用数量')
			// 							}
			// 						}
			// 					}
			// 				},
			// 				{
			// 					validator: async (rule, value) => {
			// 						if (/[^0-9]/.test(value)) {
			// 							throw new Error('请输入数字')
			// 						} else if (value && +value == 0) {
			// 							throw new Error('最低数量不能小于1')
			// 						}
			// 					}
			// 				},
			// 				{ required: true, message: '请填写本次申请数量' }
			// 			]}
			// 		>
			// 			<Input
			// 				style={{ width: '80px' }}
			// 				disabled={commodityInfo.isOperate}
			// 				onBlur={getPayableAmount}
			// 			></Input>
			// 		</Form.Item>
			// 	)
			// }
		},
		{
			title: '库存',
			hidden: !inventoryDisplay,
			children: inventoryColumns,
			onHeaderCell: () => {
				return {
					style: {
						borderBottom: '1px solid #edecf1'
					}
				}
			}
		},
		{
			title: '已申请数量',
			dataIndex: 'requestedShipmentQty',
			width: 105,
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '已发货数量',
			dataIndex: 'shippedQty',
			width: 105,
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		},
		{
			title: '已签收数量',
			dataIndex: 'signedQty',
			width: 105,
			render: (text: number) => <>{text || text == 0 ? text : 0}</>
		}
	]
	return columns
}