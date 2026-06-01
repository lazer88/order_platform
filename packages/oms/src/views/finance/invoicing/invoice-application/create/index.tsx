import useLocation from '@/hooks/use-location'
import React, { useMemo, useRef } from 'react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'

import { useMemoizedFn, useSetState } from 'ahooks'
import { Button, Divider, Flex, message, Modal, Space, Steps, Table, Typography } from 'antd'
import { failColumns, items, request, STATUS, TITLE_NAME } from './config'
import { eventBus } from '@/utils/common'
import ScrollBar from '@/components/scroll-bar'
import Template from '@/components/template'
import { Location, State, FailCommodityColumns, SubmitResult } from './interface'
import { Columns } from './components/invoice-filling/widgets/commodity/interface'
import { dict } from './components/invoice-filling/config'
import _ from 'lodash'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { fromDataHandler } from './components/invoice-filling/widgets/invoice-select/content/util'
import { FormInstance } from '@/components/form-render'
import { channelOutletsOptions } from './components/commodity-select/config'

const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const { id, status = STATUS.CREATE, active = 0 } = History ?? {}
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({})

	const FAIL_MODAL_WIDTH = useMemo(() => {
		const { commodityList = [] } = state.fail ?? {}
		return commodityList.length !== 0 ? 1000 : void 0
	}, [state.fail?.commodityList])

	const content = useMemo(() => {
		const { content: Content = React.forwardRef<Partial<FormInstance>>(() => <></>) } = items[active]
		return <Content ref={form} />
	}, [active])

	const next = useMemoizedFn(() => {
		if (History?.commoditySelect?.selectedRows?.length) {
			eventBus.$emit('update-sub-menu', { ...History, active: active + 1 })
		} else {
			messageApi.error('请选择商品')
		}
	})

	const prev = useMemoizedFn(() => {
		const { active = 0 } = History ?? {}
		eventBus.$emit('update-sub-menu', { ...History, active: active - 1 })
	})

	const onCancel = useMemoizedFn(() => {
		eventBus.$emit('closeCurrentPage', { path: toAdminPath('/finance/invoicing') })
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
				messageApi.error(msg)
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

	const onSubmit = useMemoizedFn(() => {
		form.current
			?.validateFields()
			.then(formData => {
				// TODO: 提交
				const { commoditySelect = {}, invoiceFilling = {} } = History ?? {}
				const { invoiceId } = invoiceFilling
				const {
					customerName,
					supplierName,
					recipientIdList,
					commodityList: commodityListCopy = [],
					...invoiceInfo
				} = formData
				// 检查品类是否一致
				const invoiceCategorys: number[] = commodityListCopy.map(({ invoiceCategory = 0 }) => invoiceCategory)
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
						const { channelOutletsId } = commodityListCopy[0]
						const channelOutletsName = channelOutletsOptions.find(
							({ id = 0 }) => id === channelOutletsId
						)?.name
						const params = {
							id,
							channelOutletsId,
							channelOutletsName,
							recipientIdList,
							commodityList,
							invoiceInfo: {
								...fromDataHandler(invoiceInfo),
								invoiceId
							}
						}
						checkLegitimacy(commodityListCopy, invoiceInfo).then(() => {
							setState({ submit: true })
							request[status]<Partial<SubmitResult> | null>?.(params)
								.then(({ data }) => {
									const { failCommodityList, msg, result } = data ?? {}
									if (result) {
										message.success(`${TITLE_NAME[status]}开票申请单成功`)
										onCancel()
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
											const selectedRowsCopy = commoditySelect.selectedRows?.map(item => {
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
											eventBus.$emit('update-sub-menu', {
												...History,
												commoditySelect: {
													...commoditySelect,
													selectedRows: selectedRowsCopy
												}
											})
										}
										setState({ fail: { open: true, msg, commodityList: failCommodityListCopy } })
									}
								})
								.catch(err => {
									const { msg, popupType } = err
									if (popupType === 2) {
										setState({ fail: { open: true, msg } })
									}
								})
								.finally(() => {
									setState({ submit: false })
								})
						})
					} else {
						message.error('开票信息不能为空')
					}
				} else {
					Modal.confirm({
						type: 'error',
						title: `${TITLE_NAME[status]}开票申请`,
						content: (
							<Typography.Text>
								不同品类商品需分开申请开票，
								<Typography.Text type="danger">操作失败，请检查！</Typography.Text>
							</Typography.Text>
						)
					})
				}
			})
			.catch(err => {
				const id = err?.errorFields?.[0]?.name?.join('_')
				const element = document.getElementById(id)
				element?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
			})
	})

	return (
		<Flex vertical style={{ height: '100%' }}>
			<Steps
				labelPlacement="vertical"
				current={History?.active}
				items={items}
				size={'small'}
				style={{ maxWidth: 520, margin: '0 auto 32px' }}
			/>
			<ScrollBar>{content}</ScrollBar>
			<Divider size="middle" />
			<Space size={'middle'} style={{ justifyContent: 'center' }}>
				<Button type="primary" ghost onClick={onCancel}>
					取消
				</Button>
				<Template open={active > 0}>
					<Button type="primary" ghost onClick={prev}>
						上一步
					</Button>
				</Template>
				<Template open={active < items.length - 2}>
					<Button type="primary" disabled={!History?.commoditySelect?.selectedRows?.length} onClick={next}>
						下一步
					</Button>
				</Template>
				<Template open={active === items.length - 2}>
					<Button type="primary" onClick={onSubmit}>
						提交
					</Button>
				</Template>
			</Space>
			<Modal
				title="操作失败"
				open={state.fail?.open}
				width={FAIL_MODAL_WIDTH}
				onCancel={() => setState({ fail: { open: false } })}
				onOk={() => setState({ fail: { open: false } })}
			>
				<Space direction="vertical" size={16} style={{ width: '100%' }}>
					<Space direction="vertical">
						<Typography.Text strong style={{ paddingLeft: 22 }}>
							{TITLE_NAME[status]}开票申请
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
			{messageContext}
		</Flex>
	)
}

export default React.memo(Index)
