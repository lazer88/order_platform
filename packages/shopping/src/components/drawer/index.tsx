import { Button, ButtonProps as ButtonOriginalProps, Drawer, DrawerProps as DrawerOriginalProps } from '@shared/deps/antd'
import { CloseOutlined } from '@ant-design/icons'
import modules from './index.module.scss'

export interface ButtonProps extends ButtonOriginalProps {
	show?: boolean
}

export interface DrawerProps extends DrawerOriginalProps {
	okButtonProps?: ButtonProps
	closeButtonProps?: ButtonProps
	onOk?: () => void
}

export default ({ className, onOk, ...props }: DrawerProps) => {
	return (
		<Drawer
			title={
				<div className="header-node">
					<span>{props.title}</span>
					<CloseOutlined onClick={props.onClose} />
				</div>
			}
			width={500}
			className={`${modules.drawer}${className ? ' ' + className : ''}`}
            closable={false}
            styles={{
                header: { padding: 16 },
                body: { padding: 16 }
            }} 
			footer={
				<div className="footer-node">
					{props.closeButtonProps?.show !== false && (
						<Button type="primary" ghost onClick={props.onClose} {...props.closeButtonProps}>
							{props.closeButtonProps?.value || '取消'}
						</Button>
					)}
					{props.okButtonProps?.show !== false && (
						<Button type="primary" onClick={onOk} {...props.okButtonProps}>
							{props.okButtonProps?.value || '确定'}
						</Button>
					)}
				</div>
			}
			onClose={props.onClose}
			{...props}
		>
			{props.children}
		</Drawer>
	)
}
