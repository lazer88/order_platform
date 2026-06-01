import useLocation from '@/hooks/use-location'
import { Table, Descriptions, Button, Modal, Form, Select, DatePicker, message } from '@shared/deps/antd'
import { useEffect, useMemo, useState, useImperativeHandle, forwardRef } from '@shared/deps/react'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import dayjs from '@shared/deps/dayjs'
import CustomerAdd from '@/components/customer-add'
import { useBoolean } from '@/hooks'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import {
	erpSingleStock,
	listWarehouseWaitProcessQuantity,
	omsSingleStock,
	orderApproveNumber,
	orderInfoLineExport
} from '@/api/order'
import { Item, getApproveGoodsListColumns, schedulColumns, stockColumns } from './const'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'

import { getCustomizedByOrderLineId } from '@/api/order/detail'
import { customizedObj } from '../create/interface'
import CustomizedModal from '../components/customized-modal'
import { downloadFileFromStream } from '@/utils'

// import { MyDrawerProps } from '@/views/consult/consult-order/futures'
// import Detail from '@/views/consult/consult-order/futures/detail'
// import DetailDunAn from '@/views/consult/consult-order/futures/detail-dunan'

const dict = await getDictDetails(
	`commodity_attribute,commodity_price_type,finance_price_application_scene_type,order_warehouse_info,order_file_classification`,
	false,
	ObjectMapStructure
)
console.log(dict, 'dict')
type props = {
	data: any
	processInstanceId: string
	plannedDeliveryTime: string
	permission: Permission
	isSecondOrder: boolean
}
type Permission = {
	editableFieldTags: string[]
	uneditableFieldTags: string[]
	visibleFieldTags: string[]
}
type StateCust = {
	commodityId: number
	commodityModel: string
	commodityCode: string
}
type SchedulTable = {
	[key: string]: number
}
interface Warehouse {
	warehouseCode: string
	sellableStockQuantity: number
	stockDisplayContent: string
	omsStockDisplayContent: string
	erpStockDisplayContent: string
	omsSellableStockQuantity: number
	erpSellableStockQuantity: number
}

interface DataItem {
	id: string | number
	wareHouses: Warehouse[]
	[key: string]: any
}

const Index = forwardRef((props: props, ref) => {
	const { data, processInstanceId, plannedDeliveryTime, permission, isSecondOrder } = props
	const { state } = useLocation()
	const canWarehouse =
		permission?.editableFieldTags.includes('appointDeliverBaseList') && data?.linkNodeInfo?.isDeliveryOnOrder
	const isWpOrder = data?.orderInfoLineDTOS?.[0]?.isNetApprovalNonstandardOrder
	const [form] = Form.useForm()
	const [form1] = Form.useForm()
	const [form2] = Form.useForm()
	const [open, onOpen] = useBoolean(false)
	const [showColumn, onShowColumn] = useBoolean(false)
	const [schedulTitle, setSchedulTitle] = useState('')
	const [schedulOpen, setSchedulOpen] = useBoolean(false)
	const [schedulTableData, setSchedulTableData] = useState<SchedulTable[]>([])
	const [warehouseOpen, setWarehouseOpen] = useBoolean(false)
	const [warehouseOpenBtn, setWarehouseOpenBtn] = useBoolean(true)
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [nowTime, setNowTime] = useState<number>() //更新表格
	const [tableData, setTableData] = useState<any[]>([])
	const [stateCust, setStateCust] = useResetState<customizedObj>(undefined)
	// const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: Pick<IConsultFobListItem, 'consultType' | 'id' | 'processInstanceId'> | undefined
	}>({
		open: false,
		data: undefined
	})
	const [loading, setLoading] = useBoolean(false)
	const columnsWith = (dict?.map?.order_warehouse_info?.length * 210) | 0
	const orderId = state?.businessKey || state?.id
	useEffect(() => {
		data?.expectedFinishTime &&
			form.setFieldsValue({
				expectedFinishTime: dayjs(dayjs(data.expectedFinishTime).format('YYYY-MM-DD'), 'YYYY-MM-DD')
			})
	}, [data?.expectedFinishTime])

	useImperativeHandle(ref, () => ({
		getTableForm: () => {
			return form1
		},
		canWarehouse,
		getExpectedFinishTime: () => {
			return {
				isEditable: isSecondOrder && !permission?.uneditableFieldTags.includes('expectedFinishTime'),
				form: form
			}
		}
	}))
	let warehouseOptions = useMemo(() => {
		console.log(dict)
		if (dict?.map?.order_warehouse_info?.length) {
			return dict?.map?.order_warehouse_info.map((val: { label: string; value: string }) => ({
				label: val.label + '--' + val.value,
				value: val.value
			}))
		} else return []
	}, [dict])
	useEffect(() => {
		let show = data?.orderInfoLineDTOS?.some((i: any) => i.isCustomize == 1) && !isSecondOrder
		if (show || canWarehouse) {
			onShowColumn.on()
		} else {
			onShowColumn.off()
		}
	}, [props.data, canWarehouse])
	useEffect(() => {
		const tableData =
			data?.orderInfoLineDTOS?.map((item: any) => {
				let obj: { [key: string]: string | number } = {}
				if (item?.orderFileApprovalVOList) {
					obj.orderFileTable = item?.orderFileApprovalVOList?.filter(
						(i: { classification: number }) => i.classification == 3
					)
					obj.orderFilePaper = item?.orderFileApprovalVOList?.filter(
						(i: { classification: number }) => i.classification == 4
					)
				}
				dict.map.order_warehouse_info?.forEach((i: { label: string; value: string }) => {
					obj[i.value] = 'isLoad'
					obj[`erp${i.value}`] = 'isLoad'
				})
				return { ...item, ...obj }
			}) || []
		setNowTime(+new Date())
		setTableData(tableData)
		data?.linkNodeInfo?.isDeliveryOnOrder && setTimeout(() => getWarehouseNumber(tableData), 100)
	}, [data?.orderInfoLineDTOS])
	const getWarehouseNumber = (oldTableData: any) => {
		if (oldTableData.length > 0) {
			const warehouseCodeList = dict.map.order_warehouse_info.map((i: { value: string }) => i.value)
			orderApproveNumber(orderId)
				.then(({ data }: { data: Array<{ id: string | number; warehouseStockDTOList: Warehouse[] }> }) => {
					const warehouseMap = data.reduce<Map<string | number, Warehouse[]>>((acc, item) => {
						acc.set(item.id, item.warehouseStockDTOList)
						return acc
					}, new Map())
					const updatedTableData = oldTableData.map((item: DataItem) => {
						const warehouseStockDTOList = warehouseMap.get(item.id)
						if (warehouseStockDTOList) {
							return warehouseStockDTOList.reduce(
								(acc, v) => {
									acc[v.warehouseCode] = v.omsStockDisplayContent
									acc[`erp${v.warehouseCode}`] = v.erpStockDisplayContent
									return acc
								},
								{ ...item }
							)
						} else {
							const updatedItem = {
								...item,
								...Object.fromEntries(warehouseCodeList.map((code: string) => [code, '无']))
							}
							return updatedItem
						}
					})
					console.log(updatedTableData, 'updatedTableData')
					setTableData(updatedTableData)
					setNowTime(+new Date())
				})
				.catch((err: any) => {
					const updatedTableData = oldTableData.map((item: DataItem) => ({
						...item,
						...Object.fromEntries(warehouseCodeList.map((code: string) => [code, '无法获取']))
					}))
					setTableData(updatedTableData)
					setNowTime(+new Date())
				})
		}
	}

	const openModal = async (record: any) => {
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
			setStateCust(obj)
			onOpen.on()
		}
	}
	const openStock = (record: any, item: Item) => {
		setSchedulTitle(item.label)
		setSchedulOpen.on()
		const getSingleStock = item.label.includes('(ERP库存)') ? erpSingleStock : omsSingleStock
		const obj = {
			...(record?.commodityAttribute == 2 ? { batch: record?.batchNum } : {}),
			channelOutletsId: data?.supplierOutletsId,
			commodityCode: record?.commodityCode,
			warehouseCode: item?.value
		}
		getSingleStock(obj).then(({ data }) => {
			setSchedulTableData(data)
		})
	}
	const openWarehouse = (record: { id: number }) => {
		setSelectedRowKeys([record.id])
		setWarehouseOpen.on()
	}
	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[]) => {
			selectedRowKeys?.length > 0 ? setWarehouseOpenBtn.off() : setWarehouseOpenBtn.on()
			setSelectedRowKeys(selectedRowKeys)
		},
		getCheckboxProps: (record: any) => ({
			disabled: !canWarehouse
		})
	}

	const handleOk = () => {
		form2.validateFields().then(data => {
			console.log(data, selectedRowKeys, 'data')
			const newData = tableData.map(item => {
				if (selectedRowKeys.includes(item.id)) {
					return { ...item, warehouseCode: data.warehouseCode }
				}
				return item
			})
			selectedRowKeys.forEach(key => {
				form1.setFieldValue([key, 'warehouseCode'], data.warehouseCode)
			})
			setTableData(newData)
			handleCancel()
		})
	}

	const handleCancel = () => {
		form2.resetFields()
		setWarehouseOpen.off()
	}
	const onExport = (orderInfoId: number) => {
		setLoading.on()
		orderInfoLineExport({ orderInfoId, processInstanceId })
			.then(res => {
				downloadFileFromStream(res?.data, `${data?.code}_商品明细_${dayjs().format('YYYY-MM-DD')}.xlsx`)
			})
			.finally(() => {
				setLoading.off()
			})
	}
	const getColumns = (showColumn: boolean) => {
		const columns = getApproveGoodsListColumns(
			canWarehouse,
			dict,
			data,
			openModal,
			openWarehouse,
			openStock,
			setCheckState,
			permission?.visibleFieldTags,
			isSecondOrder,
			isWpOrder
		)
		return showColumn ? columns : columns.filter((i: any) => i.dataIndex !== 'operation')
	}
	return (
		<div style={{ marginBottom: '16px' }}>
			<TitleBar label="商品明细" />
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,33.33%)' }}>
				<Descriptions>
					<Descriptions.Item label={'计划发货时间'}>
						{plannedDeliveryTime ? dayjs(plannedDeliveryTime).format('YYYY-MM-DD') : '-'}
					</Descriptions.Item>
				</Descriptions>
				{isSecondOrder && !permission?.uneditableFieldTags.includes('expectedFinishTime') && (
					<Form form={form}>
						<Form.Item
							label="预计完工时间"
							name="expectedFinishTime"
							rules={[{ required: true, message: '请填写预计完工时间' }]}
						>
							<DatePicker />
						</Form.Item>
					</Form>
				)}
				<Descriptions>
					{isSecondOrder &&
						data?.expectedFinishTime &&
						permission?.uneditableFieldTags.includes('expectedFinishTime') &&
						permission?.visibleFieldTags.includes('expectedFinishTime') && (
							<Descriptions.Item label={'预计完工时间'}>
								{data?.expectedFinishTime ? dayjs(data?.expectedFinishTime).format('YYYY-MM-DD') : '-'}
							</Descriptions.Item>
						)}
				</Descriptions>
			</div>
			{canWarehouse && (
				<Button
					type="primary"
					style={{ marginBottom: '16px' }}
					disabled={warehouseOpenBtn}
					onClick={() => setWarehouseOpen.on()}
				>
					指定发货基地
				</Button>
			)}
			{isSecondOrder && (
				<Button
					type="primary"
					loading={loading}
					style={{ marginBottom: '16px' }}
					onClick={() => onExport(data.id)}
				>
					导出商品明细
				</Button>
			)}
			<Form form={form1}>
				<div key={nowTime}>
					<Table
						rowSelection={canWarehouse ? { type: 'checkbox', ...rowSelection } : undefined}
						columns={getColumns(showColumn)}
						scroll={{ x: data?.linkNodeInfo?.isDeliveryOnOrder ? 2000 + columnsWith : 2000 }}
						rowKey={record => record.id}
						dataSource={tableData}
						pagination={false}
					/>
				</div>
			</Form>
			<CustomizedModal
				title={<span style={{ fontWeight: 500 }}>定制要求</span>}
				customizedDetail={stateCust}
				open={open}
				onCancel={onOpen.off}
				onOk={onOpen.off}
				footer={[
					<Button key="back" onClick={onOpen.off}>
						关闭
					</Button>
				]}
			></CustomizedModal>
			<Modal
				title={schedulTitle}
				width={700}
				open={schedulOpen}
				onOk={() => setSchedulOpen.off()}
				onCancel={() => setSchedulOpen.off()}
			>
				<Table
					columns={stockColumns(schedulTitle.includes('(ERP库存)'))}
					rowKey={record => JSON.stringify(record)}
					dataSource={schedulTableData}
					pagination={false}
				/>
			</Modal>
			<Modal title="指定发货基地" open={warehouseOpen} onOk={handleOk} onCancel={handleCancel} forceRender>
				<Form form={form2}>
					<Form.Item label="指定发货基地" name="warehouseCode" rules={[{ required: true }]}>
						<Select style={{ width: '188px' }} allowClear options={warehouseOptions} />
					</Form.Item>
				</Form>
			</Modal>
			{/* 特殊咨询单号 货期咨询详情 */}
			{/* {isSecondOrder ? (
				<DetailDunAn
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					showTablePrice={false}
					// getPageList={getPageList}
				></DetailDunAn>
			) : (
				<Detail
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
				></Detail>
			)} */}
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
		</div>
	)
})
export default Index
