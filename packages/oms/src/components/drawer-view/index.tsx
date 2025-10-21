import React, { useState, ReactNode, useEffect, useRef, RefObject, createContext, Ref, useContext } from '@shared/deps/react'
import { ReactDOM } from '@shared/deps'
import { Button, Drawer, Form, Modal } from '@shared/deps/antd'
import { CloseOutlined } from '@ant-design/icons'
import ScrollBar from '@/components/scroll-bar'
import modules from './style.module.scss'
import { useSetState } from '@shared/deps/ahooks'

const ContentContext = createContext<Ref<HTMLDivElement> | null>(null)

export interface props {
	ref?: RefObject<any>
	editConfirm?: boolean
	loading?: boolean
	width?: number
	children?: ReactNode | ReactNode[]
	title: ReactNode
	open: boolean
	destroyOnClose?: boolean
	push?: boolean
	onClose: (e: any) => void
	onDetermine?: Function
	onFinishForm?: (name: string, info: any) => void
	footer?:
		| {
				label: string
				onClick: Function
                type?: 'link' | 'text' | 'default' | 'primary' | 'dashed'
                danger?: boolean
				ghost?: boolean
				loading?: boolean
                disabled?: boolean
		  }[]
		| boolean
	getContainer?: HTMLElement | false
	mask?: boolean
	Item?: ReactNode
	forceRender?: boolean
}

type itemProps = {
	ref?: RefObject<any>
	open: boolean
	title: ReactNode
	width?: number
	fatherWidth?: number
	onClose: () => void
	onOk: () => void
	children: JSX.Element
}

const Index: React.FC<props> & { Item: React.FC<itemProps> } = ({
	ref,
	editConfirm, // 关闭确认
	width = 570,
	title,
	loading,
	open,
	forceRender,
	push,
	mask,
	children,
	footer,
	destroyOnClose,
	getContainer,
	onClose,
	onDetermine,
	onFinishForm
}: props) => {
	const parentRef = useRef<HTMLDivElement>(null)
	const [state, setState] = useState({ isEdit: false, open: false })
	const handleCancel = () => {
		setState({ ...state, open: false })
	}
	const handleOk = () => {
		setState({ ...state, isEdit: false, open: false })
		onClose(false)
	}
	const onFormChange = () => {
		if (!state.isEdit) {
			setState({ ...state, isEdit: true })
		}
	}
	const onEditClose = () => {
		if (state.isEdit && editConfirm) {
			setState({ ...state, open: true })
		} else {
			onClose(false)
		}
	}
	// 头部
	const Header = () => {
		return (
			<header className="drawers-header">
				{title}
				<CloseOutlined onClick={onClose} />
			</header>
		)
	}
	// 底部
	const Footer = () => {
		const BtnPage = () => {
			if (footer instanceof Array) {
				return (
					<>
						{footer.map((item, index) => {
							return (
								<Button
									type={item.type || 'primary'}
                                    ghost={item.ghost}
                                    danger={item.danger}
									onClick={() => item.onClick()}
									key={index}
									loading={item.loading}
                                    disabled={item.disabled}
								>
									{item.label}
								</Button>
							)
						})}
					</>
				)
			}
			return (
				<>
					<Button type="primary" ghost onClick={onClose}>
						取消
					</Button>
					<Button type="primary" loading={loading} onClick={() => onDetermine && onDetermine()}>
						确定
					</Button>
				</>
			)
		}
		return (
			<footer className="drawers-footer">
				<BtnPage />
			</footer>
		)
	}
	useEffect(() => {
		setState({ ...state, isEdit: false })
	}, [open])
	return (
		<>
			<Drawer
				width={width}
				className="drawers"
				title={<Header />}
				push={push}
				footer={footer ? <Footer /> : null}
				closable={false}
				open={open}
				onClose={onEditClose}
				getContainer={getContainer}
				destroyOnClose={destroyOnClose}
                mask={mask}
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
				rootStyle={{ position: getContainer === false ? 'absolute' : 'fixed' }}
				forceRender={forceRender}
			>
				<ScrollBar ref={ref}>
					<div>
						<ContentContext.Provider value={parentRef}>
							<Form.Provider onFormFinish={onFinishForm} onFormChange={onFormChange}>
								{children}
							</Form.Provider>
						</ContentContext.Provider>
					</div>
				</ScrollBar>
			</Drawer>
			<Modal
				title="提示"
				width={360}
				className="modal-bar"
				zIndex={10001}
                styles={{
                    mask: {
                        backgroundColor: 'transparent'
                    }
                }}
				open={state.open}
				onOk={handleOk}
				onCancel={handleCancel}
			>
				<p style={{ paddingLeft: '33px' }}>
					当前内容未保存、是否继续关闭？
					<br />
					<span style={{ fontSize: '12px', color: 'red' }}>关闭弹窗将不会保存已填写的内容！</span>
				</p>
			</Modal>
		</>
	)
}

Index.Item = ({ ref, open, title, width = 340, onClose, onOk, children }) => {
	const parentRef = useContext(ContentContext)
	const [state, setState] = useSetState<{ dom: Element | null; fatherWidth?: number }>({ dom: null, fatherWidth: 0 })
	useEffect(() => {
		console.log(ref?.current, ref?.current.parentNode.parentNode, 999999999999999, parentRef)
		// return
		const { parentNode } = ref?.current?.parentNode.parentNode.parentNode || {}
		// const { parentNode } = ref?.current?.container.parentNode.parentNode.parentNode
		setState({ dom: parentNode?.parentNode, fatherWidth: parentNode?.clientWidth })
	}, [open])
	return ReactDOM.createPortal(
		<div
			className={`${modules.drawer}`}
			style={{
				width: open ? width : 0,
				right: state.fatherWidth,
				borderRightWidth: open ? 1 : 0,
				opacity: open ? 1 : 0,
				zIndex: open ? 999999 : undefined,
				pointerEvents: open ? 'auto' : undefined
			}}
		>
			<div className={modules.close} style={{ pointerEvents: open ? undefined : 'none' }} onClick={onClose} />
			<div style={{ width, height: '100%', position: 'relative' }}>
				<div className={modules.drawer_header}>
					{title}
					<CloseOutlined onClick={onClose} />
				</div>
				<div className={modules.drawer_body}>
					<ScrollBar>{children}</ScrollBar>
				</div>
				<div className={modules.drawer_footer}>
					<Button type="primary" ghost onClick={onClose}>
						取消
					</Button>
					<Button type="primary" onClick={onOk}>
						确定
					</Button>
				</div>
			</div>
		</div>,
		state.dom || document.body
	)
}

export default Index
