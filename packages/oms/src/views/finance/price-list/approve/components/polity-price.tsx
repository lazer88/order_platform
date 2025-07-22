import TitleBar from '@/components/title-bar'
import HeaderInfo from './header-info'
import { Button, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { useMemoizedFn, useMount, useResetState, useSetState } from '@shared/deps/ahooks'
import HeaderForm from '@/components/header-form'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import { getBtnJurisdiction, showStringByLength, toPrice } from '@/utils'
import { getAuthorizationCategoryTree, getPriceDetails, getPriceScope, getRelationList } from '@/api/finance/price-list'
import { customerColumns, dict, getSchema } from '../config'
import Template from '@/components/template'
import { PRICE_TYPE_ENUM } from '../../config'
import { exportPriceList } from '../../until'
interface ICommodityTable {
	category: string
	code: string
	model: string
	unit: string
	price: number
	policyPoint: number
	policyPrice: number
	policyNum: string
}
interface ICommodityState {
	categoryIdList?: number[][]
	model?: string
	code?: string
	size: number
	page: number
}

interface Props {
	priceId: number
}

const PolityPrice: React.FC<Props> = props => {
	const { priceId } = props
	const [commodityData, setCommodityData] = useSetState<{ total: number; data: []; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})
	const [customerData, setCustomerData] = useSetState<{ data: []; loading: boolean }>({ data: [], loading: false })
	const [commodityState, setCommodityState, resetCommodityState] = useResetState<ICommodityState>({
		size: 10,
		page: 1
	})
	const [cateOptions, setCateOptions] = useState([])
	const [headInfo, setHeadInfo] = useState()
	const [customerScopeConfig, setCustomerScopeConfig] = useState(0)
	const [numConfig, setNumConfig] = useState(0)
	const [exportLoading, setExportLoading] = useState(false)

	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	const commodityColumns: ColumnsType<ICommodityTable> = [
		{
			title: '序号',
			render: (text: string, record: ICommodityTable, index: number) => <>{index + 1}</>
		},
		{
			title: '商品类目',
			dataIndex: 'category',
			render: (text: string) => <>{showStringByLength(text, 24)}</>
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
			render: (text: string) => <>{text ? toPrice(Number(text)) : '--'}</>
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
			render: (text: string, record: ICommodityTable) => (
				<>{record.price ? toPrice(record.price * (1 - record.policyPoint / 100)) : '--'}</>
			)
		},
		{
			title: '政策数量',
			dataIndex: 'policyNum',
			render: (text: string) => <>{numConfig === 1 ? '不限制' : text}</>
		}
	]

	useEffect(() => {
		getHeadData()
		getCustomerData()
	}, [])

	useEffect(() => {
		getCommodityData()
	}, [commodityState])

	const getHeadData = useMemoizedFn(() => {
		if (priceId) {
			getPriceDetails({
				priceId: priceId,
				type: 2
			}).then((res: any) => {
				setHeadInfo(res?.data)
				setCustomerScopeConfig(res?.data?.customerScopeConfig)
				setNumConfig(res?.data?.numConfig)
			})
		}
	})

	const getCommodityData = useMemoizedFn(() => {
		if (priceId) {
			const ids: number[] =
				commodityState.categoryIdList?.map((item: number[]) => {
					return item[item.length - 1]
				}) || []
			const params = {
				...commodityState,
				categoryIdList: ids,
				priceId: priceId,
				type: 2
			}
			getRelationList(params).then((res: any) => {
				setCommodityData({ data: res?.data?.records, total: res?.data.total })
			})
		}
	})

	const getCustomerData = useMemoizedFn(() => {
		if (priceId) {
			setCustomerData({ loading: true })
			getPriceScope(priceId)
				.then((res: any) => {
					console.log(res)
					setCustomerData({ data: res.data })
				})
				.finally(() => {
					setCustomerData({ loading: false })
				})
		}
	})

	const titleLabel = useMemo(() => {
		return (
			<div>
				<span style={{ marginRight: 8 }}>商品价格</span>
				<Template type="btn" src="/finance/price-list/policy-price/export">
					<Button
						type="primary"
						onClick={() => exportPriceList([priceId], PRICE_TYPE_ENUM.POLICY, setExportLoading)}
						loading={exportLoading}
					>
						导出
					</Button>
				</Template>
			</div>
		)
	}, [exportPriceList, priceId, setExportLoading, exportLoading])

	return (
		<>
			<div style={{ marginBottom: 16 }}>
				<HeaderInfo headInfo={headInfo} />
			</div>
			<div style={{ marginBottom: 64 }}>
				<TitleBar label="客户范围" />
				<div style={{ marginBottom: 8 }}>
					<span style={{ color: '#9D9D9D' }}>适用客户：</span>
					<span>{dict.commodity_price_customer_scope_config[customerScopeConfig]}</span>
				</div>
				{customerScopeConfig === 2 && (
					<Table
						columns={customerColumns}
						dataSource={customerData.data}
						pagination={false}
						loading={customerData.loading}
					></Table>
				)}
			</div>
			<div style={{ marginBottom: 64 }}>
				<TitleBar label={titleLabel} />
				{cateOptions && cateOptions.length > 0 && (
					<HeaderForm
						schema={getSchema(cateOptions)}
						submit={(e: ICommodityState) => {
							setCommodityState(prev => ({
								...prev,
								...e,
								page: 1,
								size: 10
							}))
						}}
						reset={() => {
							resetCommodityState()
						}}
					/>
				)}
				<Table
					columns={commodityColumns}
					dataSource={commodityData.data}
					loading={commodityData.loading}
					rowKey="relationId"
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: commodityState.size,
						current: commodityState.page,
						total: commodityData.total,
						showTotal: () => `共 ${commodityData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: (page: number, size: number) => {
							setCommodityState((state: ICommodityState) => ({
								...state,
								page,
								size
							}))
						},
						onChange: (page: number, pageSize: number) => {
							setCommodityState((state: ICommodityState) => ({
								...state,
								page
							}))
						}
					}}
				></Table>
			</div>
		</>
	)
}

export default PolityPrice
