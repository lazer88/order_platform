import { useEffect } from '@shared/deps/react'
import { Typography, Table } from '@shared/deps/antd'
import { useSetState, useResetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import { pageOrderLineList } from '@/api/order-management/order/order-detail'
import { useBoolean } from '@/hooks'
import CustomerAdd from '@/components/customer-add'
import { getGoodsListColumns } from '../../const'
import TableConfig from '@/components/table-config'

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

export default function index(props: props) {
	const { id, data, isSecondOrder } = props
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
				const { records, total } = data
				if (code === '00000') {
					setTableData({
						loading: false,
						data: records,
						total
					})
					let show = records?.some((i: any) => i.isCustomize == 1)
					show && !isSecondOrder ? onShowColumn.on() : onShowColumn.off()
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
				scroll={{ x: isSecondOrder ? 1300 : 1800 }}
				columns={
					showColumn
						? getGoodsListColumns(openModal, data, isSecondOrder)
						: getGoodsListColumns(openModal, data, isSecondOrder).filter(
								(i: any) => i.dataIndex != 'operation'
						  )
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
		</>
	)
}
