import { getRelationList } from '@/api/finance/price-list'
import FormRender from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import { toPrice } from '@/utils'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Table, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'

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

const CommodityPrice: React.FC<Props> = props => {
	const { cateOptions, numConfig } = props
	console.log(cateOptions)
	const [headerState, setHeaderState, resetHeaderState] = useResetState<IHeaderState>({ size: 10, page: 1 })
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
	}, [headerState])

	const getListData = () => {
		if (state?.id) {
			const ids: number[] =
				headerState.categoryIdList?.map((item: number[]) => {
					return item[item.length - 1]
				}) || []
			const params = {
				...headerState,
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
	}

	//  分页
	const sizeChangeHandle = (page: number, size: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page,
			size
		}))
	}

	//  分页
	const pageChangeHandler = (page: number, pageSize: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page
		}))
	}

	//  重置列表表单
	const reset = () => {
		resetHeaderState()
	}

	//  提交列表表单
	const submit = (e: IHeaderState) => {
		setHeaderState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	return (
		<>
			{cateOptions && cateOptions.length > 0 && (
				<HeaderForm schema={schema} submit={(e: IHeaderState) => submit(e)} reset={reset} colon={false} />
			)}
			<Table
				dataSource={tableData.data}
				columns={columns}
				rowKey="relationId"
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: headerState.size,
					current: headerState.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onShowSizeChange: sizeChangeHandle,
					onChange: pageChangeHandler
				}}
			></Table>
		</>
	)
}

export default CommodityPrice
