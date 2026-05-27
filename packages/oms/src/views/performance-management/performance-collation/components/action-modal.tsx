import { Button, Modal } from '@shared/deps/antd'
import warningIcon from '@/assets/images/icons/warning.png'
import { useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance } from '@/components/form-render'
import { downloadFileFromStream } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import {
	batchSettingViewStatus,
	batchNote,
	batchDownloadContractCheck,
	batchDownloadContract
} from '@/api/performance-management/performance-collation'
import { useBoolean } from '@/hooks'

interface State {
	title?: string
	errLabel?: string
	type?: number
	actionName?: string
	name?: string
	label?: string
	promptLabel?: string
	dangerTxt?: string
	func?: () => void
}

interface Props {
	ids?: any
	actionName?: string
	open: boolean
	dict: Record<string, any>
	onClose: Function
	onSuccess: Function
}
export default function ActionModal(props: Props) {
	const { ids, actionName, open, dict, onClose, onSuccess } = props
	const [state, setState] = useState<State>({ type: 0 })
	const [loading, setLoading] = useBoolean(false)
	const formRef = useRef<FormInstance>(null)
	const actionMap = [
		['批量设置', 'lookup'],
		['批量备注', 'remarks'],
		['批量下载合同', 'contract']
	]
	const listMap: Map<string, string> = new Map(actionMap?.map(a => [a[0], a[1]]))

	const modalLitConfig = {
		lookup: {
			actionName: '批量设置',
			feedbackModalList: [
				{
					title: '批量设置',
					name: '设置查阅情况',
					label: '已勾选单据将设置以下【查阅情况】，',
					promptLabel: '请确认，是否继续？'
				}
			],
			func: () => {
				formRef.current?.validateFields().then((values: any) => {
					setLoading.on()
					batchSettingViewStatus({ idList: ids, viewStatus: values?.viewStatus })
						.then(res => {
							onSuccess('', {
								successCount: res.data.successNum,
								failureCount: res.data.failNum,
								failList: res.data.failedList
							})
						})
						.finally(() => {
							setLoading.off()
						})
				})
			}
		},
		remarks: {
			actionName: '批量填入',
			feedbackModalList: [
				{
					title: '批量备注',
					name: '填写备注',
					label: '已勾选单据将填入以下【备注】，',
					promptLabel: '请确认，是否继续？'
				}
			],
			dangerTxt: '注意：如果已有【备注】信息，将被覆盖',
			func: () => {
				formRef.current?.validateFields().then((values: any) => {
					setLoading.on()
					batchNote({ idList: ids, note: values?.note })
						.then(res => {
							onSuccess('', {
								successCount: res.data.successNum,
								failureCount: res.data.failNum,
								failList: res.data.failedList
							})
						})
						.finally(() => {
							setLoading.off()
						})
				})
			}
		},
		contract: {
			actionName: '批量下载',
			feedbackModalList: [
				{
					title: '批量下载',
					name: '下载合同信息',
					label: '已勾选单据将触发合同信息下载，并更新【合同信息下载情况：已下载】，',
					promptLabel: '请确认，是否继续？'
				}
			],
			func: async () => {
				setLoading.on()
				try {
					const res = await batchDownloadContractCheck(ids)
					const { successNum, successDataKey, failNum, failedList } = res?.data || {}

					if (successNum > 0 && successDataKey) {
						const response = await batchDownloadContract({ successDataKey })
						downloadFileFromStream(
							response?.data,
							`业绩整理-批量下载合同信息--${dayjs().format('YYYY-MM-DD-HHmm')}.zip`
						)
					}
					onSuccess('', {
						successCount: successNum,
						failureCount: failNum,
						failList: failedList
					})
				} catch (error) {
					console.error('批量下载检查或下载失败', error)
				} finally {
					setLoading.off()
				}
			}
		}
	}

	useEffect(() => {
		const conf: any = listMap.get(actionName as string)
		const data = {
			...(modalLitConfig as any)[conf],
			...(modalLitConfig as any)[conf].feedbackModalList[0]
		}

		setState(data)
	}, [actionName])

	const schema = {
		type: 'object',
		displayType: 'row',
		labelCol: 4,
		fieldCol: 18,
		colon: false,
		properties: {
			viewStatus: {
				type: 'string',
				title: '查阅情况',
				widget: 'select',
				placeholder: '请选择查阅情况',
				required: true,
				hidden: actionName == '批量备注',
				props: {
					options: dict?.map?.finance_performance_consolidation_record_view_status
				}
			},
			note: {
				type: 'string',
				title: '备注',
				required: true,
				widget: 'textArea',
				placeholder: '请输入备注信息(100字符内)',
				max: 100,
				hidden: actionName == '批量设置',
				props: {
					maxLength: 100,
					allowClear: true
				}
			}
		}
	}

	return (
		<Modal
			open={open}
			title={<span style={{ fontWeight: 600 }}>{state?.title}</span>}
			onCancel={() => {
				onClose()
			}}
			width={600}
			footer={
				<>
					<Button
						type="primary"
						ghost
						onClick={() => {
							onClose()
						}}
					>
						取消
					</Button>
					<Button type="primary" loading={loading} onClick={() => state?.func?.()}>
						{state?.actionName}
					</Button>
				</>
			}
		>
			<div style={{ textAlign: 'right' }}>
				已选择<span style={{ color: '#503FA6' }}>{ids.length}</span>项
			</div>

			<div style={{ padding: '10px 0 10px 50px' }}>
				<div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px' }}>{state.name}</div>
				<div>{state?.label ? state?.label : state?.errLabel?.split('，')[0]}</div>
			</div>
			<div style={{ paddingLeft: '30px', marginBottom: '30px' }}>
				<img
					style={{ width: '16px', height: '16px', marginTop: '-3px', marginRight: '4px' }}
					src={warningIcon}
				/>
				<span style={{ color: '#ff4d4f' }}>
					{state?.promptLabel
						? state?.promptLabel
						: state?.errLabel?.slice(state?.errLabel?.indexOf('，') + 1, state?.errLabel?.length)}
				</span>
			</div>
			{actionName && ['批量设置', '批量备注'].includes(actionName) && (
				<FormRender ref={formRef} schema={schema} style={{ width: '80%' }} />
			)}
			{state?.dangerTxt && (
				<div
					style={{
						width: 600,
						backgroundColor: '#ffe1e4',
						padding: '4px 10px',
						position: 'relative',
						left: -16,
						bottom: -28
					}}
				>
					<img src={warningIcon} style={{ marginRight: '5px', marginBottom: '2px' }} height={14} width={14} />
					<span style={{ width: 720, color: '#ff5f67', fontSize: '14px ' }}>{state?.dangerTxt}</span>
				</div>
			)}
		</Modal>
	)
}
