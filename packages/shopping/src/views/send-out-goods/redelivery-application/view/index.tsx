import useLocation from '@/hooks/use-location'
import React, { useCallback, useMemo, useRef } from '@shared/deps/react'
import { headerSchema, schemaFactory, ViewContext } from './config'
import { FCP, Locations, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Spin, Typography } from '@shared/deps/antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import FormRender, { FormInstance } from '@/components/form-render'
import widgets from './widgets'
import style from './style.module.scss'

import { getRedeliveryApplicationInfoValues } from './utils'
import { cx } from '@shared/deps'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const form = ref === null || typeof ref === 'function' ? useRef(null) : ref
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({ loading: true })
	const suffix: React.FC = useCallback(() => {
		return (
			<Button
				type="text"
				icon={state.view ? <EyeOutlined /> : <EyeInvisibleOutlined />}
				onClick={() => {
					setState({ view: !state.view })
				}}
			/>
		)
	}, [state.view])
	const schema = useMemo(() => {
		const { action } = History ?? {}
		return schemaFactory({ action, suffix })
	}, [state.view, History?.action])

	const init = useMemoizedFn(() => {
		const { id, businessKey } = History ?? {}
		getRedeliveryApplicationInfoValues(businessKey ?? id)
			.then(data => {
				const { applyCode, createdName, rootOrgName, ...result } = data
				const values = {
					applyCode,
					createdName,
					rootOrgName
				}
				form.current?.setValues(result)
				setState({ values })
			})
			.finally(() => {
				props.onAsyncInit?.()
				setState({ loading: false })
			})
	})
	return (
		<Spin wrapperClassName={cx(style.wrapper, props.className)} spinning={state.loading}>
			<ViewContext.Provider value={state}>
				<Space className={style.header} direction="vertical">
					<Typography.Text strong>申请单号：{state.values?.applyCode ?? '--'}</Typography.Text>
					<div className={style.header_info}>
						{headerSchema.map((item, index) => {
							const { title, dataIndex } = item
							return (
								<Space className={style.header_info_item} direction="vertical" key={index}>
									<Typography.Text type="secondary">{title}</Typography.Text>
									<Typography.Text className={style.header_info_item_value}>
										{state.values?.[dataIndex] ?? '--'}
									</Typography.Text>
								</Space>
							)
						})}
					</div>
				</Space>
				<Divider />
				<FormRender ref={form} className={style.form} schema={schema} widgets={widgets} onMount={init} />
			</ViewContext.Provider>
		</Spin>
	)
})

export default Index
