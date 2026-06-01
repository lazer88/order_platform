import useLocation from '@/hooks/use-location'
import React, { useContext, useEffect, useState } from '@shared/deps/react'

import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { goodsColumn } from './config'
import type { Locations } from './interface'
import Approval, { AContext, FCP } from '@/components/approval'
import ReactBus from '@/utils/react-bus'
import modules from './style.module.scss'
import dayjs, { ConfigType } from '@shared/deps/dayjs'
import TitleBar from '@/components/title-bar'
import { Button, Table } from '@shared/deps/antd'
import { getCommodityManualApprovalDetail, getCommodityManualDetail } from '@/api/commodity'
import { ICommodityManualEntryApprovalDetail } from '@/interface/commodity'
import { showStringByLength } from '@/utils/common'

interface IProps {
	setUpdateConfig: React.Dispatch<React.SetStateAction<FCP>>
}

const Children: React.FC<IProps> = ({ setUpdateConfig }) => {
	const { toggle, onAsyncInit, taskName } = useContext(AContext)
	const { state: HistoryState } = useLocation() as unknown as Locations
	const { id, processInstanceId, path } = HistoryState || {}
	const [state, setState] = useState<ICommodityManualEntryApprovalDetail>()

	useEffect(() => {
		if (taskName) {
			setUpdateConfig({
				okButtonProps: undefined,
				cancelButtonProps: undefined
			})
		} else {
			setUpdateConfig({
				cancelButtonProps: {
					value: '关闭'
				},
				okButtonProps: {
					show: false
				}
			})
		}
	}, [taskName])

	// 简要信息
	const detailsInfo = [
		{ name: '提交人', value: 'submitter', type: 1 },
		{ name: '提交时间', value: 'submittedTime', type: 4 }
	]

	// 取消
	const onClose = () => {
		ReactBus.$emit('closeCurrentPage', { to: path })
	}

	const init = () => {
		toggle?.()
		onAsyncInit?.().then(value => {
			console.log(value)
			if (id && processInstanceId) {
				getCommodityManualApprovalDetail(id)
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
	}

	useEffect(init, [])
	return (
		<div>
			<div className={modules.info}>
				{detailsInfo.map((item, index) => {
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
		</div>
	)
}

const Index: React.FC = () => {
	const [updateConfig, setUpdateConfig] = useState<FCP>({})
	return (
		<Approval {...updateConfig}>
			<Children setUpdateConfig={setUpdateConfig} />
		</Approval>
	)
}

export default Index
