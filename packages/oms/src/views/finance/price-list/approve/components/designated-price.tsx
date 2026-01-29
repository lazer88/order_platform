import TitleBar from '@/components/title-bar'
import HeaderInfo from './header-info'
import { Button, Descriptions, Table } from '@shared/deps/antd'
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
	specifiedPoint: number
	specifiedUnitPrice: number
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

const DesignatedPrice: React.FC<Props> = props => {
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
	const [specifiedTypeConfig, setSpecifiedTypeConfig] = useState(0)

	useMount(() => {
		getCateData()
	})
	const getCateData = useMemoizedFn(async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	})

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
			render: (text: string) => <>{text ? toPrice(Number(text)) : '--'}</>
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
			render: (text: number, record: ICommodityTable) => (
				<>{!record.price && specifiedTypeConfig === 2 ? '--' : Number(text)?.toFixed(2) + '%'}</>
			)
		},
		{
			title: <span>{specifiedTypeConfig === 1 ? '单价(元)' : '指定单价(元)'}</span>,
			dataIndex: 'specifiedUnitPrice',
			align: 'right',
			render: (text: number, record: ICommodityTable) => (
				<>{!record.price && specifiedTypeConfig === 1 ? '--' : toPrice(text)}</>
			)
		}
	]

	useEffect(() => {
		getHeadData()
		getCustomerData()
	}, [])

	useEffect(() => {
		getCommodityData({ ...pagination })
	}, [])

	const getHeadData = useMemoizedFn(() => {
		if (priceId) {
			getPriceDetails({
				priceId: priceId,
				type: 3
			}).then((res: any) => {
				setHeadInfo(res.data)
				setCustomerScopeConfig(res.data.customerScopeConfig)
				setSpecifiedTypeConfig(res.data.specifiedTypeConfig)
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
				type: 3
			}
			getRelationList(params).then((res: any) => {
				setCommodityData({ data: res.data.records, total: res.data.total })
			})
		}
	})

	const getCustomerData = useMemoizedFn(() => {
		setCustomerData({ loading: true })
		if (priceId) {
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
			<div>
				<TitleBar
					label={
						<div>
							<span style={{ marginRight: 8 }}>商品价格</span>
							<ExportBtn
								priceId={priceId}
								priceType={PRICE_TYPE_ENUM.DESIGNATED}
								permission="/finance/price-list/designated-price/export"
							/>
						</div>
					}
				/>
				{cateOptions && cateOptions.length > 0 && (
					<HeaderForm
						schema={getSchema(cateOptions)}
						submit={(e: ICommodityState) => submit(e)}
						reset={reset}
					/>
				)}
				<Descriptions>
					<Descriptions.Item label="指定类型">
						{dict.commodity_price_specified_type_config[specifiedTypeConfig]}
					</Descriptions.Item>
				</Descriptions>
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

export default DesignatedPrice
