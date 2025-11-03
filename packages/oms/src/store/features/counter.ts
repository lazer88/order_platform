import { createSlice } from '@reduxjs/toolkit'
import { TreeSelectProps } from '@shared/deps/antd'
type Menus = {
	key: string
	label: string
	iconSrc?: string
	selectedIcon?: string
	icon?: JSX.Element
	children?: Menus[]
}

export type OptionType = {
	label: string
	value: number
	parentCode: number
	children: OptionType[] | undefined
}

type CustomerList = {
	customerArchivesId: number
	customerCode: string
	customerId: number
	customerName: string
	customerType: number
}

export type User = {
	name: string
	id?: number
	rootOrgId?: number
	currentOrgId?: number
	customerOrgId?: number
	customerType?: number //1, "格力" 2, "销售公司" 3, "二级经销商" 4, "代理商"), 5, "直营商"), 6, "工程公司"), 7, "服务商");
	orgNature?: number
	orgFunctions?: string
	token?: {
		access: string
		refresh: string
		type: string
	}
	nickname?: string
	outletsId?: number
	orgName?: string
	loginDate?: number
	isNewUser?: boolean
	tenantIds?: Array<string>
	openRouter?: { path: string; state: Record<string, string> }
}

export type CounterState = {
	LAYOUTS_LOADING: boolean
	APP_ENV: string
	hashId: string
	menus: Menus[]
	routes: {
		type: number
		path: string
		label: string
	}[]
	btnGatherer: Record<string, Partial<{ name: string; type: number }>>
	user: User
	token: { type: string; access: string; refresh: string } | null
	menuStatus?: boolean
	corporationTreeList?: TreeSelectProps['treeData']
	orgTreeList?: TreeSelectProps['treeData']
	customerList?: CustomerList[]
	administrativeCode?: {
		whole: Record<string | number, string>
		options: OptionType[]
	}
}

const initialState: CounterState = {
	LAYOUTS_LOADING: false,
	APP_ENV: import.meta.env.VITE_APP_ENV,
	hashId: '',
	menus: [],
	routes: [],
	btnGatherer: {},
	user: {
		name: ''
	},
	token: null,
	menuStatus: true,
	corporationTreeList: [],
	orgTreeList: [],
	administrativeCode: {
		whole: {},
		options: []
	}
}

// 创建一个 Slice
export const counterSlice = createSlice({
	name: 'counter',
	initialState,
	// 定义 reducers 并生成关联的操作
	reducers: {
		setHashId: (state, { payload }) => {
			state.hashId = payload
		},
		setLayoutsLoading: (actions, { payload }) => {
			actions.LAYOUTS_LOADING = payload
		},
		setMenus: (actions, { payload }) => {
			actions.menus = payload
		},
		setRoutes: (actions, { payload }) => {
			actions.routes = payload
		},
		setBtnGatherer: (actions, { payload }) => {
			actions.btnGatherer = payload
		},
		setUser: (actions, { payload }) => {
			actions.user = payload
		},
		setToken: (actions, { payload }) => {
			actions.token = payload
		},
		setMenuStatus: (actions, { payload }) => {
			actions.menuStatus = payload
		},
		setCorporationTreeList: (actions, { payload }) => {
			actions.corporationTreeList = payload
		},
		setOrgTreeList: (actions, { payload }) => {
			actions.orgTreeList = payload
		},
		setCustomerList: (actions, { payload }) => {
			actions.customerList = payload
		},
		setAddress: (actions, { payload }) => {
			actions.administrativeCode = payload
		}
	}
})

// 导出加减的方法
export const {
	setHashId,
	setLayoutsLoading,
	setMenus,
	setRoutes,
	setBtnGatherer,
	setUser,
	setToken,
	setMenuStatus,
	setCorporationTreeList,
	setOrgTreeList,
	setCustomerList,
	setAddress
} = counterSlice.actions

// 默认导出
export default counterSlice.reducer
