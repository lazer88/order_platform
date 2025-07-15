import { getAuthorizationCategoryTree, getRelationList } from '@/api/finance/price-list'
import HeaderForm from '@/components/header-form'
import { toPrice } from '@/utils'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Descriptions, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'

interface Props {
	specifiedTypeConfig: number
	dict: Record<string, any>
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
	specifiedPoint: number
	specifiedUnitPrice: number
}

const CommodityPrice = (props: Props) => {
	const { dict, specifiedTypeConfig } = props
	const [cateOptions, setCateOptions] = useState([])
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
			title: '商品型号',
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
			render: (text: number) => <>{text ? toPrice(text) : '--'}</>
		},
		{
			title: (
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<span>{specifiedTypeConfig === 1 ? '指定点位' : '点位'}</span>
					<span>(基于基准价)</span>
				</div>
			),
			align: 'center',
			dataIndex: 'specifiedPoint',
			render: (text: number, record: ITableItems) => {
				return <>{!record.price && specifiedTypeConfig === 2 ? '--' :  Number(text)?.toFixed(2) + '%'}</>
			}
		},
		{
			title: <span>{specifiedTypeConfig === 1 ? '单价(元)' : '指定单价(元)'}</span>,
			dataIndex: 'specifiedUnitPrice',
			align: 'right',
			render: (text: number, record: ITableItems) => (
				<>{!record.price && specifiedTypeConfig === 1 ? '--' : toPrice(text)}</>
			)
		}
	]

	useEffect(() => {
		getListData()
	}, [headerState])

	useEffect(() => {
		getCateData()
	}, [])
	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	const getListData = () => {
		const ids: number[] =
			headerState.categoryIdList?.map((item: number[]) => {
				return item[item.length - 1]
			}) || []
		const params = {
			...headerState,
			categoryIdList: ids,
			priceId: state?.id,
			type: 3
		}
		getRelationList(params).then((res: any) => {
			setTableData({ data: res.data.records, total: res.data.total })
		})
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

	return (
		<>
			{cateOptions && cateOptions.length > 0 && (
				<HeaderForm schema={schema} submit={(e: IHeaderState) => submit(e)} reset={reset} colon={false} />
			)}
			<div>
				<Descriptions>
					<Descriptions.Item label="指定类型">
						{dict.commodity_price_specified_type_config[specifiedTypeConfig]}
					</Descriptions.Item>
				</Descriptions>
			</div>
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
