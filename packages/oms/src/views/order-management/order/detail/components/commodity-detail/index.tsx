import { useEffect } from '@shared/deps/react'
import { Typography, Table, Modal, ModalProps, Drawer, Button, Descriptions } from '@shared/deps/antd'
import { useSetState, useResetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import { pageOrderLineList } from '@/api/order-management/order/order-detail'
import { useBoolean } from '@/hooks'
import CustomerAdd from '@/components/customer-add'
import { getGoodsListColumns } from '../../const'
import TableConfig from '@/components/table-config'
import { MyDrawerProps } from '@/views/consult/consult-order/futures'
import DetailDunAn from '@shared/src/views/consult/consult-order/futures/detail-dunan'
import Detail from '@shared/src/views/consult/consult-order/futures/detail'
import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import dayjs from '@shared/deps/dayjs'

type Data = {
	loading: boolean
	data: any[]
	total: number
}
type State = {
	commodityId: number
	commodityModel: string
	commodityCode: string
}
type props = {
	id: number
	data: any
	isSecondOrder: boolean
}
export interface MyModal extends ModalProps {
	tableData: any
}
export default function index(props: props) {
	const { id, data, isSecondOrder } = props
	console.log(data)
	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [open, onOpen] = useBoolean(false)
	const [showColumn, onShowColumn] = useBoolean(false)
	const [state, setState] = useResetState<State>({
		commodityId: 0,
		commodityModel: '',
		commodityCode: ''
	})
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})
	const [materialModal, setMaterialModal] = useSetState<{
		open: boolean
		data: any
	}>({
		open: false,
		data: []
	})
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批
		state: { id: 0, showType: 'see' },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})
	const [editModal, setEditModal] = useSetState<MyModal>({
		tableData: [],
		title: '修改记录',
		open: false,
		width: 600
	})
	useEffect(() => {
		if (id) {
			init()
		}
	}, [params, id])
	const init = () => {
		setTableData({ loading: true })
		const obj = {
			orderInfoId: id,
			...params
		}
		pageOrderLineList(obj)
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
					show && !isSecondOrder ? onShowColumn.on() : showMaterial ? onShowColumn.on() : onShowColumn.off()
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}
	const openModal = (record: any) => {
		setState({
			commodityId: record.id,
			commodityModel: record.commodityModel,
			commodityCode: record.commodityCode
		})
		onOpen.on()
	}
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
			<TableConfig
				tableId={data?.orderType + '' + data?.productLine + '' + 'orderDetailCommodityDetail'}
				scroll={{ x: isSecondOrder ? 1400 : 2100 }}
				columns={
					showColumn
						? getGoodsListColumns(
								openModal,
								setDrawerConfig,
								data,
								isSecondOrder,
								setEditModal,
								setMaterialModal
						  )
						: getGoodsListColumns(
								openModal,
								setDrawerConfig,
								data,
								isSecondOrder,
								setEditModal,
								setMaterialModal
						  ).filter((i: any) => i.dataIndex != 'operation')
				}
				rowKey={record => record.id}
				dataSource={tableData.data}
				loading={tableData.loading}
				pagination={{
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
			<CustomerAdd
				open={open}
				commodityId={state.commodityId}
				commodityModel={state.commodityModel}
				commodityCode={state.commodityCode}
				onClose={() => onOpen.off()}
			></CustomerAdd>
			{/* 特殊咨询单号 货期咨询详情 权限弹窗 consultType 7为二类*/}
			<Approval
				drawerConfig={drawerConfig}
				setDrawerConfig={setDrawerConfig}
				state={{ ...drawerConfig?.state }}
				// getPageList={form?.current?.tableInit}
				showTablePrice={true}
			></Approval>
			{/* 特殊咨询单号 货期咨询详情 */}
			<Modal
				{...editModal}
				onOk={() => setEditModal({ open: false, tableData: [] })}
				onCancel={() => setEditModal({ open: false, tableData: [] })}
			>
				<Table
					columns={[
						{
							title: '修改内容',
							dataIndex: 'updateContent',
							width: 170
						},
						{
							title: '修改人',
							dataIndex: 'modifier',
							width: 170
						},
						{
							title: '修改时间',
							dataIndex: 'createdTime',
							width: 170,
							render: text => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
						}
					]}
					dataSource={editModal.tableData}
					pagination={false}
				></Table>
			</Modal>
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
			{/* {isSecondOrder ? (
				<DetailDunAn
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					showTablePrice={false}
				></DetailDunAn>
			) : (
				<Detail
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
				></Detail>
			)} */}
		</>
	)
}
