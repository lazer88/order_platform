import React, { Key, useContext, useRef } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Space, Spin } from '@shared/deps/antd'
import { schema } from './config'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { TableRowSelection } from 'antd/es/table/interface'
import { FCP } from './interface'
import { useLocation } from 'react-router-dom'
import { Locations } from '../../interface'
import { Columns as InvoiceColumns } from './invoice-select/interface'
import { Columns } from './interface'
import { CURRENT } from '../../config'
import { fromDataHandler, getDefailtInvoice } from './utils'
import { InvoiceContext } from '../..'
import ReactBus from '@/utils/react-bus'
import Template from '@/components/template'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import InvoiceSelect from './invoice-select'
import empty from './empty'
import _ from '@shared/deps/lodash'

const Index = React.forwardRef<FormInstance, FCP>((props, ref) => {
	const form = typeof ref === 'function' || ref === null ? useRef<FormInstance>(null) : ref
	const { loading = false, setContext } = useContext(InvoiceContext)
	const { current } = props
	const { state: HistoryState } = useLocation() as Locations
	const { selectedRows } = HistoryState?.[CURRENT.SELECT_COMMODITY] ?? {}
	const { sensitive = true, selectedRowKeys, invoiceId, invoiceSelect } = HistoryState?.[current] ?? {}

	const historyStateHandler = (state: object, key: CURRENT = current) => {
		const values = _.assign(HistoryState?.[key] ?? {}, state)
		return _.assign(HistoryState ?? {}, { [key]: values })
	}

	const watch: WatchProperties = {
		'#': formData => {
			const { commodityList, ...values } = formData
			ReactBus.$emit(
				'update-sub-menu',
				historyStateHandler({ formData: { ...values, commodityList: commodityList?.filter(Boolean) } })
			)
		},
		commodityList: (list: Partial<Columns>[]) => {
			if (list.filter(Boolean).length !== selectedRows?.length) {
				const keys = list.filter(Boolean).map(item => item.id)
				const newSelectedRows = selectedRows?.filter(item => keys.includes(item.id as number))
				const newSelectedRowKeys = newSelectedRows?.map(item => item.id)
				const values = { selectedRows: newSelectedRows, selectedRowKeys: newSelectedRowKeys }
				const currentSelectedRowKeys = selectedRowKeys?.filter(key =>
					newSelectedRowKeys?.includes(key as number)
				)
				const historyState = _.assign(
					historyStateHandler(values, CURRENT.SELECT_COMMODITY),
					historyStateHandler({ selectedRowKeys: currentSelectedRowKeys })
				)
				ReactBus.$emit('update-sub-menu', historyState)
			}
		}
	}

	const suffix: React.FC = useMemoizedFn(() => {
		const [commodityItem] = selectedRows ?? []
		const { channelOutletsId } = commodityItem ?? {}
		const onSensitiveChange = () => {
			ReactBus.$emit('update-sub-menu', historyStateHandler({ sensitive: !sensitive }))
		}
		const onInvoiceChange = useMemoizedFn((values: Partial<InvoiceColumns>) => {
			const { invoiceSelect } = values
			const formData = fromDataHandler(values, HistoryState, current)
			form?.current?.setValues(formData)
			ReactBus.$emit('update-sub-menu', historyStateHandler({ formData, invoiceSelect, invoiceId: values.id }))
		})

		return (
			<Space>
				<span style={{ cursor: 'pointer' }} onClick={onSensitiveChange}>
					<Template open={sensitive} fillers={<EyeOutlined />}>
						<EyeInvisibleOutlined />
					</Template>
				</span>
				<InvoiceSelect
					id={invoiceId}
					invoiceSelect={invoiceSelect}
					sensitive={sensitive}
					channelOutletsId={channelOutletsId}
					onChange={onInvoiceChange}
				/>
			</Space>
		)
	})

	const onSelectChange = (selectedRowKeys: Key[]) => {
		ReactBus.$emit('update-sub-menu', historyStateHandler({ selectedRowKeys }))
	}

	const rowSelection: TableRowSelection<any> = {
		fixed: 'left',
		type: 'checkbox',
		selectedRowKeys,
		onChange: onSelectChange
	}

	const init = () => {
		const { formData, invoiceSelect } = HistoryState?.[current] || {}
		const [commodityItem] = selectedRows ?? []
		const { customerName, supplierName, channelOutletsId } = commodityItem ?? {}
		const values = _.assign(formData, { customerName, supplierName, commodityList: selectedRows })

		// 不存在发票信息时加载默认
		if (invoiceSelect) {
			form?.current?.setValues(values)
		} else {
			setContext?.({ loading: true })
			getDefailtInvoice(channelOutletsId ?? 0)
				.then(reslut => {
					form?.current?.setValues({ ...values, ...fromDataHandler(reslut ?? {}, HistoryState, current) })
					ReactBus.$emit('update-sub-menu', historyStateHandler({ invoiceId: reslut?.id }))
				})
				.finally(() => {
					setContext?.({ loading: false })
				})
		}
	}

	return (
		<Spin spinning={loading}>
			<FormRender
				ref={form}
				schema={schema({ sensitive, suffix, rowSelection })}
				widgets={{ empty }}
				watch={watch}
				onMount={init}
			/>
		</Spin>
	)
})

export default Index
