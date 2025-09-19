import React from '@shared/deps/react'
import PreciseClick from '@/components/precise-click'

interface LinkProps extends React.HTMLAttributes<HTMLDivElement> {
	to?: string
	target?: string
}

const link: React.FC<LinkProps> = props => {
	const { to, target, onClick, ...reslout } = props
	const onLinkClick = (e: React.MouseEvent<HTMLDivElement>) => {
		onClick?.(e)
		if (to) {
			window.open(to, target || '_self')
		}
	}
	return <PreciseClick {...reslout} onClick={onLinkClick} />
}

export default link
