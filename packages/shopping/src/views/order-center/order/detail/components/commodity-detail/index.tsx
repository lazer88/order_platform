import { useState, useEffect, ReactNode } from '@shared/deps/react'
import { Typography, Table, Form, Tooltip, message, Modal, Space, Button, Descriptions } from '@shared/deps/antd'
import { useSetState, useResetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import { editOrderGoods, getCustomizedByOrderLineId, pageList, listConsultApproval } from '@/api/order/detail'
import { ColumnsType } from '@shared/deps/antd'
import { getDictDetails, showStringAndTitleByLength, showStringByLength, toPrice } from '@/utils/common'
import CustomerAdd from '@/components/customer-add'
import { useBoolean } from '@/hooks'
import CustomizedModal from '@/views/order-center/order/components/customized-modal'
import { customizedObj } from '@/views/order-center/order/create/interface'
import { ObjectStructure } from '@/utils/dict.handler'
import modules from './index.module.scss'
import { beautySpecification } from '../../const'
import TableConfig from '@/components/table-config'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
import FileShow from '@/components/file-show'
import ProdectSelectDraw from '@/views/consult/consult-commercial-tools/see'
import { IProjectOpen } from '@/views/consult/consult-commercial-tools/interface'
import { Drawer } from 'antd/lib'
import dayjs from '@shared/deps/dayjs'

type Data = {
	loading: boolean
	data: any[]
	total: number
}
type State = {
	commodityModel: string
	commodityCode: string
}

type props = {
	id: number
	detail: any
}

const dict = await getDictDetails(
	'commodity_attribute,commodity_price_type,finance_price_application_scene_type,order_file_classification',
	false,
	ObjectStructure
)

export default function index(props: props) {
	const { id, detail } = props
	const [form] = Form.useForm()
	const [edit, setEdit] = useState(false)
	const [projectOpen, setProjectOpen] = useSetState<IProjectOpen>({ id: '', open: false, type: 'see' })
	const [open, onOpen] = useBoolean(false)
	const [showColumn, onShowColumn] = useBoolean(false)
	const [state, setState] = useResetState<customizedObj>(undefined)
	const [params, setParams, resetParams] = useResetState({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})
	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: Pick<IConsultFobListItem, 'consultType' | 'id' | 'processInstanceId'> | undefined
	}>({
		open: false,
		data: undefined
	})
	const [materialModal, setMaterialModal] = useSetState<{
		open: boolean
		data: any
	}>({
		open: false,
		data: []
	})

	useEffect(() => {
		setEdit(false)
		form.resetFields()
	}, [])
	useEffect(() => {
		if (id) {
			init()
		}
	}, [params, id])

	const init = () => {
		setTableData({
			loading: true
		})
		const obj = {
			orderInfoId: id,
			...params
		}
		pageList(obj)
			.then((res: any) => {
				const { code, data } = res
				let { records, total } = data
				if (code === '00000') {
					setTableData({
						loading: false,
						data: records,
						total
					})
					let showCustomize = records?.some((i: any) => i.isCustomize == 1)
					let showMaterial = records?.some((i: any) => i.attachedMaterialList?.length)
					let show = showCustomize || showMaterial
					show && detail.orderType !== 4
						? onShowColumn.on()
						: showMaterial
						? onShowColumn.on()
						: onShowColumn.off()
				}
			})
			.finally(() => {
				setTableData({
					loading: false
				})
			})
	}
	console.log(tableData.data, materialModal.data)

	const openModal = async (record: any) => {
		// if(detail?.)
		let res: any = await getCustomizedByOrderLineId(record.id)
		if (res.code == '00000') {
			let { data } = res
			let obj = {
				commodityModel: record.commodityModel,
				commodityCode: record.commodityCode,
				infoVO: data?.orderInfoLineCustomizedItemDTOS,
				relatedFileList: data?.orderInfoLineCustomizedFileDTOS?.map((v: { fileName: string }) => ({
					...v,
					name: v.fileName
				})),
				isUserCustomization: data?.orderInfoLineCustomizedDTO?.isUserCustomization, // 是否用户自定义1是0否
				userCustomizationContent: data?.orderInfoLineCustomizedDTO?.userCustomizationContent // 用户自定义内容
			}
			setState(obj)
			onOpen.on()
		}
		// setState({
		// 	commodityId: record.id,
		// 	commodityModel: record.commodityModel,
		// 	commodityCode: record.commodityCode
		// })
		// onOpen.on()
	}

	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			align: 'center',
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
				const showCustomize = record?.isCustomize == 1 && detail.orderType !== 4
				const showMaterial = record?.attachedMaterialList?.length > 0
				if (!showCustomize && !showMaterial) return <>--</>
				return (
					<Space size={8}>
						{showCustomize && <Typography.Link onClick={() => openModal(record)}>定制要求</Typography.Link>}
						{showMaterial && (
							<Typography.Link
								onClick={() =>
									setMaterialModal({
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
			width: 140,
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			width: 140,
			dataIndex: 'commodityCode'
		},
		{
			title: '采购编码',
			width: 140,
			dataIndex: 'purchaseCode',
			render: (text: string) => <>{text ? text : '--'}</>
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
			width: 140,
			dataIndex: 'commoditySpecifications',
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
			title: '生产用编码',
			width: 140,
			dataIndex: 'productionCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			width: 110,
			title: '机外余压值',
			dataIndex: 'externalResidualPressure',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			width: 130,
			title: '排产-批次号',
			dataIndex: 'batchNum',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			width: 140,
			title: '排产-物料编码',
			dataIndex: 'materialCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			width: 140,
			title: '排产-生产用编码',
			dataIndex: 'productionScheduleCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			title: '是否标品',
			width: 140,
			dataIndex: 'commodityAttribute',
			render: (text: number) => (
				<span
					style={{
						color: text && text == 2 ? '#F1761C' : '#503FA6',
						fontWeight: 600
					}}
				>
					{text && dict?.commodity_attribute[text + '']}
				</span>
			)
		},
		...([4].includes(detail?.orderType)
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
			align: 'right',
			width: 140,
			dataIndex: 'commodityTotalQty',
			render: (text: number) => <>{text ? text : 0}</>
		},
		{
			title: '已取消数量',
			align: 'right',
			width: 140,
			dataIndex: 'canceledQty',
			render: (text: number) => <>{text ? text : 0}</>
		},
		{
			title: '价格(元)',
			width: 170,
			align: 'right',
			dataIndex: 'commodityPrice',
			render: (text: number | null, record: any) => {
				let { refundedSupplemented, isEstimatedPrice, estimatedPrice } = record
				const config: Record<string, boolean> = {
					1: refundedSupplemented,
					2: isEstimatedPrice
				}
				const values: Record<string, ReactNode> = {
					1: (
						<span className={modules.nature2}>
							<Tooltip title={`预估价：￥${estimatedPrice ? toPrice(estimatedPrice) : ''}`}>
								已退补
							</Tooltip>
						</span>
					),
					2: <span className={modules.nature}>预估</span>
				}
				return (
					<div>
						{Object.keys(config)
							.map(key => config[key] && values[key])
							.find(e => e) ?? ''}
						<span style={{ color: '#F1761C' }}>
							{record?.noNeedToPayed && !(detail?.orderType == 4)
								? '--'
								: text
								? toPrice(+text)
								: '￥--.--'}
						</span>
					</div>
				)
			}
		},
		{
			title: '价格类型',
			width: 170,
			dataIndex: 'commodityPriceType',
			render: (text: string, record: any) => (
				<>
					{record.noNeedToPayed && !(detail?.orderType == 4) ? (
						'--'
					) : (
						<>
							{record?.sceneType && record?.priceApplicationPriceCode ? (
								<span>
									{dict?.finance_price_application_scene_type[record?.sceneType]}
									申请单({record?.priceApplicationPriceCode})
								</span>
							) : (
								<>
									{record?.commodityPriceType == 1 ? (
										<span>{dict?.commodity_price_type[record?.commodityPriceType]}</span>
									) : (
										<span>
											{dict?.commodity_price_type[record?.commodityPriceType]}(
											{showStringByLength(record?.specifiedPriceName, 6)})
										</span>
									)}
								</>
							)}
						</>
					)}
				</>
			)
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			align: 'right',
			width: 140,
			render: (text: number) => <>{text ? text : 0}</>
		},
		...((detail?.orderType == 2 && detail?.productLine == 1) || [4, 5, 6].includes(detail?.orderType)
			? [
					{
						title: '特殊咨询单号',
						dataIndex: 'specialInquiryNumber',
						width: 140,
						render: (text: number, record: any) => (
							<Typography.Link
								onClick={async () => {
									try {
										if ([5, 6].includes(detail?.orderType)) {
											setProjectOpen({
												open: true,
												id: record?.consultOrderDeliveryId!,
												type: 'see'
											})
											return
										}
										// 调用接口获取 processInstanceId 管理端，客户端通用
										const res = await listConsultApproval({
											consultId: record?.consultOrderDeliveryId,
											sourceType: 1 //1-订单客户端 2-订单管理端
										})
										const processInstanceId = res?.data?.processInstanceId
										setCheckState({
											open: true,
											data: {
												id: record?.consultOrderDeliveryId,
												processInstanceId
											}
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
			dataIndex: 'orderFileDTOList',
			width: 170,
			render: value => {
				let selectFile = value
					?.filter((v: { classification: number }) => v.classification === 3)
					?.map((item: { ossUrl: any }) => ({ ...item, src: item.ossUrl }))
				return selectFile?.length ? <FileShow showNum={1} file={selectFile}></FileShow> : '--'
			}
		},
		{
			title: '图纸',
			dataIndex: 'orderFileDTOList',
			width: 170,
			render: value => {
				let selectFile = value
					?.filter((v: { classification: number }) => v.classification === 4)
					?.map((item: { ossUrl: any }) => ({ ...item, src: item.ossUrl }))
				return selectFile?.length ? <FileShow showNum={1} file={selectFile}></FileShow> : '--'
			}
		}
	]
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setParams((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	return (
		<>
			{/* <TitleBar label="商品明细" /> */}
			<Form form={form} component={false}>
				<TableConfig
					tableId={detail?.orderType + 'orderDetailCommodityDetail'}
					scroll={{ x: 2100 }}
					columns={showColumn ? columns : columns.filter((i: any) => i.dataIndex != 'operation')}
					rowKey={record => record.id}
					dataSource={tableData.data}
					loading={tableData.loading}
					pagination={{
						disabled: edit,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: params.size,
						current: params.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
				/>
			</Form>
			{/* <CustomerAdd
				open={open}
				disable={true}
				commodityId={state.commodityId}
				commodityModel={state.commodityModel}
				commodityCode={state.commodityCode}
				onClose={() => onOpen.off()}
			></CustomerAdd> */}
			<ProdectSelectDraw projectOpen={projectOpen} setProjectOpen={setProjectOpen}></ProdectSelectDraw>
			<CustomizedModal
				customizedDetail={state}
				open={open}
				onCancel={onOpen.off}
				onOk={onOpen.off}
				closeButtonProps={{ show: false }}
			></CustomizedModal>
			{checkState.open && (
				<CheckDrawer
					onClose={() =>
						setCheckState({
							open: false,
							data: undefined
						})
					}
					data={checkState.data}
					open={checkState.open}
				/>
			)}
			<Drawer
				title="物料信息"
				open={materialModal.open}
				width={800}
				footer={
					<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
						<Button type="default" onClick={() => setMaterialModal({ open: false, data: undefined })}>
							取消
						</Button>
						<Button type="primary" onClick={() => setMaterialModal({ open: false, data: undefined })}>
							确定
						</Button>
					</div>
				}
				onClose={() => setMaterialModal({ open: false, data: undefined })}
			>
				<Descriptions column={2} style={{ marginBottom: 20 }}>
					<Descriptions.Item label="商品编码">{materialModal?.data?.commodityCode}</Descriptions.Item>
					<Descriptions.Item label="更新时间">
						{materialModal?.data?.createdTime
							? dayjs(materialModal?.data?.createdTime).format('YYYY-MM-DD HH:mm:ss')
							: '--'}
					</Descriptions.Item>
				</Descriptions>
				<Table
					rowKey={(_, index) => String(index)}
					dataSource={materialModal.data?.attachedMaterialList || []}
					pagination={false}
					columns={[
						{
							title: '序号',
							width: 70,
							align: 'center',
							render: (_, __, index) => index + 1
						},
						{
							title: '物料名称',
							dataIndex: 'materialName',
							width: 180,
							render: (text: string) => text || '--'
						},
						{
							title: '物料编码',
							dataIndex: 'materialCode',
							width: 150,
							render: (text: string) => text || '--'
						},
						{
							title: '单位',
							dataIndex: 'unit',
							width: 100,
							render: (text: string, record: any) => text || record?.materialUnit || '--'
						},
						{
							title: '数量',
							dataIndex: 'quantity',
							width: 100,
							align: 'right',
							render: (text: number, record: any) => text ?? record?.hangingQty ?? '--'
						}
					]}
				/>
			</Drawer>
		</>
	)
}
