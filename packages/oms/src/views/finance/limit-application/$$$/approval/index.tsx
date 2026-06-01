import useLocation from '@/hooks/use-location'
import React, { useContext, useEffect } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { schema, limitApproval } from './config'
import type { Locations } from './interface'
import Descriptions from '@/components/descriptions'
import Approval, { FCP as AFCP, AContext } from '@/components/approval'
import ReactBus from '@/utils/react-bus'
import modules from './style.module.scss'
import dayjs, { ConfigType } from '@shared/deps/dayjs'
import { SetState } from '@shared/deps/ahooks'

const Children: React.FC<{ setApprovalProps: SetState<AFCP> }> = props => {
	const { toggle, onAsyncInit } = useContext(AContext)
	const { state: HistoryState } = useLocation() as unknown as Locations
	const { id, processInstanceId, path } = HistoryState || {}
	const { btnGatherer } = useSelector((store: StoreState) => store.counter)
	const [state, setState] = useSetState({ data: {} })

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
		toggle?.()
		onAsyncInit?.().then(taskInfo => {
			if (id && processInstanceId) {
				if (!taskInfo?.taskId) {
					props.setApprovalProps({ cancelButtonProps: { value: '关闭' }, okButtonProps: { show: false } })
				}
				limitApproval[HistoryState?.type ?? ''](id)
					.then(({ data }) => {
						const { file, projectInfo, ...value } = data
						const { id, name } = file || {}
						setState({
							data: { ...value, ...projectInfo, file: [{ id, name }] }
						})
					})
					.finally(() => {
						toggle?.()
					})
			} else {
				onClose()
			}
		})
	}

	useEffect(init, [])
	return (
		<div>
			<div className={modules.operation} style={{ marginLeft: '16px' }}>
				<span className={modules.headName}>商用信用账户</span>
			</div>
			<div className={modules.info}>
				{detailsInfo.map((item, index) => {
					const info = (
						<div className={modules.layout} key={index}>
							<span className={modules['info-name']}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={modules.value}>
								{item?.type == 4
									? dayjs(state?.data[item.value as keyof Object] as keyof ConfigType).format(
											'YYYY-MM-DD HH:mm:ss'
									  )
									: state?.data[item.value as keyof Object]}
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
					type: HistoryState?.type ?? '',
					id: HistoryState?.id || 0,
					download: `/finance/limit-application/${HistoryState?.type ?? ''}/download` in btnGatherer
				})}
				data={state.data}
			/>
		</div>
	)
}

const Index: React.FC = () => {
	const [approvalProps, setApprovalProps] = useSetState<AFCP>({})
	return (
		<Approval {...approvalProps}>
			<Children setApprovalProps={setApprovalProps} />
		</Approval>
	)
}

export default Index
