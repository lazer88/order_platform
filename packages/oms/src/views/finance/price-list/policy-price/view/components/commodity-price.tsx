import useLocation from '@/hooks/use-location'
import { getRelationList } from '@/api/finance/price-list'
import FormRender from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import { toPrice } from '@/utils/common'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Table, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useRef, useState } from '@shared/deps/react'

interface Props {
	cateOptions: any
	numConfig: number
}

interface IHeaderState {
	categoryIdList?: number[][]
	model?: string
	code?: string
	size: number
	page: number
}

interface ITableItems {
	category: string
	code: string
	model: string
	unit: string
	price: number
	policyPoint: number
	policyPrice: number
	policyNum: string
}

const defaultPage = { size: 10, page: 1 }

const CommodityPrice: React.FC<Props> = props => {
	const { cateOptions, numConfig } = props
	const [pagination, setPagination] = useState(defaultPage)
	const formRef = useRef<any>(null)
	const [tableData, setTableData] = useSetState({ data: [], loading: true, total: 0 })
	const { state } = useLocation()

	const schema: Schema = {
		categoryIdList: {
			title: '商品类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请选择商品类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		model: {
			title: '型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		}
	}

	const columns: ColumnsType<ITableItems> = [
		{
			title: '序号',
			render: (text: string, record: ITableItems, index: number) => <>{index + 1}</>
		},
		{
			title: '商品类目',
			dataIndex: 'category'
		},
		{
			title: numConfig === 1 ? '型号' : '商品型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => (text === null ? '--' : text)
		},
		{
			title: '单位',
			dataIndex: 'unit'
		},
		{
			title: '基准价(元)',
			dataIndex: 'price',
			render: (text: string) => <>{text ? toPrice(Number(text)) : '-'}</>
		},
		{
			title: (
				<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
					<div>政策点位</div>
					<div>（基于基准价）</div>
				</div>
			),
			align: 'center',
			dataIndex: 'policyPoint',
			render: (text: string) => <>{'-' + Number(text)?.toFixed(2) + '%'}</>
		},
		{
			title: '政策单价(元)',
			dataIndex: 'policyPrice',
			align: 'right',
			render: (text: string, record: ITableItems) => (
				<>{record.price ? toPrice(record.price * (1 - record.policyPoint / 100)) : '-'}</>
			)
		},
		{
			title: '政策数量',
			dataIndex: 'policyNum',
			render: (text: string) => <>{numConfig === 1 ? '不限制' : text}</>
		}
	]

	useEffect(() => {
		getListData()
	}, [])

	const getListData = useMemoizedFn((values?: IHeaderState) => {
		if (state?.id) {
			const { categoryIdList } = values ?? {}
			const ids: number[] =
				categoryIdList?.map((item: number[]) => {
					return item[item.length - 1]
				}) || []
			const params = {
				...values,
				categoryIdList: ids,
				priceId: state?.id,
				type: 2
			}
			getRelationList(params).then((res: any) => {
				if (res.code == '00000') {
					setTableData({ data: res.data.records, total: res.data.total })
				}
			})
		}
	})

	//  分页
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getListData({ ...formData, size, page })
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

	return (
		<>
			{cateOptions && cateOptions.length > 0 && (
				<HeaderForm
					schema={schema}
					submit={(e: IHeaderState) => submit(e)}
					reset={reset}
					colon={false}
					ref={formRef}
				/>
			)}
			<Table
				dataSource={tableData.data}
				columns={columns}
				rowKey="relationId"
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pagination.size,
					current: pagination.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
			></Table>
		</>
	)
}

export default CommodityPrice
