import TitleBar from '@/components/title-bar'
import HeaderInfo from '../header-info'
import HeaderForm from '@/components/header-form'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'
import { Button, Table, Typography } from '@shared/deps/antd'
import {
	getAuthorizationCategoryTree,
	getCommodityPriceRegionPriceCoeff,
	getListApplicationScopeWithStaticInfos,
	pageCommodityPriceConfigs,
	getPriceDetails,
	getRelationList
} from '@/api/finance/price-list'
import { dict, getSchema } from '../../config'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import ViewPriceDetail from '../../../basc-price/view/components/price-coefficient/components/view-price-detail'
import { customerSearchSchema, getCoefficientColumns, getColumns, getCustomerColumns } from './config'
import { ICustomerScopeData, ICustomerSearchState, IHeaderState } from './interface'
import CustomerViewPrice from '../../../basc-price/view/components/customer-scope/components/customer-view-price'
import { PRICE_TYPE_ENUM } from '../../../config'
import ExportBtn from '../export-btn'

interface Props {
	priceId: number
}

const defaultPage = { size: 10, page: 1 }

const BasicPrice: React.FC<Props> = props => {
	const { priceId } = props
	const [cateOptions, setCateOptions] = useState([])
	const [pagination, setPagination] = useState(defaultPage)
	const commodityRef = useRef<any>(null)
	const [tableData, setTableData] = useSetState<{ data: []; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [customerTableData, setCustomerTableData] = useSetState<{
		data: ICustomerScopeData[]
		allData: ICustomerScopeData[]
		loading: boolean
		total: number
	}>({
		data: [],
		allData: [],
		loading: false,
		total: 0
	})
	const [headInfo, setHeadInfo] = useState<{ businessClassification: number }>({ businessClassification: 0 })
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const PROVINCE_DATA =
		administrativeCode?.options.map(i => {
			return { value: i.value, label: i.label }
		}) ?? []
	const [viewPriceModal, setViewPriceModal] = useSetState({ priceId: 0, open: false, coefficient: 0 })
	const [coefficientTableData, setCoefficientTableData] = useSetState({ loading: false, data: [] })
	const [viewPrice, setViewPrice] = useSetState({ open: false, channelOutletsName: '', applicationScopeId: 0 })

	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	useEffect(() => {
		getHeadData()
		getCoefficientData()
		getCustomerScopeData()
	}, [])

	//  获取客户范围数据
	const getCustomerScopeData = useMemoizedFn(() => {
		getListApplicationScopeWithStaticInfos({ priceId }).then(({ data }) => {
			setCustomerTableData({ data, allData: data })
		})
	})

	//  获取价格系数数据
	const getCoefficientData = useMemoizedFn(() => {
		setCoefficientTableData({ loading: true })
		getCommodityPriceRegionPriceCoeff({ priceId })
			.then(({ data }) => {
				setCoefficientTableData({ data })
			})
			.finally(() => {
				setCoefficientTableData({ loading: false })
			})
	})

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
		getListData({ ...pagination })
	}, [])

	const getListData = useMemoizedFn((values?: IHeaderState) => {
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

	const reset = useMemoizedFn(() => {
		setPagination(defaultPage)
		getListData(defaultPage)
	})

	const resetCustomer = useMemoizedFn(() => {
		onFilterCustomerData()
	})

	const submit = useMemoizedFn((e: IHeaderState) => {
		setPagination(defaultPage)
		getListData({ ...e, ...defaultPage })
	})

	const submitCustomer = useMemoizedFn((e: ICustomerSearchState) => {
		onFilterCustomerData(e)
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = commodityRef.current?.current?.getValues()
		setPagination({ size, page })
		getListData({ ...formData, size, page })
	})

	//  接口返回全量数据，前端进行筛选查询
	const onFilterCustomerData = useMemoizedFn((values?: ICustomerSearchState) => {
		const { channelOutletsName } = values ?? {}
		let filterData = customerTableData.allData
		filterData = filterData.filter(
			(i: ICustomerScopeData) => i.channelOutletsName.indexOf(channelOutletsName || '') > -1
		)
		setCustomerTableData({ data: filterData })
	})

	return (
		<>
			<div style={{ marginBottom: 16 }}>
				<HeaderInfo headInfo={headInfo} />
			</div>
			<TitleBar label="客户范围" />
			<div style={{ marginBottom: 16 }}>
				<span style={{ color: '#9D9D9D', fontWeight: 600 }}>适用客户：</span>
				<span>{dict.commodity_price_customer_scope_config[2]}</span>
			</div>
			<HeaderForm
				schema={customerSearchSchema}
				submit={(e: ICustomerSearchState) => submitCustomer(e)}
				reset={resetCustomer}
				colon={false}
			/>
			<div style={{ marginBottom: 64 }}>
				<Table
					dataSource={customerTableData.data}
					columns={getCustomerColumns(setViewPrice)}
					pagination={false}
					scroll={{ y: 400 }}
					loading={customerTableData.loading}
				></Table>
			</div>
			<div style={{ marginBottom: 64 }}>
				<TitleBar
					label={
						<div>
							<span style={{ marginRight: 8 }}>商品价格</span>
							<ExportBtn
								priceId={priceId}
								priceType={PRICE_TYPE_ENUM.BASIC}
								permission="/finance/price-list/basc-price/export"
							/>
						</div>
					}
				/>
				{cateOptions && cateOptions.length > 0 && (
					<HeaderForm
						schema={getSchema(cateOptions)}
						submit={(e: IHeaderState) => submit(e)}
						reset={reset}
						ref={commodityRef}
						colon={false}
					/>
				)}
				<Table
					columns={getColumns(headInfo)}
					dataSource={tableData.data}
					loading={tableData.loading}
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
			</div>
			{headInfo?.businessClassification === 2 && (
				<>
					<TitleBar label="收货地价格系数" />
					<Table
						columns={getCoefficientColumns(PROVINCE_DATA, setViewPriceModal)}
						dataSource={coefficientTableData.data}
						pagination={false}
						loading={coefficientTableData.loading}
					></Table>
				</>
			)}
			<ViewPriceDetail {...viewPriceModal} onClose={() => setViewPriceModal({ open: false })} />
			<CustomerViewPrice
				open={viewPrice.open}
				onClose={() => setViewPrice({ open: false })}
				channelOutletsName={viewPrice.channelOutletsName}
				priceId={priceId}
				hasVersion={false}
				applicationScopeId={viewPrice.applicationScopeId}
				getConfigData={pageCommodityPriceConfigs}
			/>
		</>
	)
}

export default BasicPrice
