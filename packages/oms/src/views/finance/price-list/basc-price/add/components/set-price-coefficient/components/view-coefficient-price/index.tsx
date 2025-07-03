import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Table } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
import HeaderForm from '@/components/header-form'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useState } from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { IBasicCommodityItem } from '@/views/finance/price-list/basc-price/interface'

interface IProps {
	open: boolean
	initData: IBasicCommodityItem[]
	onClose: () => void
	currentCoefficient: number
}

type state = {
	commodityModelAllLike?: string
	commodityCodeAllLike?: string
	size: number
	page: number
}

const Index: React.FC<IProps> = (props: IProps) => {
	const { open, initData, onClose, currentCoefficient } = props
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const [tableData, setTableData] = useSetState<{ data: IBasicCommodityItem[]; total: number }>({
		data: [],
		total: 0
	})

	const columns: ColumnsType<IBasicCommodityItem> = [
		{
			title: '序号',
			render: (value: string, record: IBasicCommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '型号', dataIndex: 'model' },
		{ title: '商品编码', dataIndex: 'code' },
		{ title: '生产用编码', dataIndex: 'productionCode', render: (value: string) => <>{value ? value : '--'}</> },
		{
			title: '商品单价(元)',
			dataIndex: 'price',
			align: 'right',
			render: (value: string) => (
				<>
					{value
						? currentCoefficient > 1
							? _.ceil(Number(value) * currentCoefficient, -1).toFixed(2)
							: Number(value).toFixed(2)
						: '--'}
				</>
			)
		},
		{
			title: '采购单价(元)',
			dataIndex: 'purchasePrice',
			align: 'right',
			render: (value: string) => (
				<>
					{value
						? currentCoefficient > 1
							? _.ceil(Number(value) * currentCoefficient).toFixed(2)
							: Number(value).toFixed(2)
						: '--'}
				</>
			)
		}
	]

	const closeModal = useMemoizedFn(() => {
		setTableData({ data: [], total: 0 })
		onClose()
	})

	useEffect(() => {
		if (initData && open) {
			setTableData({ data: initData, total: initData.length })
		}
	}, [open, initData])

	const schema: Schema = {
		commodityModelAllLike: {
			title: '型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		commodityCodeAllLike: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		}
	}

	const submit = useMemoizedFn((e: state) => {
		setState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	})

	const reset = useMemoizedFn(() => {
		resetState()
	})

	const onChangePage = useMemoizedFn((page: number, size: number) => {
		setState((state: state) => ({
			...state,
			page,
			size
		}))
	})

	useEffect(() => {
		getSelectedData()
	}, [state])

	const getSelectedData = useMemoizedFn(() => {
		let filterData = initData
		if (state.commodityModelAllLike) {
			filterData = filterData.filter(
				(i: IBasicCommodityItem) => i.model.indexOf(state.commodityModelAllLike || '') > -1
			)
		}
		if (state.commodityCodeAllLike) {
			filterData = filterData.filter(
				(i: IBasicCommodityItem) => i.code.indexOf(state.commodityCodeAllLike || '') > -1
			)
		}
		setTableData({ data: filterData, total: filterData.length })
	})

	return (
		<Modal
			open={open}
			title={<span style={{ fontWeight: 600 }}>查看价格</span>}
			footer={
				<Button type="primary" ghost onClick={closeModal}>
					关闭
				</Button>
			}
			width={1200}
			onCancel={closeModal}
		>
			<HeaderForm schema={schema} submit={(e: state) => submit(e)} reset={reset} />
			<Table
				dataSource={tableData.data}
				columns={columns}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: state.size,
					current: state.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onChangePage
				}}
			></Table>
		</Modal>
	)
}

export default Index
