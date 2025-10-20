import HeaderForm from '@/components/header-form'
import { dict } from '@/views/finance/price-list/config'
import { FC, useEffect } from '@shared/deps/react'
import { getColumns, searchSchema } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Table } from '@shared/deps/antd'
import CustomerViewPrice from './components/customer-view-price'
import { ICustomerScopeData, ICustomerSearchState } from './interface'
import { getListApplicationScopeWithStaticInfos, pageCommodityPriceConfigs } from '@/api/finance/price-list'

interface IProps {
	id: number
	customerScopeConfig: number
}

const CustomerScope: FC<IProps> = (props: IProps) => {
	const { id, customerScopeConfig } = props
	const [tableData, setTableData] = useSetState<{
		data: ICustomerScopeData[]
		allData: ICustomerScopeData[]
		loading: boolean
	}>({
		data: [],
		allData: [],
		loading: false
	})
	const [viewPrice, setViewPrice] = useSetState({ open: false, channelOutletsName: '', applicationScopeId: 0 })
	const reset = () => {
		onFilterData()
	}
	const submit = (e: ICustomerSearchState) => {
		onFilterData(e)
	}

	useEffect(() => {
		if (id) getCustomerScopeData()
	}, [id])

	//  接口返回全量数据，前端进行筛选查询
	const onFilterData = useMemoizedFn((values?: ICustomerSearchState) => {
		let filterData = tableData.allData
		const { channelOutletsName } = values ?? {}
		filterData = filterData.filter(
			(i: ICustomerScopeData) => i.channelOutletsName.indexOf(channelOutletsName || '') > -1
		)
		setTableData({ data: filterData })
	})

	const getCustomerScopeData = useMemoizedFn(() => {
		getListApplicationScopeWithStaticInfos({ priceId: id }).then(({ data }) => {
			setTableData({ data, allData: data })
		})
	})

	return (
		<>
			<div style={{ marginBottom: 16 }}>
				<span style={{ color: '#9D9D9D' }}>适用客户：</span>
				<span>{dict.commodity_price_customer_scope_config[customerScopeConfig]}</span>
			</div>
			<HeaderForm
				schema={searchSchema}
				submit={(e: ICustomerSearchState) => submit(e)}
				reset={reset}
				colon={false}
			/>
			<Table
				dataSource={tableData.data}
				columns={getColumns(setViewPrice)}
				pagination={false}
				rowKey={'id'}
				scroll={{ y: 400 }}
				loading={tableData.loading}
			></Table>
			<CustomerViewPrice
				open={viewPrice.open}
				onClose={() => setViewPrice({ open: false })}
				channelOutletsName={viewPrice.channelOutletsName}
				priceId={id}
				hasVersion={true}
				applicationScopeId={viewPrice.applicationScopeId}
				getConfigData={pageCommodityPriceConfigs}
			/>
		</>
	)
}

export default CustomerScope
