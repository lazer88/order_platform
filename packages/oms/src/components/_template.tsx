import { getBtnJurisdiction } from '@/utils/common'
import React from '@shared/deps/react'

interface FCP {
	open: boolean
	type: 'btn' | 'link'
	src: string
	children: React.ReactNode
	fillers: React.ReactNode
}

const Index: React.FC<Partial<FCP>> = props => {
	const { open = false, type, src, fillers = null, children = <></> } = props

	// 如果是按钮，则判断按钮权限
	if (['btn', 'link'].includes(type ?? '')) {
		return (getBtnJurisdiction(src ?? '') ? children : fillers) as React.ReactElement
	}

	return (open ? children : fillers) as React.ReactElement
}

export default React.memo(Index)
