import useLocation from '@/hooks/use-location'
import React, { useImperativeHandle, useMemo, useRef } from 'react'
import { schema } from './config'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import { useMemoizedFn, useSetState } from 'ahooks'

import { ContentRef, Location } from '../../interface'
import {
	getCommodityListMerge,
	getFormData,
	getInvoiceInfoHander,
	getInvoiceReceiveAccountListByChannelOptions
} from './util'
import { eventBus } from '@/utils/common'
import widgets from './widgets'
import { getDefaultInvoiceInfoByChannelId } from '@/api/finance/invoicing'
import { Spin } from 'antd'

const Index = React.forwardRef<Partial<FormInstance>>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const { commoditySelect = {}, invoiceFilling = {} } = History ?? {}
	const [globalState, setGlobalState] = useSetState({ loading: false, sensitive: true })

	const watch: WatchProperties = useMemo(() => {
		return {
			'#': value => {
				const formData = getFormData(value)
				eventBus.$emit('update-sub-menu', { ...History, invoiceFilling: { ...invoiceFilling, formData } })
			}
		}
	}, [invoiceFilling])

	const globalProps = useMemo(() => {
		return { ...globalState, setGlobalState }
	}, [globalState])

	const init = useMemoizedFn(() => {
		const { selectedRows = [] } = commoditySelect
		const [firstCommodity = {}] = selectedRows
		const { customerName, supplierName } = firstCommodity
		const { channelOutletsId } = commoditySelect.formData ?? {}
		const { invoiceId, formData = {} } = invoiceFilling
		const { commodityList } = formData
		if (invoiceId) {
			const formData = {
				...invoiceFilling.formData,
				customerName,
				supplierName: '珠海格力电器股份有限公司香洲分公司',
				commodityList: getCommodityListMerge(selectedRows, commodityList)
			}
			form.current?.setValues(formData)
			eventBus.$emit('update-sub-menu', {
				...History,
				invoiceFilling: { ...invoiceFilling, formData }
			})
		} else {
			console.log(invoiceFilling)
			setGlobalState({ loading: true })
			getDefaultInvoiceInfoByChannelId({ channelOutletsId })
				.then(({ data }) => {
					const invoiceInfo = getInvoiceInfoHander(data)
					const formData = {
						...invoiceInfo,
						...invoiceFilling.formData,
						customerName,
						supplierName: '珠海格力电器股份有限公司香洲分公司',
						commodityList: getCommodityListMerge(selectedRows, commodityList)
					}
					form.current?.setValues(formData)
					eventBus.$emit('update-sub-menu', {
						...History,
						invoiceFilling: { invoiceId: invoiceInfo.id, formData }
					})
				})
				.finally(() => {
					setGlobalState({ loading: false })
				})
		}

		getInvoiceReceiveAccountListByChannelOptions(channelOutletsId).then(options => {
			form.current?.setSchemaByPath('recipientIdList', { props: { options } })
		})
	})

	useImperativeHandle(ref, () => ({ ...form.current }))

	return (
		<Spin spinning={globalState.loading}>
			<FormRender
				ref={form}
				colon={false}
				schema={schema}
				watch={watch}
				widgets={widgets}
				globalProps={globalProps}
				onMount={init}
			/>
		</Spin>
	)
})

export default React.memo(Index)
