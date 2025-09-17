import { getOrderPriceUsage, getRelationList } from '@/api/finance/price-list'
import { showStringByLength, toPrice } from '@/utils'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Table, ColumnsType } from '@shared/deps/antd'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { Schema } from 'form-render'
import HeaderForm from '@/components/header-form'
import dayjs from 'dayjs'

interface Props {
	id: number
}
interface IHeaderState {
	commodityModelLike?: string
	commodityCodeLike?: string
	customerNameLike?: string
	orderInfoCodeLike?: string
	orderDeliveryInfoCodeLike?: string
	size: number
	page: number
}

interface ITableItems {
	commodityCode: string
	commodityModel: string
	productionCode: string
	commodityPrice: number
	customerName: number
	orderInfoCode: number
	deliverInfoCode: number
	commodityQtySum: number
	createdTime: number
}

const defaultPage = { size: 10, page: 1 }

const UseSituation: React.FC<Props> = props => {
	const { id } = props
	const formRef = useRef<any>(null)
	const [tableData, setTableData] = useSetState({ data: [], loading: false, total: 0 })
	const [pagination, setPagination] = useState(defaultPage)

	const schema: Schema = {
		commodityModelLike: {
			title: '型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		commodityCodeLike: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		},
		customerNameLike: {
			title: '客户名称',
			type: 'string',
			max: 100,
			placeholder: '请输入客户名称'
		},
		orderInfoCodeLike: {
			title: '订单号',
			type: 'string',
			max: 100,
			placeholder: '请输入订单号'
		},
		orderDeliveryInfoCodeLike: {
			title: '发货单号',
			type: 'string',
			max: 100,
			placeholder: '请输入发货单号'
		}
	}
	const columns: ColumnsType<ITableItems> = [
		{
			title: '序号',
			width: 80,
			fixed: 'left',
			render: (text: string, record: ITableItems, index: number) => <>{index + 1}</>
		},
		{
			title: '型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => <>{text || '--'}</>
		},
		{
			title: '返利单价(元)',
			dataIndex: 'commodityPrice',
			render: (text: number) => <>{text !== null ? toPrice(text) : '--'}</>
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '使用订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			title: '使用发货单号',
			dataIndex: 'orderDeliveryInfoCode',
			render: (text: string) => <>{text || '--'}</>
		},
		{
			title: '使用数量',
			dataIndex: 'commodityQtySum'
		},
		{
			title: '使用时间',
			dataIndex: 'createdTime',
			render: text => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/')
		}
	]

	useEffect(() => {
		getListData()
	}, [])

	const getListData = useMemoizedFn((values?: IHeaderState) => {
		const params = {
			...values,
			priceIdList: [id]
		}
		getOrderPriceUsage(params).then((res: any) => {
			setTableData({ data: res.data, total: res.data?.length })
		})
	})

	//  重置列表表单
	const reset = useMemoizedFn(() => {
		formRef.current?.current?.resetFields()
		setPagination(defaultPage)
		getListData(defaultPage)
	})

	//  提交列表表单
	const submit = useMemoizedFn((e: IHeaderState) => {
		setPagination(defaultPage)
		getListData({ ...e, ...defaultPage })
	})

	//  分页
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getListData({ ...formData, size, page })
	})

	return (
		<>
			<HeaderForm schema={schema} submit={(e: IHeaderState) => submit(e)} reset={reset} colon={false} />

			<Table
				dataSource={tableData.data}
				columns={columns}
				scroll={{ x: 1500 }}
				rowKey="id"
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pagination.size,
					current: pagination.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onShowSizeChange: onPaginationChange,
					onChange: onPaginationChange
				}}
			></Table>
		</>
	)
}

export default UseSituation
