import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { Locations } from '@/views/approval/components/interface'
import { State } from './interface'
import Approval, { ACP } from '@/components/approval'
import style from './style.module.scss'
import { ReactBus } from '@/utils/common'
import dayjs, { ConfigType } from '@shared/deps/dayjs'
import Descriptions from '@/components/descriptions'
import { LIMIT_TITLE, limitApproval, schema } from './config'

const Index: React.FC = () => {
	const afr = useRef<ACP>(null)
	const { state: HistoryState } = useLocation() as Locations
	const { id, businessKey, processInstanceId, path } = HistoryState ?? {}
	const [state, setState] = useSetState<Partial<State>>({ values: {} })
	// 简要信息
	const detailsInfo = [
		{ name: '申请人', value: 'createdByName', type: 1 },
		{ name: '申请时间', value: 'createdTime', type: 4 }
	]

	// 取消
	const onClose = () => {
		ReactBus.$emit('closeCurrentPage', { to: path })
	}

	const init = () => {
		const { toggle, onAsyncInit, onSetApprovalProps } = afr.current ?? {}
		toggle?.()
		onAsyncInit?.().then(taskInfo => {
			const limitId = businessKey ?? id
			if (limitId && processInstanceId) {
				if (!taskInfo?.taskId) {
					onSetApprovalProps?.('cancelButtonProps', { value: '关闭' })
					onSetApprovalProps?.('okButtonProps', { show: false })
				}
				limitApproval[HistoryState?.processKey ?? ''](limitId ?? 0)
					.then(({ data }) => {
						const { file, projectInfo, ...value } = data
						const { id, name } = file || {}
						setState({
							values: { ...value, ...projectInfo, file: [{ id, name }] }
						})
					})
					.finally(() => {
						toggle?.()
					})
			} else {
				onClose()
			}
		})
		ReactBus.$emit('setBreadcrumbLabel', `${LIMIT_TITLE[HistoryState?.processKey ?? '']}信用额度`)
	}

	useEffect(init, [])

	return (
		<Approval ref={afr}>
			<div className={style.operation} style={{ marginLeft: '16px' }}>
				<span className={style.head_name}>商用信用账户</span>
			</div>
			<div className={style.info}>
				{detailsInfo.map((item, index) => {
					const info = (
						<div className={style.layout} key={index}>
							<span className={style.info_name}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={style.value}>
								{item?.type == 4
									? dayjs(state.values?.[item.value as keyof Object] as keyof ConfigType).format(
											'YYYY-MM-DD HH:mm:ss'
									  )
									: state.values?.[item.value as keyof Object]}
							</div>
						</div>
					)
					return info
				})}
			</div>
			<Descriptions
				labelWidth={130}
				span={8}
				schema={schema({
					type: HistoryState?.processKey ?? '',
					id: Number(HistoryState?.businessKey) || 0
				})}
				data={state.values}
			/>
		</Approval>
	)
}

export default Index
