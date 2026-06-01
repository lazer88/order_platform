import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { DETAIL_LIST, limitApproval, schema, TITLE_ENUM } from './config'
import { Locations, State } from './interface'
import ReactBus from '@/utils/react-bus'
import dayjs from '@shared/deps/dayjs'
import Approval, { ACP } from '@/components/approval'
import Descriptions from '@/components/descriptions'
import Template from '@/components/template'
import style from './style.module.scss'

const Index: React.FC = () => {
	const afr = useRef<ACP>(null)
	const { state: HistoryState } = useLocation() as Locations
	const [state, setState] = useSetState<State>({ values: {} })

	const init = () => {
		const { toggle, onAsyncInit, setApprovalProps } = afr.current ?? {}
		toggle?.()
		onAsyncInit?.().then((taskInfo) => {
            if (!taskInfo?.taskId) {
                setApprovalProps?.('cancelButtonProps', { value: '关闭' })
                setApprovalProps?.('okButtonProps', { show: false })
            }
			limitApproval[HistoryState?.processKey ?? '']?.(HistoryState?.businessKey ?? '').then(({ data }) => {
				const { file, projectInfo, ...values } = data
				const { id, name } = file || {}
				setState({ values: { ...values, ...projectInfo, file: [{ id, name }] } })
				toggle?.()
			})
		})
		ReactBus.$emit('setBreadcrumbLabel', TITLE_ENUM[HistoryState?.processKey ?? ''])
	}

	useEffect(init, [])

	return (
		<Approval ref={afr}>
			<div className={style.operation} style={{ marginLeft: '16px' }}>
				<span className={style.headName}>商用信用账户</span>
			</div>
			<div className={style.info}>
				{DETAIL_LIST.map((item, index) => {
					const info = (
						<div className={style.layout} key={index}>
							<span className={style.info_name}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={style.value}>
								<Template
									open={item?.type == 4 && state?.values[item.value]}
									fillers={state?.values[item.value]}
								>
									{dayjs(state?.values[item.value]).format('YYYY-MM-DD HH:mm:ss')}
								</Template>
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
					id: Number(HistoryState?.businessKey) || 0,
					processKey: HistoryState?.processKey || ''
				})}
				data={state.values}
			/>
		</Approval>
	)
}

export default Index
