import React, { useEffect, useMemo, useRef } from '@shared/deps/react'
import { useMemoizedFn, useSetState, useSize } from '@shared/deps/ahooks'
import { Alert, Button, Form, Modal, Table, Typography } from '@shared/deps/antd'
import { toPrice } from '@/utils/common'
import { NAME_KEY_ENUM, PriceIcon, failCommondityColumns } from './config'
import { CheckResult, QuickContextProps, State, SubmitOrderResult } from './interface'
import { getCheckCommondityInfo } from '@/api/home/quick'
import { getCheckCommodityHandler, submitInfoHandler } from './utils'
import { TABS_KEY } from './components/commodity-tabs/interface'
import { submitOrder } from '@/api/order'
import { ADD_INDEX, navigate } from '@/utils'
import NoPermission from '@/components/no-permission'
import Template from '@/components/template'
import ScrollBar from '@/components/scroll-bar'
import CommodityImport from './components/commodity-import'
import CommodityTabs from './components/commodity-tabs'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const QuickContext = React.createContext<Partial<QuickContextProps>>({})

const Index: React.FC = () => {
	const scrollRef = useRef<HTMLDivElement>(null)
	const [form] = Form.useForm()
	const [quickContextValue, setQuickContext] = useSetState<Partial<QuickContextProps>>({
		form,
		tabsKey: TABS_KEY.STANDARD
	})
	const { tabsKey } = quickContextValue
	const [state, setState] = useSetState<Partial<State>>({
		submit: false,
		settlementConfirm: { open: false, failCommodityList: [] }
	})

	const scrollSize = useSize(scrollRef)

	const TABS_NAME = useMemo(() => tabsKey && NAME_KEY_ENUM[tabsKey], [tabsKey])

	// 商品全部检查失败
	const ALL_FAIL = useMemo(() => {
		if (TABS_NAME) {
			const selectedRowKeys = quickContextValue[`${TABS_NAME}_SELECTED_ROW_KEYS`]
			return state.settlementConfirm?.failCommodityList.length === selectedRowKeys?.length
		}
	}, [state.settlementConfirm?.failCommodityList])

	const total = useMemo(() => {
		if (TABS_NAME) {
			let nums = 0
			const list = quickContextValue[`${TABS_NAME}_LIST`]
			const keys = quickContextValue[`${TABS_NAME}_SELECTED_ROW_KEYS`]
			const amount = keys?.reduce<number>((n, key) => {
				const { price, num, productionCodeId, specificationList } =
					list?.find(item => item.commodityRowKey === key) ?? {}
				if (productionCodeId) {
					const { price } = specificationList?.find(item => item.productionCodeId === productionCodeId) ?? {}
					const _price = Number(price ?? 0)
					n += (isNaN(_price) ? 0 : _price) * (num ?? 0)
				} else {
					const _price = Number(price ?? 0)
					n += (isNaN(_price) ? 0 : _price) * (num ?? 0)
				}
				nums += num ?? 0
				return n
			}, 0)
			return { term: list?.length ?? 0, nums, amount: toPrice(amount ?? 0) }
		}
	}, [quickContextValue])

	// 提交检查
	const onSubmit = () => {
		form.validateFields().then(() => {
			getCheckCommodityHandler(quickContextValue).then(amount => {
				setState({ loading: true })
				getCheckCommondityInfo<CheckResult>(amount)
					.then(({ data }) => {
						const { failCommodityList, resultFlag } = data
						if (resultFlag) {
							onConfirm()
						} else {
							const settlementConfirm = { open: true, failCommodityList }
							setState({ settlementConfirm })
						}
					})
					.finally(() => {
						setState({ loading: false })
					})
			})
		})
	}

	// 关闭提交检查弹窗
	const onCloseBatchOperationResults = () => {
		setState({ settlementConfirm: { open: false, failCommodityList: [] } })
	}

	// 确认提交
	const onConfirm = () => {
		const params = submitInfoHandler(quickContextValue, state.settlementConfirm?.failCommodityList) ?? {}
		setState({ submit: true })
		// 提交订单
		submitOrder<Partial<SubmitOrderResult> | null>(params)
			.then(({ data }) => {
				const { consignee, customerName, orderSettleKey, supplier, supplierName, supplierOutletsId } =
					data ?? {}
				if (orderSettleKey) {
                    const tabKey = Number(quickContextValue.tabsKey)
                    const orderType = tabKey === 3 ? 4 : tabKey // 二类订单orderType是4，但tabKey是3
					navigate(`/order-center/order/create`, {
						state: {
							consignee,
							customerName,
							key: orderSettleKey,
							orderType,
							placeOrderType: 1,
							supplier,
							supplierName,
							supplierOutletsId
						}
					})
				}
			})
			.finally(() => {
				setState({ submit: false })
			})
	}

	const onScroll = useMemoizedFn((e: React.UIEvent<HTMLDivElement, UIEvent>) => {
		const scrollContent = e.target as HTMLDivElement
		const scroll = scrollContent?.parentElement
		const { scrollTop = 0, clientHeight = 0, scrollHeight = 0 } = scrollContent ?? {}
		if (clientHeight === scrollHeight) return scroll?.removeAttribute('data-scroll')
		if (scrollTop + clientHeight === scrollHeight) {
			scroll?.setAttribute('data-scroll', 'bottom')
		} else if (scrollTop > 0) {
			scroll?.setAttribute('data-scroll', '')
		} else {
			scroll?.setAttribute('data-scroll', 'top')
		}
	})

	const init = useMemoizedFn(() => {
		const scrollContent = scrollRef.current
		const scroll = scrollContent?.parentElement
		const { scrollTop = 0, clientHeight = 0, scrollHeight = 0 } = scrollContent ?? {}
		if (clientHeight === scrollHeight) {
			return scroll?.removeAttribute('data-scroll')
		}
		if (scrollTop + clientHeight === scrollHeight) {
			scroll?.setAttribute('data-scroll', 'bottom')
		} else if (scrollTop > 0) {
			scroll?.setAttribute('data-scroll', '')
		} else {
			scroll?.setAttribute('data-scroll', 'top')
		}
	})

	useEffect(init, [scrollSize])

	return (
		<Template type="link" src="/home/quick" fillers={<NoPermission />}>
			<div className={style.quick}>
				<div className={style.scroll}>
					<div ref={scrollRef} className={style.scroll_content} onScroll={onScroll}>
						<QuickContext.Provider value={_.assign(quickContextValue ?? {}, { setQuickContext })}>
							<Form form={form} component={false}>
								<CommodityImport />
								<CommodityTabs />
							</Form>
						</QuickContext.Provider>
					</div>
				</div>
				<div className={style.settlement}>
					<Template open={!!total?.nums}>
						<div>
							<span>
								已选择 <Typography.Link strong>{total?.term}</Typography.Link> 项
							</span>{' '}
							<span>
								共 <Typography.Link strong>{total?.nums}</Typography.Link> 件
							</span>
						</div>
					</Template>
					<div>
						总金额：
						<Typography.Text strong style={{ color: '#F1761C' }}>
							¥{total?.amount}
						</Typography.Text>
						元
					</div>
					<Button
						className={style.amount_btn}
						type="primary"
						icon={<PriceIcon />}
						loading={state.loading}
						onClick={onSubmit}
					>
						结算
					</Button>
				</div>
			</div>
			<Modal
				title="结算确认"
				width={800}
				open={state.settlementConfirm?.open}
				cancelButtonProps={{ hidden: ALL_FAIL }}
				okButtonProps={{ loading: state.submit }}
				okText={ALL_FAIL ? '确认' : '结算'}
				onCancel={onCloseBatchOperationResults}
				onOk={ALL_FAIL ? onCloseBatchOperationResults : onConfirm}
			>
				<Template
					open={ALL_FAIL}
					fillers={<Alert message="以下商品无法结算，请确认是否对其他已选商品进行结算" type="error" />}
				>
					<Alert message="以下商品无法结算，请确认" type="error" />
				</Template>

				<Table
					rowKey={'index'}
					columns={failCommondityColumns}
					dataSource={ADD_INDEX(state.settlementConfirm?.failCommodityList)}
					pagination={false}
					style={{ marginTop: 16 }}
				/>
			</Modal>
		</Template>
	)
}

export { QuickContext }

export default Index
