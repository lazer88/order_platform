import React, { useEffect, useRef } from '@shared/deps/react'
import { DownOutlined } from '@ant-design/icons'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Popover, Space, Spin, Typography, message } from '@shared/deps/antd'
import { FORM_TYPE, FORM_TITLE, schema, request } from './config'
import { dict } from '../../commodity-select/config'
import { Columns, FCP, FCR, State } from './interface'
import { fromDataHandler, getInvoiceInfo } from './utils'
import { getInvoiceDetail } from '@/api/finance/invoicing'
import { addressInfoHandler } from '../utils'
import Drawer from '@/components/drawer'
import Template from '@/components/template'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import PreciseClick from '@/components/precise-click'
import address from './address'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const Index: React.FC<FCP> = props => {
	let isRender = true
	const form = useRef<FormInstance>(null)
	const [state, setState] = useSetState<State>({
		type: FORM_TYPE.CREATE,
		open: false,
		data: [],
		loading: false,
		submit: false
	})

	const watch: WatchProperties = {
		type: invoiceType => {
			setState({ invoiceType })
		}
	}

	const onSelect = (values: Partial<Columns>) => {
		const { id, invoiceSelect = true } = values
		getInvoiceDetail<Partial<Columns>>({ invoiceId: id }).then(({ data }) => {
			const {
				registrationProvinceCode,
				registrationProvinceName,
				registrationCityCode,
				registrationCityName,
				registrationDowntownCode,
				registrationDowntownName,
				registrationDetailAddress,
				ticketCollectionProvinceCode,
				ticketCollectionProvinceName,
				ticketCollectionCityCode,
				ticketCollectionCityName,
				ticketCollectionDowntownCode,
				ticketCollectionDowntownName,
				ticketCollectionDetailAddress,
				..._values
			} = data
			const params = {
				..._values,
				registrationAddress: addressInfoHandler(
					registrationProvinceCode,
					registrationProvinceName,
					registrationCityCode,
					registrationCityName,
					registrationDowntownCode,
					registrationDowntownName,
					registrationDetailAddress
				),
				ticketCollectionAddress: addressInfoHandler(
					ticketCollectionProvinceCode,
					ticketCollectionProvinceName,
					ticketCollectionCityCode,
					ticketCollectionCityName,
					ticketCollectionDowntownCode,
					ticketCollectionDowntownName,
					ticketCollectionDetailAddress
				)
			}
			props.onChange?.({ ...params, invoiceSelect })
		})
	}

	const onCreate = () => {
		setState({ type: FORM_TYPE.CREATE, open: true })
	}

	const onEdit = useMemoizedFn((values: Partial<Columns>) => {
		const { id } = values
		setState({ type: FORM_TYPE.EDIT, open: true, id, loading: true })
		getInvoiceDetail<Partial<Columns>>({ invoiceId: id })
			.then(({ data }) => {
				const {
					registrationProvinceCode,
					registrationProvinceName,
					registrationCityCode,
					registrationCityName,
					registrationDowntownCode,
					registrationDowntownName,
					registrationDetailAddress,
					ticketCollectionProvinceCode,
					ticketCollectionProvinceName,
					ticketCollectionCityCode,
					ticketCollectionCityName,
					ticketCollectionDowntownCode,
					ticketCollectionDowntownName,
					ticketCollectionDetailAddress,
					..._values
				} = data
				const params = {
					..._values,
					registrationAddress: addressInfoHandler(
						registrationProvinceCode,
						registrationProvinceName,
						registrationCityCode,
						registrationCityName,
						registrationDowntownCode,
						registrationDowntownName,
						registrationDetailAddress
					),
					ticketCollectionAddress: addressInfoHandler(
						ticketCollectionProvinceCode,
						ticketCollectionProvinceName,
						ticketCollectionCityCode,
						ticketCollectionCityName,
						ticketCollectionDowntownCode,
						ticketCollectionDowntownName,
						ticketCollectionDetailAddress
					)
				}
				form.current?.setValues(params)
			})
			.finally(() => {
				setState({ loading: false })
			})
	})

	const onClose = () => {
		form.current?.resetFields()
		setState({ open: false })
	}

	const onSubmit = useMemoizedFn(() => {
		form.current?.validateFields().then(values => {
			const params = fromDataHandler(values, props.channelOutletsId, state.id)
			setState({ submit: true })
			request[state.type](params)
				.then(() => {
					// 更新缓存
					getInvoiceInfo(props.channelOutletsId ?? 0, false).then(data => {
						if (props.invoiceSelect) {
							if (props.id === state.id) {
								const { id } = params
								onSelect({ id })
							}
						} else {
							if (data?.some(item => item.isDefault)) {
								const { id } = data.find(item => item.isDefault) ?? {}
								onSelect({ id, invoiceSelect: false })
							} else {
								const values: Record<string, any> = _.cloneDeep(params)
								Object.keys(values).forEach(key => {
									values[key] = void 0
								})
								props.onChange?.(values)
							}
						}
						message.success(`发票${FORM_TITLE[state.type]}成功`)
						// 组件被销毁时不执行
						if (isRender) {
							form.current?.resetFields()
							setState({ open: false, data })
						}
					})
				})
				.finally(() => {
					setState({ submit: false })
				})
		})
	})

	const init = () => {
		getInvoiceInfo(props.channelOutletsId ?? 0).then(data => {
			// 组件被销毁时不执行
			if (isRender) {
				setState({ data })
			}
		})
		return () => {
			isRender = false
		}
	}

	useEffect(init, [])

	return (
		<>
			<Popover
				placement="bottomLeft"
				trigger={['click']}
				zIndex={1000}
				content={
					<div className={style.invoice_select}>
						<Space direction="vertical" size={16}>
							<Button type="primary" size="small" ghost onClick={onCreate}>
								新增发票
							</Button>
							<div className={style.invoice_select_list}>
								{state.data?.map((item, index) => {
									const {
										type,
										ticketCollectionProvinceName,
										ticketCollectionCityName,
										ticketCollectionDowntownName,
										ticketCollectionDetailAddress
									} = item
									const ticketCollectionAddress = `${ticketCollectionProvinceName}${ticketCollectionCityName}${ticketCollectionDowntownName}${ticketCollectionDetailAddress}`

									return (
										<div className={style.invoice_select_item} key={index}>
											<PreciseClick className={style.content_info} onClick={() => onSelect(item)}>
												<div className={style.content_info_title}>
													<span className={style.content_info_type}>
														{dict.finance_invoice_type?.[type ?? '']}
													</span>
													<span className={style.content_info_item}>
														<label>发票抬头：</label>
														{item.invoiceTitle};
													</span>
													<span className={style.content_info_item}>
														<label>纳税人识别号：</label>
														{item.taxpayerCode};
													</span>
												</div>
												<div className={style.content_info_box}>
													<span className={style.content_info_item}>
														<label>开户银行：</label>
														{dict.global_bank?.[item.depositBank ?? '']};
													</span>
													<span className={style.content_info_item}>
														<label>所属支行：</label>
														{item.branchBank};
													</span>
													<span className={style.content_info_item}>
														<label>银行账号：</label>
														{item.bankAccount};
													</span>
													<span className={style.content_info_item}>
														<label>注册地址：</label>
														{item.registrationDetailAddress};
													</span>
													<span className={style.content_info_item}>
														<label>注册电话：</label>
														{item.registrationPhone};
													</span>
													<Template open={[1, 2].includes(type ?? 0)}>
														<span className={style.content_info_item}>
															<label>收票人：</label>
															{item.ticketCollector};
														</span>
														<span className={style.content_info_item}>
															<label>联系电话：</label>
															{item.contactPhone};
														</span>
														<span className={style.content_info_item}>
															<label>收票地址：</label>
															{ticketCollectionAddress};
														</span>
													</Template>
												</div>
											</PreciseClick>
											<Button
												type="primary"
												className={style.content_info_edit_btn}
												size="small"
												ghost
												onClick={() => onEdit(item)}
											>
												编辑
											</Button>
										</div>
									)
								})}
							</div>
						</Space>
					</div>
				}
			>
				<Typography.Link style={{ fontSize: 14 }}>
					<Space size={8}>
						选择发票
						<DownOutlined />
					</Space>
				</Typography.Link>
			</Popover>
			<Drawer
				title={`${FORM_TITLE[state.type]}发票`}
				open={state.open}
				okButtonProps={{ loading: state.loading || state.submit }}
				onClose={onClose}
				onOk={onSubmit}
			>
				<Spin spinning={state.loading}>
					<FormRender
						ref={form}
						schema={schema({ invoiceType: state.invoiceType })}
						widgets={{ address }}
						watch={watch}
					/>
				</Spin>
			</Drawer>
		</>
	)
}

export type { FCR }

export default Index
