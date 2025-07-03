import type { Ref } from '@shared/deps/react'
import type { ButtonProps as ButtonOriginalProps, DrawerProps as DrawerOriginalProps } from '@shared/deps/antd'
interface ButtonProps extends ButtonOriginalProps {
	show?: boolean
}

interface DrawerProps extends DrawerOriginalProps {
	ref?: Ref<HTMLDivElement>
	okButtonProps?: ButtonProps
	closeButtonProps?: ButtonProps
	onOk?: () => void
}

type DFCP = React.FC<DrawerProps> & {
	Item: React.FC<DrawerProps>
}

export type { ButtonProps, DrawerProps, DFCP }
