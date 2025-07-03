import TitleBar from '@/components/title-bar'
import HeaderInfo from './header-info'
import HeaderForm from '@/components/header-form'
import { useEffect, useState } from '@shared/deps/react'
import { useMemoizedFn, useMount, useResetState, useSetState } from '@shared/deps/ahooks'
import { Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { getAuthorizationCategoryTree, getPriceDetails, getRelationList } from '@/api/finance/price-list'
import { getSchema } from '../config'

interface IHeaderState {
	categoryIdList?: number[][]
	model?: string
	code?: string
	size: number
	page: number
}

interface ITableItem {}

interface Props {
	priceId: number
	priceType: number
}

const BasicPrice: React.FC<Props> = props => {
	const { priceId, priceType } = props
	const [cateOptions, setCateOptions] = useState([])
	const [headerState, setHeaderState, resetHeaderState] = useResetState<IHeaderState>({ size: 10, page: 1 })
	const [tableData, setTableData] = useSetState<{ data: []; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [headInfo, setHeadInfo] = useState<{ businessClassification: number }>()

	const columns: ColumnsType<ITableItem> = [
		{
			title: '序号',
			render: (text: string, record: ITableItem, index: number) => <>{index + 1}</>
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
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					商品价格（元）
				</>
			),
			dataIndex: 'price'
		},
		...(headInfo?.businessClassification === 2
			? [
					{
						title: (
							<>
								<span style={{ color: '#FF5F67' }}> * </span>
								采购单价（元）
							</>
						),
						dataIndex: 'purchasePrice'
					}
			  ]
			: [])
	]

	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	useEffect(() => {
		getHeadData()
	}, [])

	const getHeadData = useMemoizedFn(() => {
		if (priceId) {
			getPriceDetails({
				priceId: priceId,
				type: 1
			}).then(({ code, data }) => {
				if (code === '00000') {
					setHeadInfo(data)
				}
			})
		}
	})

	useEffect(() => {
		getListData()
	}, [headerState])

	const getListData = useMemoizedFn(() => {
		if (priceId) {
			const ids: number[] =
				headerState.categoryIdList?.map((item: number[]) => {
					return item[item.length - 1]
				}) || []
			const params = {
				...headerState,
				categoryIdList: ids,
				priceId: priceId,
				type: 1
			}
			getRelationList(params).then(({ code, data }) => {
				//  详情页面调用接口分页
				if (code === '00000') {
					setTableData({ data: data.records, total: data.total })
				}
			})
		}
	})

	const reset = () => {
		resetHeaderState()
	}

	const submit = (e: IHeaderState) => {
		setHeaderState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	const sizeChangeHandle = (page: number, size: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page,
			size
		}))
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page
		}))
	}
	return (
		<>
			<div style={{ marginBottom: 16 }}>
				<HeaderInfo headInfo={headInfo} priceType={priceType} />
			</div>
			<TitleBar label="商品价格" />
			{cateOptions && cateOptions.length > 0 && (
				<HeaderForm schema={getSchema(cateOptions)} submit={(e: IHeaderState) => submit(e)} reset={reset} hasDivider={false} />
			)}
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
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

export default BasicPrice
