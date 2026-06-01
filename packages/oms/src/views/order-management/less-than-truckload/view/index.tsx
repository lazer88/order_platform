import useLocation from '@/hooks/use-location'
import React, { useCallback, useContext, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import { headerSchema, schemaFactory } from './config'
import { FCP, Locations, State, ViewRefProps } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Spin, Typography } from '@shared/deps/antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { ViewContext } from '../../redelivery-application/view/config'
import FormRender, { FormInstance } from '@/components/form-render'
import commodityInfo from '../../redelivery-application/view/components/redelivery-commodity-info-list'
import textView from '../../redelivery-application/view/components/text-view'
import ltlInfo from './components/ltl-info'
import progress from '../../redelivery-application/view/components/progress'
import style from './style.module.scss'

import { getRedeliveryApplicationInfoValues } from './utils'
import { AContext } from '@/components/approval'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { TaskInfo } from '@/components/approval/interface'

const Index = React.forwardRef<Partial<ViewRefProps>, Partial<FCP>>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Locations
	const { taskName, toggle, onAsyncInit = () => Promise.resolve({}) } = useContext(AContext)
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
		const { visibleFieldTags, uneditableFieldTags } = state
		return schemaFactory({ action, taskName, suffix, visibleFieldTags, uneditableFieldTags })
	}, [state.view, taskName, state.visibleFieldTags])

	const getParamPermission = useCallback(async (taskInfo: Partial<TaskInfo> = {}) => {
		const { processInstanceId } = History ?? {}
		const { taskKey } = taskInfo
		const params = { taskKey, processInstanceId }
		try {
			const { data } = await queryTaskFormFieldPermission(params)
			setState(data)
		} catch {}
	}, [])

	const getCurrentFormData = useCallback(async () => {
		const { id, action, businessKey } = History ?? {}
		try {
			const data = await getRedeliveryApplicationInfoValues(businessKey ?? id, action)
			const { applyCode, createdName, rootOrgName, ...result } = data
			const values = {
				applyCode,
				createdName,
				rootOrgName
			}
			form.current?.setValues(result)
			setState({ values })
		} catch {}
	}, [])

	const init = useMemoizedFn(() => {
		toggle?.()
		onAsyncInit?.().then(taskInfo => {
			Promise.all([getParamPermission(taskInfo), getCurrentFormData()]).finally(() => {
				toggle?.()
				props.onAsyncInit?.()
				setState({ loading: false })
			})
		})
	})

	useImperativeHandle(ref, () => ({
		...form.current,
		visibleFieldTags: state.visibleFieldTags,
		uneditableFieldTags: state.uneditableFieldTags
	}))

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
					widgets={{ textView, commodityInfo, ltlInfo, progress }}
					watch={props.watch}
					onMount={init}
				/>
			</ViewContext.Provider>
		</Spin>
	)
})

export type { ViewRefProps }

export default Index
