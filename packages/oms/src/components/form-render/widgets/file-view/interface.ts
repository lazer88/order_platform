import React from '@shared/deps/react'
import { WidgetProps } from '../../'

interface FCP extends WidgetProps {
	value: Partial<FileItem> | Partial<FileItem>[] | string | undefined
}

interface FileItem {
	fileName: string
	fileUrl: string
}

interface State {
	image: boolean
	open: boolean
	loading: boolean
	content: React.ReactNode
}

export type { FCP, FileItem, State }
