import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { schema } from './config'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import { useMemoizedFn, useSetState } from 'ahooks'
import { Button, message, Space } from 'antd'
import { useLocation } from 'react-router-dom'
import { Columns, State } from './interface'
import { CommoditySelect, Location } from '../../interface'
import { eventBus } from '@/utils/common'
import { getFormData } from './util'
import { pagination } from '@/const'
import { getCommodityListForInvoice } from '@/api/finance/invoicing'
import commodityTable from './commodity-table'

const Index = React.forwardRef<Partial<FormInstance>>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const [messageApi, messageContext] = message.useMessage()
	const { state: History } = useLocation() as Location
	const { commoditySelect = {} } = History ?? {}
	const [state, setState] = useSetState<Partial<State>>({ pagination })

	const watch: WatchProperties = useMemo(() => {
		return {
			'#': value => {
				onHistoryChange({ formData: getFormData(value) })
			}
		}
	}, [History?.commoditySelect?.formData])

	const actions = useMemoizedFn(() => {
		const { getValueByPath, getSchemaByPath, resetFields, setValueByPath, validateFields } = form.current ?? {}
		const onRest = useMemoizedFn(() => {
			const channelOutletsId = getValueByPath?.('channelOutletsId')
			const formData = { channelOutletsId }
			const params = {
				channelOutletsId,
				...pagination
			}
			const history = {
				formData,
				selectedRows: void 0,
				pagination,
				params
			}
			resetFields?.()
			setValueByPath?.('channelOutletsId', channelOutletsId)
			onQuery(params, { pagination }, history)
		})
		const onSearch = useMemoizedFn(() => {
			validateFields?.().then(value => {
				const formData = getFormData(value)
				const params = {
					...formData,
					...pagination
				}
				const history = {
					formData,
					selectedRows: void 0,
					pagination,
					params
				}
				onQuery(params, { pagination }, history)
			})
		})
		return (
			<Space size={'middle'} style={{ justifyContent: 'flex-end' }}>
				<Button type="primary" ghost onClick={onRest}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</Space>
		)
	})

	const onHistoryChange = useMemoizedFn((data: Partial<CommoditySelect>) => {
		eventBus.$emit('update-sub-menu', { ...History, commoditySelect: { ...History?.commoditySelect, ...data } })
	})

	const onQuery = useMemoizedFn((data: {}, state: Partial<State>, history: Partial<CommoditySelect> = {}) => {
		const params = {
			...data,
			deliveryInfoType: 1,
			customerSource: 1,
			deliveryStatusList: [17, 80, 81, 82, 83]
		}
		setState({ ...state, loading: true })
		getCommodityListForInvoice(params)
			.then(({ data }) => {
				const { records, total } = data
				setState({ records, total })
			})
			.finally(() => {
				setState({ loading: false })
			})
		onHistoryChange(history)
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const params = { ...commoditySelect?.params, ...pagination }
		onQuery(params, { pagination }, { pagination, params })
	})

	const globalProps = useMemo(() => {
		const { loading, records, total, pagination } = state
		return {
			loading,
			records,
			total,
			pagination,
			onQuery,
			onPaginationChange
		}
	}, [state])

	const init = useMemoizedFn(() => {
		const { formData } = commoditySelect ?? {}
		form.current?.setValues(formData)
	})

	useImperativeHandle(ref, () => ({ ...form.current }))

	useEffect(init, [])

	return (
		<>
			<FormRender
				ref={form}
				schema={schema}
				disabled={state.loading}
				watch={watch}
				globalProps={globalProps}
				widgets={{ actions, commodityTable }}
			/>
			{messageContext}
		</>
	)
})

export type { Columns }

export default React.memo(Index)
