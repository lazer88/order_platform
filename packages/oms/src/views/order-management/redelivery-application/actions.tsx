import React, { useMemo } from '@shared/deps/react'
import { Columns } from './interface'
import { useNavigate } from 'react-router-dom'
import { ACTION_STATUS } from './view/config'
import { Space, Typography } from '@shared/deps/antd'
import Template from '@/components/template'

enum ACTION_TYPE {
	VIEW = '查看',
	APPROVAL = '审批',
	PROGRESS = '审批进度',
	UPLOAD_INVOICE = '上传发票'
}

interface FCP extends Columns {
	onProgress?: (id?: string) => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const navigate = useNavigate()
	const { id, statusActionList, processInstanceId } = props
	const { VIEW, APPROVAL, UPLOAD_INVOICE_FILE } = ACTION_STATUS
	const config = useMemo(() => {
		return {
			[ACTION_TYPE.VIEW]: {
				code: 'view',
				onClick(key: string) {
					const state = { id, action: VIEW, processInstanceId }
					navigate(key, { state })
				}
			},
			[ACTION_TYPE.APPROVAL]: {
				code: 'approval',
				onClick(key: string) {
					const state = { id, processInstanceId, action: APPROVAL }
					navigate(key, { state })
				}
			},
			[ACTION_TYPE.PROGRESS]: {
				code: 'progress',
				onClick(key: string) {
					props.onProgress?.(processInstanceId)
				}
			},
			[ACTION_TYPE.UPLOAD_INVOICE]: {
				code: 'upload-invoice',
				onClick(key: string) {
					const state = { id, processInstanceId, action: UPLOAD_INVOICE_FILE }
					navigate(key, { state })
				}
			}
		}
	}, [])
	return (
		<Space>
			{statusActionList?.map((name, index) => {
				const { code = '', onClick } = config[name] ?? {}
				const key = `/order-management/redelivery-application/${code}`
				return (
					<Template type="btn" src={key} key={index}>
						<Typography.Link onClick={() => onClick(`/admin${key}`)}>{name}</Typography.Link>
					</Template>
				)
			})}
		</Space>
	)
}

export type { ACTION_TYPE, FCP as ActionsProps }

export default React.memo(Index)
