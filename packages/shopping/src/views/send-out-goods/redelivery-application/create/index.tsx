import useLocation from '@/hooks/use-location'
import React, { useMemo, useRef } from '@shared/deps/react'

import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { Button, Divider, message, Modal, Space, Typography } from '@shared/deps/antd'
import { DELIVERY_METHOD_ENUM, DELIVERY_METHOD, schema, COMPONENT_ACTION } from './config'
import { FCP, Locations, State } from './interface'
import { deepOmitBy } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { DELIVERY_TYPE } from './components/receive-info-select/modal/config'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { Values } from './components/order-redelivery-apply-list/interface'
import {
	setDraftRedeliveryApplication,
	setSubmitRedeliveryApplication
} from '@/api/send-out-goods/redelivery-application'
import { getSubmitDataHandler } from './utils'
import { SubmitResult } from './components/fail/interface'
import widgets from './widgets'
import ScrollBar from '@/components/scroll-bar'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import Fail from './components/fail'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const form = ref === null || typeof ref === 'function' ? useRef<FormInstance>(null) : ref
	const { user } = useSelector((store: StoreState) => store.counter)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const onFormDataChange = useMemoizedFn((formData: any) => {
		const history = {
			...History,
			formData: deepOmitBy(formData)
		}
		ReactBus.$emit('update-sub-menu', history)
	})

	const watch: WatchProperties = {
		'#': formData => {
			onFormDataChange(formData)
		},
		orderRedeliveryApplyList: (list: Partial<Values>[]) => {
			const [first = {}] = list.filter(item => item?.redevelopmentPlanItemList?.length)
			const { redevelopmentPlanItemList = [] } = first
			const [firstCommodity = {}] = redevelopmentPlanItemList
			const { warehouseCode } = firstCommodity
			const formData = form.current?.getValues()
			form.current?.setValueByPath('warehouseCode', warehouseCode)
			onFormDataChange({ ...formData, warehouseCode })
		}
	}

	const commodityTotal = useMemo(() => {
		const total = History?.formData?.orderRedeliveryApplyList?.reduce((acc, cur) => {
			const { redevelopmentPlanItemList = [] } = cur
			const total = redevelopmentPlanItemList.reduce((acc, cur) => acc + (cur.currentApplyQty ?? 0), 0)
			return acc + total
		}, 0)
		return total ?? 0
	}, [History])

	const onCancel = useMemoizedFn(() => {
		Modal.confirm({
			title: '确定要取消吗？',
			icon: <ExclamationCircleFilled />,
			content: '取消后将不保存当前页面数据',
			onOk: () => {
				ReactBus.$emit('closeCurrentPage')
			}
		})
	})

	const onDraft = useMemoizedFn(() => {
		form.current?.validateFields().then(values => {
			getSubmitDataHandler(values)
				.then(values => {
					const { id, businessKey } = History ?? {}
					const params = {
						...values,
						redevelopmentId: businessKey ?? id
					}
					setState({ submit: true })
					setDraftRedeliveryApplication<Partial<SubmitResult> | null>(params)
						.then(({ data }) => {
							const {
								errorApplySumList,
								errorRedevelopmentStatusList,
								errorStatusList,
								notExistList,
								failMsg
							} = data ?? {}
							if (failMsg?.length) {
								setState({ fail: { open: true, message: failMsg } })
							} else if (notExistList?.length) {
								setState({ fail: { open: true, notExistList } })
							} else if (errorApplySumList?.length) {
								setState({ fail: { open: true, commodityQtyError: errorApplySumList } })
							} else if (errorRedevelopmentStatusList?.length || errorStatusList?.length) {
								setState({
									fail: {
										open: true,
										commodityStatusError: errorRedevelopmentStatusList || errorStatusList
									}
								})
							} else {
								message.success('暂存改发申请单成功')
								ReactBus.$emit('closeCurrentPage')
							}
						})
						.finally(() => {
							setState({ submit: false })
						})
				})
				.catch(err => {
					setState({ fail: { open: true, message: err } })
				})
		})
	})

	const onSubmit = useMemoizedFn(() => {
		// TODO: 提交
		form.current?.validateFields().then(values => {
			getSubmitDataHandler(values)
				.then(values => {
					const { id, businessKey } = History ?? {}
					const params = {
						...values,
						redevelopmentId: businessKey ?? id
					}
					setState({ submit: true })
					setSubmitRedeliveryApplication<Partial<SubmitResult> | null>(params)
						.then(({ data }) => {
							const {
								errorApplySumList,
								errorRedevelopmentStatusList,
								errorStatusList,
								notExistList,
								issuedInAdvanceNotShipList,
								errorErpCodeList,
								sameConsigneePlanItemCodeList,
								errorWarehouseCodeList,
								errorDeliveryTypeList,
								failMsg
							} = data ?? {}
							if (failMsg?.length) {
								setState({ fail: { open: true, message: failMsg } })
							} else if (errorDeliveryTypeList?.length) {
								setState({ fail: { open: true, errorDeliveryTypeList } })
							} else if (errorErpCodeList?.length) {
								setState({
									fail: {
										open: true,
										errorErpCodeList
									}
								})
							} else if (notExistList?.length) {
								setState({ fail: { open: true, notExistList } })
							} else if (issuedInAdvanceNotShipList?.length) {
								setState({
									fail: {
										open: true,
										commodityStatusError: issuedInAdvanceNotShipList
									}
								})
							} else if (errorApplySumList?.length) {
								setState({ fail: { open: true, commodityQtyError: errorApplySumList } })
								ReactBus.$emit('setRedeliveryApplicationQtyError', errorApplySumList)
							} else if (errorRedevelopmentStatusList?.length || errorStatusList?.length) {
								setState({
									fail: {
										open: true,
										commodityStatusError: errorRedevelopmentStatusList || errorStatusList
									}
								})
							} else if (sameConsigneePlanItemCodeList?.length) {
								const sameWaybillInfoList = sameConsigneePlanItemCodeList.map(code => ({ code }))
								setState({ fail: { open: true, sameWaybillInfoList } })
							} else if (errorWarehouseCodeList?.length) {
								setState({ fail: { open: true, errorWarehouseCodeList } })
							} else {
								message.success('提交改发申请单成功')
								ReactBus.$emit('closeCurrentPage')
							}
						})
						.catch(err => {
							const { response = {} } = err
							const { data = {} } = response
							const { msg, popupType } = data
							if (popupType === 2) {
								setState({ fail: { open: true, message: msg } })
							}
						})
						.finally(() => {
							setState({ submit: false })
						})
				})
				.catch(err => {
					setState({ fail: { open: true, message: err } })
				})
		})
	})

	const init = useMemoizedFn(async () => {
		const { SMALL_WAREHOUSE, SELF_PICKUP } = DELIVERY_TYPE
		const updateDeliveryType = (await props.onAsyncInit?.()) ?? SMALL_WAREHOUSE
		const { action = COMPONENT_ACTION.CREATE, deliveryType = updateDeliveryType, formData } = History ?? {}
		const deliveryMethodOptions = DELIVERY_METHOD_ENUM[deliveryType]
		if (formData) {
			form.current?.setValues(formData)
		} else if (action === COMPONENT_ACTION.CREATE) {
			const { nickname, orgName } = user
			const deliveryMethod = deliveryType === SELF_PICKUP ? DELIVERY_METHOD.SELF_PICKUP : void 0
			form.current?.setValues({ createdName: nickname, rootOrgName: orgName, deliveryType, deliveryMethod })
		}
		form.current?.setSchemaByPath('deliveryMethod', {
			readOnly: deliveryType === SELF_PICKUP,
			props: {
				options: deliveryMethodOptions
			}
		})
	})

	return (
		<div data-content-scroll-hide-y className={style.container}>
			<ScrollBar className={style.main}>
				<FormRender
					ref={form}
					className={style.form}
					schema={schema}
					watch={watch}
					widgets={widgets}
					onMount={init}
				/>
			</ScrollBar>
			<Divider />
			<Space style={{ width: '100%', justifyContent: 'flex-end' }}>
				<Typography.Text type="secondary">
					本次更改商品共 <Typography.Link>{commodityTotal}</Typography.Link> 件
				</Typography.Text>
				<Button onClick={onCancel}>取消</Button>
				<Button type="primary" ghost loading={state.submit} onClick={onDraft}>
					暂存
				</Button>
				<Button type="primary" loading={state.submit} onClick={onSubmit}>
					提交
				</Button>
			</Space>
			<Fail
				open={state.fail?.open}
				commodityStatusError={state.fail?.commodityStatusError}
				commodityQtyError={state.fail?.commodityQtyError}
				notExistList={state.fail?.notExistList}
				errorErpCodeList={state.fail?.errorErpCodeList}
				sameWaybillInfoList={state.fail?.sameWaybillInfoList}
				errorWarehouseCodeList={state.fail?.errorWarehouseCodeList}
				errorDeliveryTypeList={state.fail?.errorDeliveryTypeList}
				message={state.fail?.message}
				onCancel={() => setState({ fail: { open: false } })}
				onOk={() => setState({ fail: { open: false } })}
			/>
		</div>
	)
})

export default Index
