import useLocation from '@/hooks/use-location'
import React, { createContext, useMemo, useRef, useState } from '@shared/deps/react'

import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Steps, Table, Typography, message } from '@shared/deps/antd'
import { FailCommodityColumns, InvoiceContextProps, Locations, State, SubmitResult } from './interface'
import { FormInstance } from '@/components/form-render'
import { CURRENT, failColumns, request, statusMap } from './config'
import { Columns } from './components/commodity-select/interface'
import { fromDataHandler } from './components/invoicing-info/invoice-select/utils'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import CommoditySelect from './components/commodity-select'
import InvoicingInfo from './components/invoicing-info'
import Template from '@/components/template'
import ScrollBar from '@/components/scroll-bar'
import style from './style.module.scss'
import ReactBus from '@/utils/react-bus'
import { cx } from '@shared/deps'
import _ from '@shared/deps/lodash'
import { dict } from '../config'

const InvoiceContext = createContext<Partial<InvoiceContextProps>>({})

const Index = React.forwardRef<FormInstance, { status: 'create' | 'update' }>((props, ref) => {
	const form = typeof ref === 'function' || ref === null ? useRef<FormInstance>(null) : ref
	const { status = 'create' } = props
	const { state: HistoryState } = useLocation() as Locations
	const { selectedRows, selectedRowKeys } = HistoryState?.[CURRENT.SELECT_COMMODITY] ?? {}
	const { invoiceId } = HistoryState?.[CURRENT.INVOICING_INFO] ?? {}
	const [current, setCurrent] = useState(
		HistoryState?.current ?? (status === 'create' ? CURRENT.SELECT_COMMODITY : CURRENT.INVOICING_INFO)
	)
	const [state, setState] = useSetState<Partial<State>>({ fail: { open: false, msg: '', commodityList: [] } })
	const [contextValue, setContextValue] = useSetState<Partial<Omit<InvoiceContextProps, 'setContext'>>>({
		loading: false
	})
	const items = useMemo(
		() => [
			{
				title: '选择商品',
				element: <CommoditySelect current={CURRENT.SELECT_COMMODITY} />,
				next: () => {
					return new Promise<void>((resolve, reject) => {
						if ((selectedRowKeys?.length ?? 0) === 0) {
							reject('请选择商品')
						} else {
							resolve()
						}
					})
				},
				key: '1'
			},
			{
				title: '填写开票信息',
				element: <InvoicingInfo ref={form} status={status} current={CURRENT.INVOICING_INFO} />,
				key: '2'
			},
			{
				title: '完成',
				key: '3'
			}
		],
		[selectedRowKeys]
	)

	const onPrev = () => {
		onCurrentChange(current - 1)
	}

	const onNext = () => {
		items[current]
			.next?.()
			.then(() => {
				onCurrentChange(current + 1)
			})
			.catch(msg => {
				message.error(msg)
			})
	}

	const onCurrentChange = useMemoizedFn((current: number) => {
		const historyState = _.assign(HistoryState, { current })
		setCurrent(current)
		ReactBus.$emit('update-sub-menu', historyState)
	})

	const checkLegitimacy = (commodityList: Partial<Columns>[], invoiceInfo: any) => {
		const { type, registrationAddress } = invoiceInfo
		return new Promise<void>((resolve, reject) => {
			const ADDRESS_MAX_MAP: Record<string, number[]> = {
				33: [1, 2, 3, 4],
				110: [5, 6]
			}
			const ADDRESS_MAX_LENGTH = Object.keys(ADDRESS_MAX_MAP).find(key => ADDRESS_MAX_MAP[key].includes(type))
			const maxl: Record<string, number[]> = {
				100: [3, 4],
				2000: [1, 2, 3, 4]
			}
			const key = Object.keys(maxl).find(key => maxl[key].includes(type))
			// 开票总价
			const priceTotal = commodityList.reduce((n, item) => {
				const price = _.round((item.commodityPrice ?? 0) * (item.currentInvoiceQuantity ?? 0), 2)
				return _.round(n + price, 2)
			}, 0)
			// 注册地址长度
			if (registrationAddress?.details?.length > Number(ADDRESS_MAX_LENGTH)) {
				const msg = `《${dict.finance_invoice_type?.[type]}》 注册地址长度不能超过${ADDRESS_MAX_LENGTH}个字符`
				message.error(msg)
			}
			// 商品行大于开票类型允许的最大行数
			else if (commodityList.length > Number(key)) {
				const msg = `当前开票商品已超 《${dict.finance_invoice_type?.[type]}》 商品行上限`
				setState({ fail: { open: true, msg } })
			}
			// 开票总价大于开票类型允许的最大金额
			else if (priceTotal > 100000000) {
				setState({ fail: { open: true, msg: '当前开票商品已超1亿开票金额上限' } })
			} else {
				resolve()
			}
		})
	}

	const onSubmit = () => {
		form?.current?.validateFields().then(fromData => {
			const { customerName, supplierName, commodityList: commodityListCopy, ...invoiceInfo } = fromData
			// 检查品类是否一致
			const invoiceCategorys: number[] = commodityListCopy.map((item: Partial<Columns>) => item.invoiceCategory)
			if (Array.from(new Set(invoiceCategorys)).length === 1) {
				if (invoiceInfo.type) {
					const commodityList = commodityListCopy.map((item: Partial<Columns>) => {
						const {
							batchNum,
							commodityCode,
							commodityModel,
							currentInvoiceQuantity,
							orderDeliveryInfoCode,
							id,
							productionCode
						} = item
						return {
							batchNum,
							commodityCode,
							commodityModel,
							currentInvoiceQuantity,
							deliveryInfoCode: orderDeliveryInfoCode,
							deliveryInfoDetailId: id,
							productionCode
						}
					})
					const params = {
						id: HistoryState?.id,
						commodityList,
						invoiceInfo: {
							...fromDataHandler(invoiceInfo),
							invoiceId
						}
					}
					checkLegitimacy(commodityListCopy, invoiceInfo).then(() => {
						setContextValue({ submit: true })
						request[status]<Partial<SubmitResult> | null>?.(params)
							.then(({ data }) => {
								const { failCommodityList, msg, result } = data ?? {}
								if (result) {
									message.success(`${statusMap[status]}开票申请单成功`)
									onClose()
								} else {
									const failCommodityListCopy = failCommodityList?.map(
										(item: Partial<FailCommodityColumns>, index: number) => {
											return {
												...item,
												key: index
											}
										}
									)
									const exceedingTheRequestedInvoiceQuantity = failCommodityListCopy?.filter(
										item => item.failReason === '超过可申请开票数量'
									)
									// 超过申请开票数量、回写
									if (exceedingTheRequestedInvoiceQuantity?.length) {
										const selectedRowsCopy = selectedRows?.map(item => {
											const _item = exceedingTheRequestedInvoiceQuantity?.find(
												_item => item.id === _item.deliveryInfoDetailId
											)
											if (_item) {
												item.appliedInvoicesQty = _item.appliedInvoicesQty
											}
											return item
										})
										form.current?.setValueByPath(
											'commodityList',
											selectedRowsCopy?.map(item => {
												const { currentInvoiceQuantity } =
													commodityList?.find(
														(_item: Partial<{ deliveryInfoDetailId: number }>) =>
															item.id === _item.deliveryInfoDetailId
													) ?? {}
												item.currentInvoiceQuantity = currentInvoiceQuantity
												return item
											})
										)
										ReactBus.$emit('update-sub-menu', {
											...HistoryState,
											[CURRENT.SELECT_COMMODITY]: {
												...HistoryState?.[CURRENT.SELECT_COMMODITY],
												selectedRows: selectedRowsCopy
											}
										})
									}
									setState({ fail: { open: true, msg, commodityList: failCommodityListCopy } })
								}
							})
							.finally(() => {
								setContextValue({ submit: false })
							})
					})
				} else {
					message.error('开票信息不能为空')
				}
			} else {
				Modal.confirm({
					type: 'error',
					title: `${statusMap[status]}开票申请`,
					content: (
						<Typography.Text>
							不同品类商品需分开申请开票，
							<Typography.Text type="danger">操作失败，请检查！</Typography.Text>
						</Typography.Text>
					)
				})
			}
		})
	}

	const onClose = () => {
		ReactBus.$emit('closeCurrentPage', { to: HistoryState?.toClosePath ?? '/finance/invoicing' })
	}

	return (
		<div className={style.invoicing_create}>
			<InvoiceContext.Provider value={{ ...contextValue, setContext: setContextValue }}>
				<Steps
					current={current}
					labelPlacement="vertical"
					size="small"
					items={items.map(item => ({ title: item.title }))}
				/>
				<div className={cx(style.content, { [style.content_1]: current === 1 })}>
					<ScrollBar style={{ height: 'calc(var(--content-scroll-height) - 157px)' }}>
						{items[current].element}
					</ScrollBar>
				</div>
				<div className={style.footer}>
					<Button type="primary" ghost onClick={onClose}>
						取消
					</Button>
					<Template open={current > 0}>
						<Button type="primary" ghost style={{ margin: '0 8px' }} onClick={() => onPrev()}>
							上一步
						</Button>
					</Template>
					<Template open={current < items.length - 2}>
						<Button type="primary" loading={contextValue.loading} onClick={() => onNext()}>
							下一步
						</Button>
					</Template>
					<Template open={current === items.length - 2}>
						<Button
							type="primary"
							disabled={contextValue.loading}
							loading={contextValue.submit}
							onClick={onSubmit}
						>
							{statusMap[status]}
						</Button>
					</Template>
				</div>
			</InvoiceContext.Provider>
			<Modal
				title="操作失败"
				open={state.fail?.open}
				width={(state.fail?.commodityList?.length ?? 0) !== 0 ? 1000 : void 0}
				onCancel={() => setState({ fail: { open: false } })}
				onOk={() => setState({ fail: { open: false } })}
			>
				<Space direction="vertical" size={16} style={{ width: '100%' }}>
					<Space direction="vertical">
						<Typography.Text strong style={{ paddingLeft: 22 }}>
							{statusMap[status]}开票申请
						</Typography.Text>
						<Typography.Text type="secondary" style={{ paddingLeft: 22 }}>
							{state.fail?.msg}
						</Typography.Text>
						<Space>
							<ExclamationCircleTwoTone twoToneColor={'red'} />
							<Typography.Text type="danger">操作失败、请检查！</Typography.Text>
						</Space>
					</Space>
					<Template open={(state.fail?.commodityList?.length ?? 0) !== 0}>
						<Table columns={failColumns} dataSource={state.fail?.commodityList} pagination={false} />
					</Template>
				</Space>
			</Modal>
		</div>
	)
})

export { InvoiceContext }

export default Index
