import { getCommodityList } from '@/api/home'
import FormRender, { Schema } from '@/components/form-render'
import store from '@/store'
import { BarsOutlined, AppstoreOutlined } from '@ant-design/icons'
import { useMemoizedFn, useResetState, useUpdateEffect } from '@shared/deps/ahooks'
import { Button, Pagination, Spin } from '@shared/deps/antd'
import Card, { DataType } from '@/components/card'
import type { FormInstance } from '@shared/deps/form-render'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { Empty } from '@shared/deps/antd'
import noData from '@/assets/images/nodata.png'
import { getBtnJurisdiction, lazyImage } from '@/utils/common'
import NoPermission from '@/components/no-permission'
import ListTable from './list-table'
import Template from '@/components/template'

type IState = {
	page: number
	size: number
	commodityCodeFuzzy?: string
	commodityModelFuzzy?: string
}
const SearchList = ({ params, type = 1 }: { params: object | null;type?: number }) => {
	const formRef = useRef<FormInstance>(null)
	const [loading, setLoading] = useState(false)
	const [state, setState, resetState] = useResetState<IState>({
		page: 1,
		size: 20
	})
	const [cardType, setCardType] = useState(true)
	const [list, setList] = useState<{ total: number; data: DataType[] }>({ total: 0, data: [] })

	const onSearch = useMemoizedFn(async () => {
		try {
			setLoading(true)
			const res = await getCommodityList({ ...(params ?? {}), ...state, type })
			setList({
				total: res.data.total,
				data: res.data.records
			})
			var lazyloadImages = document.querySelectorAll('.lazy')
			lazyImage(Array.from(lazyloadImages))
			setLoading(false)
		} catch (error) {
			setLoading(false)
		}
	})

	useEffect(() => {
		onSearch()
	}, [state])

	useUpdateEffect(() => {
		if (params) {
			setState({
				...state,
				page: 1
			})
		}
	}, [params])

	const onChange = (page: number, pageSize: number) => {
		setState(prev => ({
			...prev,
			page,
			size: pageSize
		}))
	}

	return (
        <Template type="link" src={type == 3 ? '/home/rebate' : "/home/browser"} fillers={<NoPermission />}>
			<Spin spinning={loading}>
				{list.total == 0 ? (
					<Empty
						styles={{
                            image: {
                                marginTop: 200,
                                marginBottom: 24
                            }
						}}
						image={noData}
					/>
				) : (
					<>
						<div className="flex" style={{ justifyContent: 'flex-end' }}>
							共<span style={{ color: '#503FA6' }}>{list.total}</span>条
							<div
								style={{
									width: 20,
									height: 20,
									background: '#f5f4fb',
									marginRight: 12,
									marginLeft: 32,
									cursor: 'pointer'
								}}
								className="flex-center flex-v-center "
								onClick={() => setCardType(false)}
							>
								<BarsOutlined style={{ fontSize: 14, color: cardType ? '#BCBCBC' : '#503FA6' }} />
							</div>
							<div
								style={{ width: 20, height: 20, background: '#f5f4fb', cursor: 'pointer' }}
								className="flex-center flex-v-center "
								onClick={() => {
									setCardType(true)
									setTimeout(() => {
										var lazyloadImages = document.querySelectorAll('.lazy')
										lazyImage(Array.from(lazyloadImages))
									}, 500)
								}}
							>
								<AppstoreOutlined style={{ fontSize: 14, color: cardType ? '#503FA6' : '#BCBCBC' }} />
							</div>
						</div>
						<div className="flex" style={{ width: 1320, flexWrap: 'wrap', gap: 16 }}>
							{cardType ? (
                                    list.data.map(i => <Card key={i.commodityId} item={i as any} type={type == 3 ? 4:1 } />)
							) : (
								<div style={{ marginTop: '16px' }}>
									<ListTable
										list={
											list.data.map(o => ({
												commodityId: o.commodityId,
												commodityKey: o.commodityId,
												price: o.price,
												onSale: true,
												num: 1,
												isCustomizable: o.isCustomizable,
												isMonthPlanModel: o.isMonthPlanModel,
												isPriceVisible: o.isPriceVisible,
												cartCommodityInfoVO: {
													code: o.commodityCode,
													deliveryPeriod: o.deliveryPeriod,
													mainPicture: o.commodityMajorPicture,
													model: o.commodityModel,
													title: o.commodityName,
													unit: o.unit,
													attribute: o.attribute,
													stockDisplay: o.stockDisplay,
                                                    businessClassification: o.businessClassification
                                                },
                                                priceRelationId: o.priceRelationId,
                                                productLineValue: o.productLineValue,
                                                priceId: o.priceId,
												applicationDimension: o.applicationDimension,
												specificationList: o.specificationList
											})) as any
										}
                                        type={type} //和返利专区公用列表
									/>
								</div>
							)}
						</div>
						<div className="flex-end" style={{ marginBottom: 24 }}>
							<Pagination
								showTotal={total => `共 ${total} 条`}
								defaultPageSize={20}
								current={state.page}
								total={list.total}
								showQuickJumper
								onChange={onChange}
							/>
						</div>
					</>
				)}
			</Spin>
		</Template>
	)
}
export default SearchList
