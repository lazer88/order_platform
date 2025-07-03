import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useEffect, useRef, useMemo, ForwardRefRenderFunction, useImperativeHandle, forwardRef } from '@shared/deps/react'

import Approval, { ACP } from '@/components/approval'
import { State, TaskInfo } from '@/components/approval/interface'
import Drawer from '@/components/drawer'
import { DFCP } from '@/views/approval/components/drawer-map/interface'
import Template from '@/components/template'
import { Button, ButtonProps, message } from '@shared/deps/antd'
import { setUserTaskComplete } from '@/api/approval'
import { IResponseData } from '@/interface/api'

type IProps = Partial<DFCP> & {
	width?: string | number
	cancelButtonProps?: ButtonProps
	okButtonProps?: ButtonProps
    getTaskListPage?: <T = any>(params: object) => Promise<IResponseData<T>>
}

const ApprovalDrawer: ForwardRefRenderFunction<Partial<ACP>, IProps> = (
	{ open, onClose, children, title, width = '80%', onUpdated, cancelButtonProps, okButtonProps, ...props },
	ref
) => {
	const approvalRef = useRef<ACP>(null)

	const [state, setState] = useSetState<Partial<TaskInfo & State>>({ submit: false })

	useEffect(() => {
		if (open) {
			setTimeout(() => {
				approvalRef.current?.onAsyncInit?.().then(taskInfo => {
					if (taskInfo) {
						setState(taskInfo)
					}
				})
			})
		}
	}, [open])

	const handleClose = useMemoizedFn((e: React.MouseEvent | React.KeyboardEvent) => {
		setState({ submit: false, formKey: undefined })
		onClose?.(e)
	})

	const handleSubmit = useMemoizedFn((e: React.MouseEvent | React.KeyboardEvent) => {
		approvalRef.current?.getApprovalParams?.().then(params => {
			setState({ submit: true })
			setUserTaskComplete(params)
				.then(() => {
					message.success('审批成功')
					onUpdated?.()
					handleClose(e)
				})
				.finally(() => {
					setState({ submit: false })
				})
		})
	})

	useImperativeHandle(ref, () => {
		const data = approvalRef?.current ?? {}
		return {
			...data,
			setApprovalState: setState
		}
	})
	const renderFooter = useMemo(() => {
		return (
			<Template
				open={!!state.formKey}
				fillers={
					<div style={{ justifyContent: 'flex-end', display: 'flex', gap: 16 }}>
						<Button type="primary" ghost onClick={handleClose} {...cancelButtonProps}>
							{cancelButtonProps?.value ?? '关闭'}
						</Button>
					</div>
				}
			>
				<div style={{ justifyContent: 'flex-end', display: 'flex', gap: 16 }}>
					<Button type="primary" ghost onClick={handleClose} {...cancelButtonProps}>
						{cancelButtonProps?.value ?? '取消'}
					</Button>
					<Template open={okButtonProps?.show ?? true}>
						<Button type="primary" loading={state.submit} onClick={handleSubmit} {...okButtonProps}>
							{okButtonProps?.value ?? '提交'}
						</Button>
					</Template>
				</div>
			</Template>
		)
	}, [state])

	return (
		<Drawer destroyOnHidden onClose={handleClose} footer={renderFooter} open={open} title={title} width={width}>
			<Approval {...props} footer={null} ref={approvalRef} isDrawer>
				{children}
			</Approval>
		</Drawer>
	)
}

export default forwardRef(ApprovalDrawer)
