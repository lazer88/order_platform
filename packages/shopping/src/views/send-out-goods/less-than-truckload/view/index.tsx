import useLocation from '@/hooks/use-location'
import React, { useCallback, useContext, useMemo, useRef } from '@shared/deps/react'
import { headerSchema, schemaFactory } from './config'
import { FCP, Locations, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Spin, Typography } from '@shared/deps/antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { ViewContext } from '../../redelivery-application/view/config'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import commodityInfo from '../../redelivery-application/view/components/redelivery-commodity-info-list'
import textView from '../../redelivery-application/view/components/text-view'
import ltlInfo from './components/ltl-info'
import readOnlyLtlInfo from './components/read-only-ltl-info'
import progress from '../../redelivery-application/view/components/progress'
import style from './style.module.scss'

import { getRedeliveryApplicationInfoValues } from './utils'
import { AContext } from '@/components/approval'
import ReactBus from '@/utils/react-bus'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const form = ref === null || typeof ref === 'function' ? useRef(null) : ref
	const { state: History } = useLocation() as Locations
	const { taskName } = useContext(AContext)
	const [state, setState] = useSetState<Partial<State>>({ loading: true })

	const watch: WatchProperties = {
		ltlInfoList: value => {
			const formData = {
				ltlInfoList: value
			}
			ReactBus.$emit('update-sub-menu', { ...History, formData })
		}
	}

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
		return schemaFactory({ action, taskName, suffix })
	}, [state.view, taskName])

	const init = useMemoizedFn(() => {
		const { id, businessKey, formData = {} } = History ?? {}
		getRedeliveryApplicationInfoValues(businessKey ?? id)
			.then(data => {
				const { applyCode, createdName, rootOrgName, ltlInfoList, ...result } = data
				const values = {
					applyCode,
					createdName,
					rootOrgName
				}
				form.current?.setValues({ ...result, ltlInfoList: formData.ltlInfoList ?? ltlInfoList })
				setState({ values })
			})
			.finally(() => {
				props.onAsyncInit?.()
				setState({ loading: false })
			})
	})
	return (
		<Spin wrapperClassName={style.wrapper} spinning={state.loading}>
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
				<FormRender
					ref={form}
					className={style.form}
					schema={schema}
					watch={watch}
					widgets={{ textView, commodityInfo, ltlInfo, readOnlyLtlInfo, progress }}
					onMount={init}
				/>
			</ViewContext.Provider>
		</Spin>
	)
})

export default Index
