import React, { useContext, useMemo } from '@shared/deps/react'
import { Columns } from './interface'
import { useNavigate } from 'react-router-dom'
import { ACTION_STATUS } from './view/config'
import { BaseType, Form, Input, message, Modal, Space, Typography } from '@shared/deps/antd'
import Template from '@/components/template'
import { CN_DEFAULT, ADMIN_BASE_PATH } from '@/const'
import { getRedeliveryApplicationReject } from '@/api/order-management/redelivery-application'
import { TableContext } from '@/components/table-render'

enum ACTION {
	VIEW = '查看',
	APPROVAL = '审批',
	REJECT = '驳回',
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
	const [modalApi, modalContext] = Modal.useModal()
	const { tableInit } = useContext(TableContext)
	const [form] = Form.useForm()
	const config: Record<
		ACTION,
		Partial<{ code: string; type: BaseType; onClick: (key: string) => void }>
	> = useMemo(() => {
		return {
			[ACTION.VIEW]: {
				code: 'view',
				onClick(key: string) {
					const state = { id, action: VIEW, processInstanceId }
					navigate(key, { state })
				}
			},
			[ACTION.APPROVAL]: {
				code: 'approval',
				onClick(key: string) {
					const state = { id, processInstanceId, action: APPROVAL }
					navigate(key, { state })
				}
			},
			[ACTION.REJECT]: {
				code: 'reject',
				type: 'danger',
				onClick() {
					modalApi.confirm({
						title: '驳回给用户',
						content: (
							<Form form={form}>
								<Form.Item
									label="驳回意见"
									name="rejectReason"
									rules={[{ required: true, message: '请输入审批意见' }, ...CN_DEFAULT]}
								>
									<Input.TextArea rows={4} placeholder="请输入审批意见" />
								</Form.Item>
							</Form>
						),
						onOk: () => {
							return new Promise<void>((resolve, reject) => {
								form.validateFields()
									.then(({ rejectReason }) => {
										const params = {
											processInstanceId,
											redevelopmentId: id,
											rejectReason
										}
										getRedeliveryApplicationReject(params)
											.then(data => {
												if (data) {
													message.success('驳回成功')
													tableInit?.()
													resolve()
												} else {
													message.error('驳回失败')
													reject()
												}
											})
											.catch(reject)
									})
									.catch(reject)
							})
						}
					})
				}
			},
			[ACTION.PROGRESS]: {
				code: 'progress',
				onClick(key: string) {
					props.onProgress?.(processInstanceId)
				}
			},
			[ACTION.UPLOAD_INVOICE]: {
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
				const { code = '', type, onClick } = config[name] ?? {}
				const key = `/order-management/redelivery-application/${code}`
				return (
					<Template path={key} key={index}>
						<Typography.Link type={type} onClick={() => onClick?.(`${ADMIN_BASE_PATH}${key}`)}>
							{name}
						</Typography.Link>
					</Template>
				)
			})}
			{modalContext}
		</Space>
	)
}

export type { ACTION, FCP as ActionsProps }

export default React.memo(Index)
