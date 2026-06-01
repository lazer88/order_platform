import useLocation from '@/hooks/use-location'
import React, { useContext, useEffect, useRef, useState } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { DETAIL_LIST, goodsColumn } from './config'
import { Locations, State } from './interface'
import ReactBus from '@/utils/react-bus'
import dayjs, { ConfigType } from '@shared/deps/dayjs'
import { AContext } from '@/components/approval'
import modules from './style.module.scss'
import { getCommodityManualApprovalCenterDetail } from '@/api/approval'
import { Table } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import { showStringByLength } from '@/utils/common'

export interface ICommodityManualEntryApprovalDetailListItem {
	categoryNamePath: string
	commodityModel: string
	consultationCode: string
	deliveryPeriod: number
}

export interface ICommodityManualEntryApprovalDetail {
	commodityManualEntryDetailVOList: ICommodityManualEntryApprovalDetailListItem[]
	submittedTime: string
	submitter: string
}

export default ({ onUpdateConfig }: any) => {
	const { state: HistoryState } = useLocation() as Locations
	// const { onUpdateConfig } = useContext(PContextProps)
	const [state, setState] = useState<ICommodityManualEntryApprovalDetail>()
	const { taskId, toggle, onAsyncInit, taskKey } = useContext(AContext)
	const onClose = () => {
		// ReactBus.$emit('closeCurrentPage', { to: HistoryState.path })
	}
	const init = () => {
		toggle?.()

		onAsyncInit?.().then(value => {
			if (HistoryState?.businessKey) {
				getCommodityManualApprovalCenterDetail(HistoryState?.businessKey)
					.then(({ data }) => {
						setState(data)
					})
					.finally(() => {
						toggle?.()
					})
			} else {
				onClose()
			}
		})
		// ReactBus.$emit('setBreadcrumbLabel', TITLE_ENUM[HistoryState?.processKey ?? ''])
	}
	useEffect(() => {
		const params = taskKey
			? {
					okButtonProps: {},
					cancelButtonProps: {
						value: '关闭'
					}
			  }
			: {
					okButtonProps: {
						show: false
					},
					cancelButtonProps: {
						value: '关闭'
					}
			  }
		onUpdateConfig?.(params)
	}, [taskKey])

	useEffect(init, [HistoryState?.businessKey])

	return (
		<>
			<div className={modules.info}>
				{DETAIL_LIST.map((item, index) => {
					const info = (
						<div className={modules.layout} key={index}>
							<span className={modules['info-name']}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={modules.value}>
								{item?.type == 4
									? dayjs(state?.[item.value as keyof Object] as keyof ConfigType).format(
											'YYYY-MM-DD HH:mm:ss'
									  )
									: state?.[item.value as keyof Object]
									? showStringByLength(state?.[item.value as keyof Object] as any, 5)
									: ''}
							</div>
						</div>
					)
					return info
				})}
			</div>

			<TitleBar label="商品信息" />
			<Table
				rowKey={record => JSON.stringify(record)}
				dataSource={state?.commodityManualEntryDetailVOList}
				columns={goodsColumn()}
			/>
		</>
	)
}