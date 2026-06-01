import { ICommodityInfo, ICommodityTableItem } from "../../interface";
import { Descriptions, Form, Input, Popover, Space, Typography } from "antd";
import { ColumnsType } from "@/components/table-config/interface";
import { dict } from "../../config";
import { InfoCircleOutlined } from "@ant-design/icons";
import { FormInstance } from "@/components/form-render";
import dayjs from "dayjs";
import { CSSProperties, RefObject } from "@shared/deps/react";

const MECHANICAL_ELECTRICAL_DELIVERY_TYPES = ['1', '2', '3', '6']

const ellipsisTextStyle: CSSProperties = {
	display: 'block',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap'
}

const renderText = (text?: string | number) => {
	if (text || text === 0) {
		return (
			<Popover content={text} placement="topLeft">
				<span style={ellipsisTextStyle}>{text}</span>
			</Popover>
		)
	}
	return '--'
}

//  商品明细列表
export const getCommodityColumns = (
	commodityInfo: ICommodityInfo,
	removeData: (record: ICommodityTableItem) => void,
	openOtherWarehouse: (record: ICommodityTableItem) => void,
	inventoryDisplay: boolean,
	deliveryId: number,
	baseForm: RefObject<FormInstance>,
	orderType: number,
	isPendingApproval?: boolean,
): ColumnsType<ICommodityTableItem> => {
	const inventoryColumns = dict?.map?.order_warehouse_info?.map((i: { label: string; value: string }) => {
		return { title: i.label, dataIndex: i.value, width: i.label.length * 30 }
	})
	const deliveryType = baseForm.current?.getValues().deliveryType
	const showRelatedColumns =
		commodityInfo?.isMechanicalElectricalCompany === true &&
		MECHANICAL_ELECTRICAL_DELIVERY_TYPES.includes(String(deliveryType))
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
			hidden: commodityInfo?.isOperate || isPendingApproval,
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
			title: '网批订单号',
			dataIndex: 'wpOrderCode',
			ellipsis: {
				showTitle: false
			},
			width: 150,
			render: (text: string) => {
				return text ? (
					<Popover content={text} placement="topLeft">
						<span>{text}</span>
					</Popover>
				) : (
					'--'
				)
			}
		},

		{
			title: '网批订单行号',
			dataIndex: 'wpOrderLineCode',
			ellipsis: {
				showTitle: false
			},
			width: 150,
			render: (text: string) => {
				return text ? (
					<Popover content={text} placement="topLeft">
						<span>{text}</span>
					</Popover>
				) : (
					'--'
				)
			}
		},
		{
			title: '采购编码',
			dataIndex: 'purchaseCode',
			ellipsis: {
				showTitle: false
			},
			width: 150,
			render: (text: string) => {
				return text ? (
					<Popover content={text} placement="topLeft">
						<span>{text}</span>
					</Popover>
				) : (
					'--'
				)
			}
		},
		{
			title: '单位',
			dataIndex: 'unit',
			ellipsis: {
				showTitle: false
			},
			width: 100,
			render: (text: string) => {
				return text ?? '--'
			}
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
		},
		{
			title: '价格类型',
			dataIndex: 'commodityPriceType',
			width: 280,
			ellipsis: {
				showTitle: false
			},
			required: true
		},
		{
			title: (
				<>
					<span style={{ color: 'red' }}>*</span>关联合同
				</>
			),
			dataIndex: 'relatedContractInfoId',
			width: 220,
			required: true,
			hidden: !showRelatedColumns
		},
		{
			title: (
				<>
					<span style={{ color: 'red' }}>*</span>关联报价单
				</>
			),
			dataIndex: 'relatedFinanceQuotationPriceListId',
			width: 260,
			required: true,
			hidden: !showRelatedColumns
		},
		{
			title: '报价单商品未发数量',
			dataIndex: 'relatedQuotationUnshippedQty',
			width: 160,
			hidden: !showRelatedColumns,
			render: renderText
		},
		{
			title: '报价单商品型号',
			dataIndex: 'relatedQuotationCommodityModel',
			width: 160,
			hidden: !showRelatedColumns,
			render: renderText
		},
		{
			title: '报价单商品编码',
			dataIndex: 'relatedQuotationCommodityCode',
			width: 160,
			hidden: !showRelatedColumns,
			render: renderText
		},
		{
			title: '报价单商品生产用编码',
			dataIndex: 'relatedQuotationProductionCode',
			width: 180,
			hidden: !showRelatedColumns,
			render: renderText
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
			required: true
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
