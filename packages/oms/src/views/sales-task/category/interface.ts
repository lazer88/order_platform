import React from 'react'

interface State {
	loading: boolean
	selectedKeys: React.Key[]
	edit: Partial<{
		open: boolean
		comfirm: boolean
		selectedKeys: React.Key[] // 选中未保存的节点
		submit: boolean
	}>
	base: Partial<Category>[]
	data: Partial<Category>[]
}

interface Category {
	id: number
	name: React.ReactNode
	children: Partial<Category>[]
}

type CheckedProps = { checked: React.Key[]; halfChecked: React.Key[] } | React.Key[]

export type { State, Category, CheckedProps }
