import { CSSProperties } from '@shared/deps/react'

interface FCP {
	span?: number
	labelWidth?: number
	schema: Record<string, Schema>
	noDrawEmpty?: boolean // 不绘制空字段
	data?: Record<string, any>
	widgets?: Record<string, React.FC<ChildrenFCP>>
}

interface ChildrenFCP {
	value: any
	data?: Record<string, any>
	schema: Schema
}

interface Schema {
	title: string
	span?: number
	widget?: string
	hide?: boolean
	titleHide?: boolean
	labelWidth?: number
	render?: (value: any, data?: Record<string, any>) => React.ReactNode
	style?: CSSProperties
	props?: Record<string, any>
}

export type { FCP, ChildrenFCP, Schema }
