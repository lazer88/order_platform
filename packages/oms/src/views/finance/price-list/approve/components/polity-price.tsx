import TitleBar from '@/components/title-bar'
import HeaderInfo from './header-info'
import { Button, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'
import HeaderForm from '@/components/header-form'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { getBtnJurisdiction, showStringByLength, toPrice } from '@/utils/common'
import { getAuthorizationCategoryTree, getPriceDetails, getPriceScope, getRelationList } from '@/api/finance/price-list'
import { customerColumns, dict, getSchema } from '../config'
import { PRICE_TYPE_ENUM } from '../../config'
import ExportBtn from './export-btn'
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

const defaultPage = { size: 10, page: 1 }

const PolityPrice: React.FC<Props> = props => {
	const { priceId } = props
	const [commodityData, setCommodityData] = useSetState<{ total: number; data: []; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})
	const [customerData, setCustomerData] = useSetState<{ data: []; loading: boolean }>({ data: [], loading: false })
	const formRef = useRef<any>(null)
	const [pagination, setPagination] = useState(defaultPage)
	const [cateOptions, setCateOptions] = useState([])
	const [headInfo, setHeadInfo] = useState()
	const [customerScopeConfig, setCustomerScopeConfig] = useState(0)
	const [numConfig, setNumConfig] = useState(0)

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
	}, [])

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

	const getCommodityData = useMemoizedFn((values?: ICommodityState) => {
		if (priceId) {
			const { categoryIdList } = values ?? {}
			const ids: number[] =
				categoryIdList?.map((item: number[]) => {
					return item[item.length - 1]
				}) || []
			const params = {
				...values,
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

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getCommodityData({ ...formData, size, page })
	})

	const submit = useMemoizedFn((e: ICommodityState) => {
		setPagination(defaultPage)
		getCommodityData({ ...e, ...defaultPage })
	})

	const reset = useMemoizedFn(() => {
		setPagination(defaultPage)
		getCommodityData(defaultPage)
	})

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
				<TitleBar
					label={
						<div>
							<span style={{ marginRight: 8 }}>商品价格</span>
							<ExportBtn
								priceId={priceId}
								priceType={PRICE_TYPE_ENUM.POLICY}
								permission="/finance/price-list/policy-price/export"
							/>
						</div>
					}
				/>
				{cateOptions && cateOptions.length > 0 && (
					<HeaderForm
						ref={formRef}
						schema={getSchema(cateOptions)}
						submit={(e: ICommodityState) => submit(e)}
						reset={reset}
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
						pageSize: pagination.size,
						current: pagination.page,
						total: commodityData.total,
						showTotal: () => `共 ${commodityData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onChange: onPaginationChange
					}}
				></Table>
			</div>
		</>
	)
}

export default PolityPrice
