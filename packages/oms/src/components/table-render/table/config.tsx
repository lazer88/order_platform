import React from '@shared/deps/react'
import { Actions, TableContextProps } from './interface'
import { Button, ButtonProps, Space } from '@shared/deps/antd'
import { getBtnJurisdiction } from '@/utils'

const TableContext = React.createContext<Partial<TableContextProps>>({})

const actionsFactory = (actions: Actions) => {
	// 如果是react节点，直接返回
	if (React.isValidElement(actions)) {
		return actions
	}
	if (actions instanceof Array) {
		const list =
			actions.filter(item => {
				if (React.isValidElement(item)) {
					return true
				}
				const { src } = item as { src: string }
				return src ? getBtnJurisdiction(src) : true
			}) ?? []
		if (list.length !== 0) {
			return (
				<Space>
					{list.map((item, index) => {
						if (React.isValidElement(item)) {
							return item
						} else {
							const { text, src, children, ...args } = item as ButtonProps & { text: string; src: string }
							return (
								<Button {...args} key={index}>
									{text ?? children}
								</Button>
							)
						}
					})}
				</Space>
			)
		}
	}
}

export { TableContext, actionsFactory }
