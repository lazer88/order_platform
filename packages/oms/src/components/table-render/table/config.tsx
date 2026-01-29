import React from '@shared/deps/react'
import { Actions, TableContextProps } from './interface'
import { Button, ButtonProps, Space } from '@shared/deps/antd'
import { getBtnJurisdiction } from '@/utils/common'

const TableContext = React.createContext<Partial<TableContextProps>>({})

const actionsFactory = (actions: Actions) => {
	// 判断actions是否是react元素
	if (React.isValidElement(actions)) {
		return actions
	}
	// 判断actions是否是数组
	if (actions instanceof Array) {
		const list = actions.filter(item => {
			if (React.isValidElement(item)) {
				return true
			} else {
				const { src } = item as Partial<{ src: string }>
				return typeof src === 'string' ? getBtnJurisdiction(src) : true
			}
		})
		if (list.length !== 0) {
			return (
				<Space size={'middle'}>
					{list.map((item, index) => {
						if (React.isValidElement(item)) {
							return item
						} else {
							const { type, children, text } = item as ButtonProps &
								Partial<{
									type: 'html'
									text: React.ReactNode
								}>
							if (type === 'html') {
								return <div key={index}>{children || text}</div>
							} else {
								const { children, text, src, ...btnRest } = item as unknown as ButtonProps & {
									text: string
									src: string
								}
								return (
									<Button {...btnRest} key={index}>
										{children || text}
									</Button>
								)
							}
						}
					})}
				</Space>
			)
		}
	}
}

export { TableContext, actionsFactory }
