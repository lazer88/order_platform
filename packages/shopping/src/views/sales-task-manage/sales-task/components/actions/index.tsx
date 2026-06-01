import useLocation from '@/hooks/use-location'
import React, { RefObject, useCallback } from 'react'

import { Space, Typography } from '@shared/deps/antd'
import { useSetState } from 'ahooks'
import { PeriodicityResult, State } from './interface'
import { Columns } from '../../interface'
import Accept from '../accept'
import Commodity from '../commodity'
import { useMemo } from 'react'
import { getBtnJurisdiction } from '@/utils'
import { TASK_TEMPLATE_TYPE } from '@oms/views/sales-task/manage/view/config'
import {
	getIndicatorsSalesTaskInfo,
	getPeriodicitySalesTaskInfo,
	getSalesTaskAccept,
	getSalesTaskCommodity
} from '@/api/sales-task/manage'
import { TASK_TYPE } from '@oms/views/sales-task/manage/view/components/task/config'
import { FCP as AcceptProps } from '../accept/interface'

enum ACTION {
	VIEW = '查看',
	COMMODITY = '任务商品',
	ACCEPT = '接受'
}

const Index: React.FC<Partial<Columns & { tableRef: RefObject<{ init: () => void }> }>> = props => {
	const {
		id = 0,
		taskId,
		salesYear,
		taskTemplateType = TASK_TEMPLATE_TYPE.PERIODICITY,
		statusActionList,
		productionCategoryId = 0,
		tableRef
	} = props
	const { pathname } = useLocation()
	const [state, setState] = useSetState<Partial<State>>({})

	const getSalesTaskInfo = useCallback(() => {
		return new Promise<AcceptProps['info']>((resolve, reject) => {
			const params = {
				taskTemplateType: taskTemplateType,
				taskId,
				taskDetailId: id
			}
			if (taskTemplateType === TASK_TEMPLATE_TYPE.PERIODICITY) {
				getPeriodicitySalesTaskInfo<Partial<PeriodicityResult>[]>(params)
					.then(({ data }) => {
						const base = data?.find(item => item?.type === TASK_TYPE.BASE)
						const challenge = data?.find(item => item?.type === TASK_TYPE.CHALLENGE)
						const month = Array.from({ length: 12 }).map((_, index) => {
							const month = index + 1
							const field = `monthTask${new Date(new Date().getFullYear(), index).toLocaleString(
								'en-US',
								{
									month: 'short'
								}
							)}`
							return {
								id: index,
								time: `${month}月`,
								base: base?.[field as keyof PeriodicityResult],
								challenge: challenge?.[field as keyof PeriodicityResult]
							}
						})
						const quarter = Array.from({ length: 4 }).map((_, index) => {
							const quarter = index + 1
							const QUARTER = ['一', '二', '三', '四']
							const field = `q${quarter}Task`
							return {
								id: index,
								time: `第${QUARTER[index]}季度`,
								base: base?.[field as keyof PeriodicityResult],
								challenge: challenge?.[field as keyof PeriodicityResult]
							}
						})
						const year = [
							{
								id: 1,
								time: `${salesYear}年`,
								base: base?.yearTask,
								challenge: challenge?.yearTask
							}
						]
						resolve({ month, quarter, year })
					})
					.catch(reject)
			} else if (taskTemplateType === TASK_TEMPLATE_TYPE.INDICATORS) {
				getIndicatorsSalesTaskInfo(params)
					.then(({ data }) => {
						const { taskSummaryMoney, taskSummaryNum, taskColdNum } = data
						const indicator = [{ id: 1, taskSummaryMoney, taskSummaryNum, taskColdNum }]
						resolve({ indicator })
					})
					.catch(reject)
			}
		})
	}, [])

	const onAccept = useCallback(() => {
		getSalesTaskAccept(id)
			.then(() => {
				tableRef?.current?.init()
				setState({ accept: void 0 })
			})
			.catch(() => {
				setState({ accept: { ...state.accept, submit: false } })
			})
	}, [state.accept])

	const config = useMemo(() => {
		return {
			[ACTION.VIEW]: {
				code: 'view',
				onClick() {
					setState({ view: { open: true, loading: true } })
					getSalesTaskInfo()
						.then(info => {
							setState({ view: { open: true, info } })
						})
						.catch(() => setState({ view: { open: true } }))
				}
			},
			[ACTION.COMMODITY]: {
				code: 'commodity',
				onClick() {
					setState({ commodity: { open: true, loading: true } })
					getSalesTaskCommodity<{
						seriesIds: number[]
						seriesInOtherCategoryList: Partial<{ seriesId: number; productionCategoryNames: string[] }>[]
					}>(productionCategoryId)
						.then(({ data }) => {
							const { seriesIds, seriesInOtherCategoryList } = data ?? {}
							const other = seriesInOtherCategoryList?.reduce((acc, cur) => {
								const { seriesId = 0, productionCategoryNames = [] } = cur
								const names = productionCategoryNames?.map(name => `【${name}】`).join('、')
								acc.set(seriesId, names)
								return acc
							}, new Map())
							setState({ commodity: { open: true, info: { seriesIds, other } } })
						})
						.catch(() => {
							setState({ commodity: { open: true } })
						})
				}
			},
			[ACTION.ACCEPT]: {
				code: 'accept',
				onClick() {
					setState({ accept: { open: true, loading: true } })
					getSalesTaskInfo()
						.then(info => {
							setState({ accept: { open: true, info } })
						})
						.catch(() => setState({ accept: { open: true } }))
				}
			}
		}
	}, [onAccept])
	return (
		<>
			<Space size={'small'}>
				{statusActionList?.map((action, index) => {
					const { code, onClick } = config[action] ?? {}
					if (getBtnJurisdiction(`${pathname}/${code}`)) {
						return (
							<Typography.Link key={index} onClick={onClick}>
								{action}
							</Typography.Link>
						)
					}
				})}
			</Space>
			<Accept
				open={state.view?.open}
				loading={state.view?.loading}
				record={props}
				info={state.view?.info}
				closeButtonProps={{ ghost: false, value: '关闭' }}
				okButtonProps={{ show: false }}
				onClose={() => setState({ view: void 0 })}
			/>
			<Commodity
				open={state.commodity?.open}
				loading={state.commodity?.loading}
				record={props}
				info={state.commodity?.info}
				onClose={() => setState({ commodity: void 0 })}
			/>
			<Accept
				open={state.accept?.open}
				loading={state.accept?.loading}
				record={props}
				info={state.accept?.info}
				closeButtonProps={{ value: '关闭' }}
				okButtonProps={{
					value: '接受',
					loading: state.accept?.loading || state.accept?.submit,
					onClick: onAccept
				}}
				onClose={() => setState({ accept: void 0 })}
			/>
		</>
	)
}

export { ACTION }

export default React.memo(Index)
