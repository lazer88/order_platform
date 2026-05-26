import { getDictInfo, showStringAndTitleByLength, showStringByLength, toPrice } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import { Typography, Space, Tag, Popover, message } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { ReactNode } from '@shared/deps/react'
import { beautySpecification } from '@/views/approval/order-info/view/approve/const'
import { getBtnJurisdiction } from '@/utils/common'
import { listConsultApproval } from '@/api/order-management/order/approve'
import FileShow from '@/components/file-show'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { SetState } from '@shared/deps/ahooks'
import { MyModal } from './components/commodity-detail'

const dict = await getDictInfo(
	'commodity_attribute,commodity_price_type,finance_price_application_scene_type',
	false,
	STRUCTURE.OBJECT
)

export const getGoodsListColumns = (
	openModal: (e: any) => void,
	setDrawerConfig: any,
	data: any,
	isSecondOrder: boolean,
	setEditModal?: SetState<MyModal>,
	setMaterialModal?: SetState<any>
) => {
	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			width: 100,
			fixed: 'left',
			render: (text: string, record: any, index: number) => {
				const showCustomize = record?.isCustomize == 1 && !isSecondOrder
				const showMaterial = record?.attachedMaterialList?.length > 0
				if (!showCustomize && !showMaterial) return <>--</>
				return (
					<Space size={8}>
						{showCustomize && <Typography.Link onClick={() => openModal(record)}>定制要求</Typography.Link>}
						{showMaterial && (
							<Typography.Link
								onClick={() =>
									setMaterialModal?.({
										open: true,
										data: record
									})
								}
							>
								查看物料
							</Typography.Link>
						)}
					</Space>
				)
			}
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			width: 170
		},
		{
			title: '商品编码',
			width: 170,
			dataIndex: 'commodityCode',
			render: (text: string, record) => {
				return (
					<div style={{ display: 'flex', alignItems: 'center' }}>
						<span>{text}</span>
						{record?.orderInfoLineUpdateRecordDTOList?.findIndex(
							(v: { updateType: number }) => v?.updateType == 1
						) > -1 && (
							<span
								style={{ marginLeft: '6px', fontSize: '18px', cursor: 'pointer' }}
								onClick={() =>
									setEditModal?.({
										open: true,
										tableData: record?.orderInfoLineUpdateRecordDTOList?.filter(
											(v: { updateType: number }) => v?.updateType == 1
										)
									})
								}
							>
								<ExclamationCircleOutlined />
							</span>
						)}
					</div>
				)
			}
		},
		{
			width: 170,
			title: '网批订单号',
			dataIndex: 'wpOrderCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			width: 170,
			title: '工程单号',
			dataIndex: 'wpProjectCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			title: '规格',
			dataIndex: 'commoditySpecifications',
			width: 170,
			render: (text: string, record: any) => (
				<>
					{text ? (
						<span>{showStringAndTitleByLength(record?.displayName, 12, beautySpecification(text))}</span>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			width: 170,
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		...(isSecondOrder
			? []
			: [
					{
						width: 110,
						title: '机外余压值',
						dataIndex: 'externalResidualPressure',
						render: (text: string) => <>{text ? text : '--'}</>
					},
					{
						width: 140,
						title: '排产-批次号',
						dataIndex: 'batchNum',
						render: (text: string) => <>{text ? text : '--'}</>
					},
					{
						width: 140,
						title: '排产-物料编码',
						dataIndex: 'materialCode',
						render: (text: string, record: any) => {
							return (
								<div style={{ display: 'flex', alignItems: 'center' }}>
									<span>{text ? text : '--'}</span>
									{record?.orderInfoLineUpdateRecordDTOList?.findIndex(
										(v: { updateType: number }) => v?.updateType == 3
									) > -1 && (
										<span
											style={{ marginLeft: '6px', fontSize: '18px', cursor: 'pointer' }}
											onClick={() =>
												setEditModal?.({
													open: true,
													tableData: record?.orderInfoLineUpdateRecordDTOList?.filter(
														(v: { updateType: number }) => v?.updateType == 3
													)
												})
											}
										>
											<ExclamationCircleOutlined />
										</span>
									)}
								</div>
							)
						}
					},
					{
						width: 140,
						title: '排产-生产用编码',
						dataIndex: 'productionScheduleCode',
						render: (text: string, record: any) => {
							return (
								<div style={{ display: 'flex', alignItems: 'center' }}>
									<span>{text ? text : '--'}</span>
									{record?.orderInfoLineUpdateRecordDTOList?.findIndex(
										(v: { updateType: number }) => v?.updateType == 2
									) > -1 && (
										<span
											style={{ marginLeft: '6px', fontSize: '18px', cursor: 'pointer' }}
											onClick={() =>
												setEditModal?.({
													open: true,
													tableData: record?.orderInfoLineUpdateRecordDTOList?.filter(
														(v: { updateType: number }) => v?.updateType == 2
													)
												})
											}
										>
											<ExclamationCircleOutlined />
										</span>
									)}
								</div>
							)
						}
					}
			  ]),

		{
			title: '是否标品',
			dataIndex: 'commodityAttribute',
			width: 140,
			render: (text: number) => (
				<span style={{ color: text && text == 2 ? '#F1761C' : '#503FA6', fontWeight: 600 }}>
					{text ? dict?.commodity_attribute[text] : ''}
				</span>
			)
		},
		...(isSecondOrder
			? []
			: [
					{
						title: '是否定制',
						width: 140,
						dataIndex: 'isCustomize',
						render: (text: number) => <>{text == 1 ? '定制' : '非定制'}</>
					}
			  ]),
		{
			title: '下单数量',
			width: 100,
			dataIndex: 'commodityTotalQty',
			render: (text: number) => <>{text ? text : 0}</>
		},
		{
			title: '已取消数量',
			width: 140,
			dataIndex: 'canceledQty',
			render: (text: number) => <>{text ? text : 0}</>
		},
		{
			title: '价格(元)',
			width: 180,
			align: 'right',
			dataIndex: 'commodityPrice',
			render: (text: number | null, record: any) => {
				let { refundedSupplemented, isEstimatedPrice, estimatedPriceStr } = record
				const config: Record<string, boolean> = {
					1: refundedSupplemented,
					2: isEstimatedPrice
				}
				const values: Record<string, ReactNode> = {
					1: (
						<Popover
							content={`预估价￥${estimatedPriceStr ? toPrice(estimatedPriceStr) : '￥--.--'}`}
							trigger="hover"
						>
							<Tag
								color="success"
								style={{ borderRadius: '15px', border: '1px solid #45AF2E', cursor: 'pointer' }}
							>
								已退补
							</Tag>
						</Popover>
					),
					2: (
						<Tag color="error" style={{ borderRadius: '15px', border: '1px solid #f03c3c' }}>
							预估
						</Tag>
					)
				}
				return (
					<div>
						{Object.keys(config)
							.map(key => config[key] && values[key])
							.find(e => e) ?? ''}
						<span style={{ color: '#F1761C' }}>
							{record?.noNeedToPayed && !isSecondOrder ? '--' : text ? toPrice(+text) : '￥--.--'}
						</span>
					</div>
				)
			}
		},
		{
			title: '价格类型',
			align: 'right',
			width: 170,
			dataIndex: 'commodityPriceType',
			render: (text: string, record: any) => {
				const {
					noNeedToPayed,
					sceneType,
					priceApplicationCode,
					commodityPriceType,
					specifiedPriceName,
					specifiedPriceType
				} = record ?? {}
				const config: Record<string, boolean> = {
					1: !!noNeedToPayed && !isSecondOrder,
					2: !!sceneType,
					3: +commodityPriceType === 1,
					4: !!(specifiedPriceType && specifiedPriceName)
				}
				const values: Record<string, ReactNode> = {
					1: '--',
					2: `${dict?.finance_price_application_scene_type[sceneType + '']}申请单(${priceApplicationCode})`,
					3: `${dict?.commodity_price_type[commodityPriceType + '']}`,
					4: (
						<span>
							{dict?.commodity_price_type[specifiedPriceType + '']}(
							{showStringByLength(specifiedPriceName, 6)})
						</span>
					)
				}
				return (
					Object.keys(config)
						.map(item => config[item] && values[item])
						.find(e => e) ?? '--'
				)
			}
		},
		{
			title: '供货期(天)',
			width: 140,
			dataIndex: 'deliveryPeriod',
			render: (text: number) => <>{text ? text : 0}</>
		},
		...((data?.orderType == 2 && data?.productLine == 1) || data?.orderType == 4
			? [
					// 点击之后弹出 货期咨询 详情
					{
						title: '特殊咨询单号',
						width: 140,
						dataIndex: 'specialInquiryNumber',
						render: (text: number, record: any) => (
							<Typography.Link
								onClick={async () => {
									try {
										// 调用接口获取 processInstanceId
										const res = await listConsultApproval({
											consultId: record?.consultOrderDeliveryId,
											sourceType: 2 //1-订单客户端 2-订单管理端
										})
										const processInstanceId = res?.data?.processInstanceId
										setDrawerConfig({
											open: true,
											type: 2,
											state: {
												id: record.consultOrderDeliveryId,
												processInstanceId,
												showType: 'see',
												consultType: data?.orderType == 4 ? 7 : 3
											},
											statusActionList: [],
											footer: void 0
										})
									} catch (error: any) {
										message.error(error?.response?.data?.msg)
										console.error('获取 processInstanceId 失败:', error)
									}
								}}
							>
								{text || '-'}
							</Typography.Link>
						)
					}
			  ]
			: []),
		{
			title: '备注',
			width: 140,
			dataIndex: 'notes',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			title: '选型报告/参数表文件',
			width: 170,
			dataIndex: 'orderFileDTOList',
			render: value => {
				let selectFile = value
					?.filter((v: { classification: number }) => v.classification === 3)
					?.map((item: { ossUrl: any }) => ({ ...item, src: item.ossUrl }))
				return selectFile?.length ? <FileShow showNum={1} file={selectFile}></FileShow> : '--'
			}
		},
		{
			title: '图纸',
			width: 170,
			dataIndex: 'orderFileDTOList',
			render: value => {
				let selectFile = value
					?.filter((v: { classification: number }) => v.classification === 4)
					?.map((item: { ossUrl: any }) => ({ ...item, src: item.ossUrl }))
				return selectFile?.length ? <FileShow showNum={1} file={selectFile}></FileShow> : '--'
			}
		}
	]
	return columns
}
