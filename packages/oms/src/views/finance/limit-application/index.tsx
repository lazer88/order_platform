import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useContext, useMemo } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'

import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Typography, message } from '@shared/deps/antd'
import type { HistoreState, Columns } from './interface'
import { columns, limitPage, properties, setLimitUpdate } from './config'
import modules from './style.module.scss'
import AuthWrapper from '@/components/auth-wrapper'
import TableRender, { TableContext, TabsProps } from '@/components/table-render'
import SeeInfo from './see-info'

const Index: React.FC = () => {
	const { state: HistoreState } = useLocation() as { state: HistoreState | null }
	const [state, setState] = useSetState({
		activeKey: HistoreState?.tabs ?? 'project',
		seeInfo: { id: 0, tabKey: '', open: false }
	})

	// 操作组件
	const Operate: React.FC<Columns & { tabKey: string }> = config => {
		const navigate = useNavigate()
		const { id, tabKey, actionList } = config
		const { tableInit } = useContext(TableContext)
		const [disabled, { toggle }] = useBoolean(false)

		const onSee = () => {
			setState({ seeInfo: { open: true, tabKey, id } })
		}
		const onApproval = () => {
			const obj = {
				state: { type: tabKey, path: '/finance/limit-application', ...config }
			}
			navigate(`/finance/limit-application/${tabKey}/approval`, obj)
		}
		const onUpdate = () => {
			toggle()
			setLimitUpdate[state.activeKey ?? '']?.(config.id)
				.then(() => {
					message.success('更新成功')
					tableInit?.()
				})
				.finally(() => {
					toggle()
				})
		}
		const list = [
			{ label: '查看', code: 'see', click: onSee },
			{ label: '审批单', code: 'approval', click: onApproval },
			{ label: '更新', code: 'update', disabled, click: onUpdate }
		]

		return (
			<div style={{ display: 'flex', gap: 8 }}>
				{actionList?.map(label => {
					const { code, disabled, click } = list.find(e => e.label === label) || {}
					return (
						<AuthWrapper permissionId={`/finance/limit-application/${tabKey}/${code}`} key={code}>
							<Typography.Link disabled={disabled} onClick={click}>
								{label}
							</Typography.Link>
						</AuthWrapper>
					)
				})}
			</div>
		)
	}

	const onRequest = useMemoizedFn((key, values) => {
		return new Promise<Partial<{}>>((resolve, reject) => {
			limitPage[key]?.(values)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	})

	const tabs: Partial<TabsProps> = useMemo(() => {
		return {
			items: [
				{
					label: '项目信用额度',
					key: 'project'
				},
				{
					label: '公司信用额度',
					key: 'company'
				}
			].map(item => {
				return {
					...item,
					query: {
						properties: properties(item.key)
					},
					columns: columns({ tabs: item.key, Operate }),
					onRequest: values => onRequest(item.key, values)
				}
			})
		}
	}, [])

	return (
		<div className={modules.limit_application}>
			<TableRender tabs={tabs} />
			<SeeInfo
				id={state.seeInfo.id}
				tabs={state.seeInfo.tabKey}
				open={state.seeInfo.open}
				footer={false}
				onClose={() => {
					setState({ seeInfo: { id: 0, tabKey: '', open: false } })
				}}
			/>
		</div>
	)
}

export default Index
