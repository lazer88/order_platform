import React from 'react'
import { getBtnJurisdiction } from '@/utils/common'
import { FCP } from './interface'

const Index: React.FC<Partial<FCP>> = props => {
	const { open, path = '', children, fillers } = props
	if (open || getBtnJurisdiction(path)) {
		return (children as React.ReactElement) || null
	}
	return (fillers as React.ReactElement) || null
}

export default Index
