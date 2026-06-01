import useLocation from '@/hooks/use-location'
import React, { useMemo, useRef } from '@shared/deps/react'

import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { Button, Checkbox, Divider, message, Modal, Space, Typography } from '@shared/deps/antd'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { schema } from './config'
import { FCP, Locations, State } from './interface'
import { deepOmitBy } from '@/utils'
import { getSubmitDataHandler } from './utils'
import {
	setDraftRedeliveryApplication,
	setSubmitRedeliveryApplication
} from '@/api/send-out-goods/redelivery-application'
import { SubmitResult } from '../../redelivery-application/create/components/fail/interface'
import Fail from '../../redelivery-application/create/components/fail'
import widgets from './widgets'
import ScrollBar from '@/components/scroll-bar'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import Statement from './components/statement'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import { COMPONENT_ACTION } from '../../redelivery-application/create/config'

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
		redevelopmentPlanItemList: (commodityInfo = []) => {
			const [firstCommodityInfo = {}] = commodityInfo
			const { warehouseCode } = firstCommodityInfo
			const formData = form.current?.getValues()
			form.current?.setValueByPath('warehouseCode', warehouseCode)
			onFormDataChange({ ...formData, warehouseCode })
		}
	}

	const commodityTotal = useMemo(() => {
		const { redevelopmentPlanItemList = [] } = History?.formData ?? {}
		const total = redevelopmentPlanItemList.reduce((acc, cur) => acc + (cur.currentApplyQty ?? 0), 0)
		return total ?? 0
	}, [History])

	const onTermView = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
		e.preventDefault()
		setState({ term: { open: true } })
	}

	const onTermOk = useMemoizedFn(() => {
		setState({ term: { ...state.term, open: false, approve: true } })
		state.term?.callback?.(true)
	})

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
						.catch(err => {
							const { response = {} } = err
							const { data = {} } = response
							const { msg } = data
							setState({ fail: { open: true, message: msg } })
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

	const onSubmit = useMemoizedFn((approve?: boolean) => {
		// TODO: 提交
		form.current?.validateFields().then(values => {
			getSubmitDataHandler(values)
				.then(values => {
					if (state.term?.approve || approve) {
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
									sameConsigneePlanItemCodeList,
									errorWarehouseCodeList,
									errorDeliveryTypeList,
									failMsg
								} = data ?? {}
								if (failMsg?.length) {
									setState({ fail: { open: true, message: failMsg } })
								} else if (errorDeliveryTypeList?.length) {
									setState({ fail: { open: true, errorDeliveryTypeList } })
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
							.finally(() => {
								setState({ submit: false })
							})
					} else {
						setState({ term: { open: true, callback: onSubmit } })
					}
				})
				.catch(err => {
					setState({ fail: { open: true, message: err } })
				})
		})
	})

	const init = () => {
		const { CREATE, UPDATE } = COMPONENT_ACTION
		const { action = CREATE, formData } = History ?? {}
		if (formData) {
			form.current?.setValues(formData)
		} else if (action === CREATE) {
			const { nickname, orgName } = user
			form.current?.setValues({ createdName: nickname, rootOrgName: orgName })
		} else if (action === UPDATE) {
			props.onAsyncInit?.()
		}
	}

	return (
		<div data-content-scroll-hide-y className={style.container}>
			<ScrollBar className={style.scroll}>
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
			<Space style={{ width: '100%', justifyContent: 'space-between' }}>
				<Checkbox
					checked={state.term?.approve}
					onChange={e => setState({ term: { approve: e.target.checked } })}
				>
					<Typography.Text type="secondary">
						已阅读并同意格力营销一体化平台
						<Typography.Link onClick={onTermView}>《零担运输声明》</Typography.Link>
					</Typography.Text>
				</Checkbox>
				<Space>
					<Typography.Text type="secondary">
						本次更改商品共 <Typography.Link>{commodityTotal}</Typography.Link> 件
					</Typography.Text>
					<Button onClick={onCancel}>取消</Button>
					<Button type="primary" ghost loading={state.submit} onClick={onDraft}>
						暂存
					</Button>
					<Button type="primary" loading={state.submit} onClick={() => onSubmit()}>
						提交
					</Button>
				</Space>
			</Space>
			<Statement
				open={state.term?.open}
				onCancel={() => setState({ term: { ...state.term, open: false } })}
				onOk={onTermOk}
			/>
			<Fail
				open={state.fail?.open}
				commodityStatusError={state.fail?.commodityStatusError}
				commodityQtyError={state.fail?.commodityQtyError}
				notExistList={state.fail?.notExistList}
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
