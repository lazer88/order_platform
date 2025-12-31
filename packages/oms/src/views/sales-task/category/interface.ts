import React from 'react'
import { TASK_TEMPLATE_TYPE } from '../manage/view/config'

interface State {
	loading: boolean
	category: React.Key[]
	tree: Partial<{
		defaultCheckedKeys: React.Key[]
		checkedKeys: React.Key[]
		expandedKeys: React.Key[]
		data: Partial<Category>[]
		seriesInOtherCategory: Map<number, string>
	}>
	edit: Partial<{
		open: boolean
		comfirm: boolean
		selectedKeys: React.Key[] // 选中未保存的节点
		submit: boolean
	}>
}

interface Resut {
	id: number
	name: string
	parent: number
	taskTemplateType: TASK_TEMPLATE_TYPE
}

interface Category {
	id: number
	name: React.ReactNode
	type: TASK_TEMPLATE_TYPE
	children: Partial<Category>[]
}

type CheckedProps = { checked: React.Key[]; halfChecked: React.Key[] } | React.Key[]

interface Commodity {
	id: number
	name: string
	parentId: number
	children: Partial<Commodity>[]
}

interface SeriesInOtherCategory {
	productionCategoryIds: number[]
	productionCategoryNames: string[]
	seriesId: number
}

export type { State, Resut, Category, CheckedProps, Commodity, SeriesInOtherCategory }
