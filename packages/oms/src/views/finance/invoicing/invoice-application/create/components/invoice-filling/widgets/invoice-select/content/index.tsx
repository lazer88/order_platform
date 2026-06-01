import useLocation from '@/hooks/use-location'
import { Button, message, Space, Spin, Typography } from 'antd'

import { Location } from '../../../../../interface'
import React, { useEffect, useMemo, useRef } from 'react'
import ScrollBar from '@/components/scroll-bar'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getInvoiceInfoById, getInvoiceInfoListByChannelId } from '@/api/finance/invoicing'
import { FCP, Columns, State } from './interface'
import style from './style.module.scss'
import Template from '@/components/template'
import Drawer from '@/components/drawer'
import { columnsMerge, request, schema, STATUS, TITLE_NAME } from './config'
import FormRender, { FormInstance } from '@/components/form-render'
import address from './address'
import { fromDataHandler } from './util'
import { getInvoiceInfoHander } from '../../../util'

const Index: React.FC<Partial<FCP>> = props => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({})

	const title = useMemo(() => {
		const { status = STATUS.CREATE } = state.drawer ?? {}
		return `${TITLE_NAME[status]}发票`
	}, [state.drawer?.status])

	const onCreate = useMemoizedFn(() => {
		setState({ drawer: { loading: false, open: true, status: STATUS.CREATE } })
	})

	const onUpdate = useMemoizedFn((id: number) => {
		setState({ drawer: { id, open: true, status: STATUS.UPDATE, loading: true } })
		getInvoiceInfoById(id)
			.then(({ data }) => {
				const value = getInvoiceInfoHander(data)
				form.current?.setValues(value)
			})
			.finally(() => {
				setState({ drawer: { id, open: true, status: STATUS.UPDATE, loading: false } })
			})
	})

	const onCannel = useMemoizedFn(() => {
		form.current?.resetFields()
		setState({ drawer: void 0 })
	})

	const onSubmit = useMemoizedFn(() => {
		form.current?.validateFields().then(value => {
			const { id, status = STATUS.CREATE } = state.drawer ?? {}
			const { channelOutletsId } = History?.commoditySelect?.formData ?? {}
			const params = fromDataHandler(value, { id, channelOutletsId })
			request[status](params)
				.then(onCannel)
				.then(() => messageApi.success(`${title}成功`))
		})
	})

	const init = useMemoizedFn(() => {
		setState({ loading: true })
		getInvoiceInfoListByChannelId({ channelOutletsId: 207 })
			.then(({ data }) => {
				setState({ records: data })
			})
			.finally(() => setState({ loading: false }))
	})

	useEffect(init, [])

	return (
		<Space direction="vertical" style={{ width: 720 }}>
			<Spin spinning={state.loading}>
				<Button type="primary" ghost size="small" onClick={onCreate}>
					新增发票
				</Button>
				<ScrollBar className={style.scroll} innerClassName={style.scroll_inner}>
					{state.records?.map((item, index) => {
						const { id = 0, type = 0 } = item
						const columns = columnsMerge(type)
						return (
							<div className={style.invoice_select_item} key={index}>
								<div className={style.content_info} onClick={() => props.onSelect?.(id)}>
									{columns.map((cur, index) => {
										const { title, dataIndex = '', hidden, render } = cur
										const key = dataIndex as keyof Columns
										return (
											<Space hidden={hidden} key={index}>
												<Template open={!!title}>
													<Typography.Text type="secondary">{title}:</Typography.Text>
												</Template>
												<Typography.Text>
													{render ? render(item[key], item, index) : item[key]}
												</Typography.Text>
											</Space>
										)
									})}
								</div>
								<Button
									type="primary"
									className={style.update_btn}
									ghost
									size="small"
									onClick={() => onUpdate(id)}
								>
									编辑
								</Button>
							</div>
						)
					})}
				</ScrollBar>
			</Spin>
			<Drawer
				title={title}
				open={state.drawer?.open}
				okButtonProps={{ loading: state.drawer?.loading }}
				onClose={onCannel}
				onOk={onSubmit}
			>
				<Spin spinning={state.drawer?.loading}>
					<FormRender ref={form} schema={schema} widgets={{ address }} />
				</Spin>
			</Drawer>
			{messageContext}
		</Space>
	)
}

export default React.memo(Index)
