import { pageViewPrice } from '@/api/finance/price-list'
import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
import { useEffect, useRef, useState } from '@shared/deps/react'

interface IProps {
	open: boolean
	onClose: () => void
	priceId: number
	coefficient: number
}

type state = {
	commodityModelAllLike?: string
	commodityCodeAllLike?: string
	size: number
	page: number
}

const defaultPage = { size: 10, page: 1 }

const Index: React.FC<IProps> = (props: IProps) => {
	const { open, onClose, priceId, coefficient } = props
	const [tableData, setTableData] = useSetState({
		data: [],
		loading: false,
		total: 0
	})
	const [pagination, setPagination] = useState(defaultPage)
	const formRef = useRef<any>(null)

	const columns: ColumnsType<any> = [
		{
			title: '序号',
			render: (value: string, record: any, index: number) => <>{index + 1}</>
		},
		{ title: '型号', dataIndex: 'commodityModel' },
		{ title: '商品编码', dataIndex: 'commodityCode' },
		{ title: '生产用编码', dataIndex: 'productionCode', render: (value: string) => <>{value ? value : '--'}</> },
		{
			title: '商品单价(元)',
			dataIndex: 'price',
			align: 'right'
		},
		{
			title: '采购单价(元)',
			dataIndex: 'purchasePrice',
			align: 'right'
		}
	]

	const closeModal = useMemoizedFn(() => {
		onClose()
	})

	useEffect(() => {
		if (open) {
			getData(defaultPage)
		}
	}, [open])

	const getData = useMemoizedFn((values?: state) => {
		setTableData({ loading: true })
		const params = {
			...values,
			priceId: priceId,
			coefficient: coefficient
		}
		pageViewPrice(params)
			.then(({ data }) => {
				const { records, total } = data
				setTableData({ data: records, total: total })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})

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
		setPagination(defaultPage)
		getData({ ...e, ...pagination })
	})

	const reset = useMemoizedFn(() => {
		setPagination(defaultPage)
		getData(defaultPage)
	})

	const onChangePage = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getData({ ...formData, size, page })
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
			<HeaderForm schema={schema} submit={(e: state) => submit(e)} reset={reset} ref={formRef} />
			<Table
				dataSource={tableData.data}
				columns={columns}
				loading={tableData.loading}
				pagination={{
					disabled: tableData.loading,
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pagination.size,
					current: pagination.page,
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
