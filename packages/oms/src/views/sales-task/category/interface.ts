import React from 'react'

interface State {
	loading: boolean
	category: Partial<{
		selectedKeys: React.Key[]
		data: Partial<Category>[]
	}>
	tree: Partial<{
		loading: boolean
		defaultCheckedKeys: React.Key[]
		checkedKeys: React.Key[]
		base: Partial<Category>[]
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
}

interface Category {
	id: number
	name: React.ReactNode
	children: Partial<Category>[]
}

type CheckedProps = { checked: React.Key[]; halfChecked: React.Key[] } | React.Key[]

interface SeriesInOtherCategory {
	productionCategoryIds: number[]
	productionCategoryNames: string[]
	seriesId: number
}

export type { State, Resut, Category, CheckedProps, SeriesInOtherCategory }
