import React, { RefObject, forwardRef, createContext, useContext, useEffect, useRef } from '@shared/deps/react'
import { ReactDOM } from '@shared/deps'
import { Button, Drawer } from '@shared/deps/antd'
import { CloseOutlined } from '@ant-design/icons'
import { ButtonProps, DrawerProps, DFCP } from './interface'
import ScrollBar from 'react-custom-scrollbars'
import modules from './index.module.scss'
import { useSetState } from '@shared/deps/ahooks'

const ContentContext = createContext<RefObject<HTMLDivElement> | null>(null)

const drawer = forwardRef<HTMLDivElement, DrawerProps>(({ title, className, getContainer, onOk, ...props }, ref) => {
	const body = useRef<HTMLDivElement>(null)
	return (
		<Drawer
			title={
				<div className="header-node">
					<span>{title}</span>
					<CloseOutlined onClick={props.onClose} />
				</div>
			}
			width={500}
			className={`${modules.drawer}${className ? ' ' + className : ''}`}
			closable={false}
			footer={
				<div className="footer-node">
					{props.closeButtonProps?.show !== false && (
						<Button type="primary" ghost onClick={props.onClose} {...props.closeButtonProps}>
							{props.closeButtonProps?.value || '取消'}
						</Button>
					)}
					{props.okButtonProps?.show !== false && (
						<Button type="primary" onClick={onOk} loading={props.okButtonProps?.loading}>
							{props.okButtonProps?.value || '确定'}
						</Button>
					)}
				</div>
			}
            styles={{
                header: {
                  padding: '16px'
                },
                body: {
                  padding: '16px'
                },
                mask: {
                  background: getContainer === false ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.45)'
                }
              }}

			rootStyle={{ position: getContainer ? 'absolute' : 'fixed' }}
			onClose={props.onClose}
			{...props}
        >
			<div className="drawer-body" ref={body}>
                <ScrollBar ref={ref} autoHide>
					<ContentContext.Provider value={body}>{props.children}</ContentContext.Provider>
				</ScrollBar>
			</div>
		</Drawer>
	)
})

const Index = React.memo(drawer) as unknown as DFCP

Index.Item = forwardRef((props, ref) => {
	const { title, open, width = 360, footer, closeButtonProps, okButtonProps } = props
	const box = useRef<HTMLDivElement>(null)
	const wrapper = useRef<HTMLDivElement>(null)
	const body = useContext(ContentContext)
	const bodyNode = body?.current?.parentNode?.parentNode?.parentNode as HTMLDivElement | null
	const container = bodyNode?.parentNode?.parentNode?.parentNode as HTMLDivElement | null
	const [state, setState] = useSetState({ disabled: false })

	const onClose = (e: React.MouseEvent<Element, MouseEvent> | React.KeyboardEvent<Element>) => {
		if (!state.disabled) {
			props.onClose?.(e)
		}
	}

	useEffect(() => {
		if (open) {
			if (box.current) {
				box.current.style.display = 'block'
			}
			setState({ disabled: true })
			wrapper.current
				?.animate({ width: `${width}px`, opacity: 1 }, { duration: 200, fill: 'forwards' })
				.finished.then(() => {
					setState({ disabled: false })
				})
		} else {
			setState({ disabled: true })
			wrapper.current
				?.animate({ width: 0, opacity: 0 }, { duration: 200, fill: 'forwards' })
				.finished.then(() => {
					setState({ disabled: false })
					if (box.current) {
						box.current.style.display = 'none'
					}
				})
		}
	}, [open])

	return ReactDOM.createPortal(
		<div ref={box} className={modules.drawer_item}>
			<div
				className="drawer-item-mask"
				onClick={onClose}
				style={{ cursor: state.disabled ? 'no-drop' : 'auto' }}
			></div>
			<div ref={wrapper} className="drawer-item-wrapper" style={{ right: bodyNode?.clientWidth }}>
				<div className="drawer-item-content" style={{ width }}>
					<div className="drawer-item-header">
						<span>{title}</span>
						<CloseOutlined onClick={onClose} />
					</div>
					<div className="drawer-item-body">
						<ScrollBar ref={ref} autoHide>
							{props.children}
						</ScrollBar>
					</div>
					{footer === void 0 ? (
						<div className="drawer-item-footer">
							{closeButtonProps?.show !== false && (
								<Button type="primary" ghost onClick={onClose} {...closeButtonProps}>
									{closeButtonProps?.value || '取消'}
								</Button>
							)}
							{okButtonProps?.show !== false && (
								<Button type="primary" onClick={props.onOk} loading={okButtonProps?.loading}>
									{okButtonProps?.value || '确定'}
								</Button>
							)}
						</div>
					) : (
						footer || <></>
					)}
				</div>
			</div>
		</div>,
		container || document.body
	)
})

export type { ButtonProps, DrawerProps }

export default Index
