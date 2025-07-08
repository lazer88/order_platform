import { Button, Modal } from '@shared/deps/antd'
import warningIcon from '@/assets/images/icons/warning.png'
import { disable, enable, deleted, multiEnable, multiDisable } from '@/api/commodity-management'
import { useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance } from '@/components/form-render'
interface State {
	title?: string
	errLabel?: string
	type?: number
	actionName?: string
	name?: string
	label?: string
	promptLabel?: string
	func?: () => void
}

interface Props {
	id?: any
	commodityId?: number
	actionName?: string
	open: boolean
	onClose: Function
	onSuccess: Function
}
export default function ActionModal(props: Props) {
	const { id, commodityId = 0, actionName, open, onClose, onSuccess } = props
	const [state, setState] = useState<State>({ type: 0 })
	const formRef = useRef<FormInstance>(null)
    const actionMap = [
		['删除', 'del'],
		['上架', 'up'],
		['下架', 'down'],
		['批量上架', 'multiUp'],
		['批量下架', 'multiDown']
	]
	const listMap: Map<string, string> = new Map(actionMap?.map(a => [a[0], a[1]]))
    
    const schema = {
        type: 'object',
		displayType: 'row',
		labelCol: 6,
		fieldCol: 18,
		colon: false,
        properties: {
            reason: {
                type: 'string',
                title: '下架原因',
                required: true,
                widget: 'textArea',
                placeholder: '请输入下架原因(100字符内)',
                maxLength: 100
            }
        }
    }
	const modalLitConfig = {
		del: {
			type: 1,
			actionName: '删除',
			feedbackModalList: [
				{
					title: '删除确认',
					name: '删除商品',
					label: '删除后，数据不可恢复',
					promptLabel: '请确认，是否继续删除？'
				},
				{
					title: '删除失败',
					name: '删除商品',
					label: '',
					promptLabel: ''
				}
			],
			func: () => {
				deleted({ id: id, commodityId: commodityId })
					.then(res => {
						onSuccess('商品删除')
					})
					.catch(err => {
						if (err.code === 'B0001') {
							setState({
								type: 4,
								...modalLitConfig.del.feedbackModalList[1],
								errLabel: err.msg
							})
						}
					})
			}
		},
		up: {
			type: 2,
			actionName: '上架',
			feedbackModalList: [
				{
					title: '上架确认',
					name: '上架商品',
					label: '上架后，已投放的客户即可在商城采购',
					promptLabel: '请确认，是否继续上架？'
				},
				{
					title: '操作失败',
					name: '上架商品',
					label: '',
					promptLabel: ''
				}
			],
			func: () => {
				enable({ id: id, commodityId: commodityId })
					.then(() => {
						onSuccess('商品上架')
					})
					.catch(err => {
						if (err.code === 'B0001') {
							setState({
								type: 4,
								...modalLitConfig.up.feedbackModalList[1],
								errLabel: err.msg
							})
						}
					})
			}
		},
		down: {
			type: 3,
			actionName: '下架',
			feedbackModalList: [
				{
					title: '下架确认',
					name: '下架商品',
					label: '商品下架后，客户将无法采购',
					promptLabel: '请确认，是否继续下架？'
				},
				{
					title: '操作失败',
					name: '下架商品',
					label: '',
					promptLabel: ''
				}
			],
            func: () => {
                formRef.current?.validateFields().then((values: any) => {
                    
				disable({ id: id, commodityId: commodityId, ...values })
					.then(() => {
						onSuccess('商品下架')
					})
					.catch(err => {
						if (err.code === 'B0001') {
							setState({
								type: 4,
								...modalLitConfig.down.feedbackModalList[1],
								errLabel: err.msg
							})
						}
                    })
                })
                    
			}
		},
		multiUp: {
			actionName: '批量上架',
			feedbackModalList: [
				{
					title: '批量-上架确认',
					name: '上架商品',
					label: '上架后，已投放的客户即可在商城采购',
					promptLabel: '请确认，是否继续？'
				}
			],
			func: () => {
                multiEnable({ shelfIds: id }).then(res => {
					onSuccess('', {
						successCount: res.data.successNum,
						failureCount: res.data.failNum,
						failList: res.data.failVOList
					})
				})
			}
		},
		multiDown: {
			actionName: '批量下架',
			feedbackModalList: [
				{
					title: '批量-下架确认',
					name: '下架商品',
					label: '商品下架后，客户将无法采购',
					promptLabel: '请确认，是否继续？'
				}
			],
            func: () => {
                formRef.current?.validateFields().then((values: any) => {
                    multiDisable({ shelfIds: id, ...values }).then(res => {
					onSuccess('', {
						successCount: res.data.successNum,
						failureCount: res.data.failNum,
						failList: res.data.failVOList
					})
                })
                })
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
    
	return (
		<Modal
			open={open}
			title={<span style={{ fontWeight: 600 }}>{state?.title}</span>}
			onCancel={() => {
				onClose()
			}}
			width={400}
			footer={
				<>
					{/* 错误弹窗 */}
					{state?.type == 4 ? (
						<Button
							type="primary"
							loading={false}
							onClick={() => {
								onClose()
							}}
						>
							确定
						</Button>
					) : (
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
							<Button
								type={state?.type == 1 ? 'default' : 'primary'}
								danger={state?.type == 1}
								onClick={() => state?.func?.()}
							>
								{actionName}
							</Button>
						</>
					)}
				</>
			}
		>
			{typeof id != 'number' && (
				<div style={{ textAlign: 'right' }}>
					已选择<span style={{ color: '#503FA6' }}>{id.length}</span>项
				</div>
			)}
			<div style={{ padding: '10px 0 10px 50px' }}>
				<div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px' }}>{state.name}</div>
				<div>{state?.label ? state?.label : state?.errLabel?.split('，')[0]}</div>
			</div>
			<div style={{ paddingLeft: '30px' }}>
				<img
					style={{ width: '16px', height: '16px', marginTop: '-3px', marginRight: '4px' }}
					src={warningIcon}
				/>
				<span style={{ color: '#ff4d4f' }}>
					{state?.promptLabel
						? state?.promptLabel
						: state?.errLabel?.slice(state?.errLabel?.indexOf('，') + 1, state?.errLabel?.length)}
                </span>
                {actionName && ['下架', '批量下架'].includes(actionName) && <FormRender ref={formRef} schema={schema} />}
			</div>
		</Modal>
	)
}
