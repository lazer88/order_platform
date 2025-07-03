import { getBtnJurisdiction } from '@/utils/common'
import React from '@shared/deps/react'

interface FCP {
	open?: boolean
	type?: 'btn' | 'link'
	src?: string
	fillers?: React.ReactNode
}

const Template: React.FC<FCP> = ({ open = false, type, src, fillers, children }) => {
	if (!open && ['btn', 'link'].includes(type ?? '') && getBtnJurisdiction(src ?? '')) {
		open = true
	}
	return open ? <>{children}</> : <>{fillers ?? ''}</>
}
export default Template
