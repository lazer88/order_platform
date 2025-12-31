import { ButtonProps } from '@shared/deps/antd'
import React from 'react'

interface FCP {
	loading: boolean
	items: React.ReactNode | (React.ReactNode | Partial<BP>)[]
	extra: React.ReactNode
	history: Partial<{ actions: object }>
	onHistory: (value: object) => void
}

interface BP extends ButtonProps {
	path: string
}

export type { FCP, BP }
