import React from '@shared/deps/react'
import { Actions, TableContextProps } from './interface'
import { Button, ButtonProps, Space } from '@shared/deps/antd'
import { getBtnJurisdiction } from '@/utils'

const TableContext = React.createContext<Partial<TableContextProps>>({})

const actionsFactory = (actions: Actions) => {
	return actions instanceof Array ? (
		<Space>
			{actions
				.filter(item => {
					const { src } = item as Partial<{ src: string }>
					return src ? getBtnJurisdiction(src) : true
				})
				.map((item, index) => {
					const {
						type,
						$$typeof = '',
						text,
						children
					} = item as unknown as {
						type: 'html'
						$$typeof: string
						children: React.ReactNode
						text: React.ReactNode
					}
					if (/Symbol\(react\..*\)/.test($$typeof) || type === 'html') {
						return <div key={index}>{children}</div>
					} else if (typeof children === 'string') {
						return (
							<Button {...(item as unknown as ButtonProps)} key={index}>
								{children}
							</Button>
						)
					} else {
						return (
							<Button {...(item as unknown as ButtonProps)} key={index}>
								{text}
							</Button>
						)
					}
				})}
		</Space>
	) : (
		actions
	)
}

export { TableContext, actionsFactory }
