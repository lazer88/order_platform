import { OriginalMenus, StandardMenu, StandardMenus } from './interface'
import { BASIC_FUNCTIONS_ROUTES } from './config'
import { message } from '@shared/deps/antd'
import { setLayoutsLoading, setMenus, setBtnGatherer, setRoutes } from '@/store/features/counter'
import { getMenus } from '@/api/login'
import { RoutesProps } from './interface'
import store from '@/store'

const dispatch = store.dispatch

// 菜单数据处理
const menuHandle = (list?: Partial<OriginalMenus>[]) => {
	const btnGatherer: Record<string, Partial<{ name: string; type: number }>> = {}
	const allRoutes: Partial<RoutesProps>[] = []
    const recursion: (list?: Partial<OriginalMenus>[], parentPath?: string, parentName?: string) => StandardMenus = (
		list,
		parentPath,
		parentName
	) => {
        return list?.reduce<StandardMenus>((arr, item) => {
		const { code, menuName, type, newPage, icon, selectedIcon, children } = item
		const path = code?.replace(/-$/, '')
		const key = parentPath ? `${parentPath}/${path}` : `/${path}`
		const label = parentName ? `${parentName}-${menuName}` : menuName
		// 路由
		if ((type === 1 && !children?.find(ci => ci.type === 1)) || (type === 3 && newPage)) {
			allRoutes.push({
				path: key,
				label,
				type
			})
		}
		// 页签&按钮查看权限
		if ([2, 3].includes(type ?? 0)) {
			btnGatherer[key] = { name: menuName, type }
		}
		// 子菜单递归
		const currentChildren = recursion(children, key, label)
		// 菜单
		if (type === 1) {
			const item: Partial<StandardMenu> = {
				key,
				label: menuName,
				children: currentChildren?.length ? currentChildren : void 0
			}
			// 仅一级菜单存在icon
			if (parentPath === void 0) {
				item.iconSrc = icon
				item.selectedIcon = selectedIcon
			}
			if (!arr?.some(item => item?.key === key)) {
				arr?.push(item)
			}
		}
		return arr
	}, [])
    }
    const menu = recursion(list)
	return {
        allRoutes, menu, btnGatherer
    }
}

// 获取动态路由
const getDynamicRoutes = () => {
	return new Promise<Partial<RoutesProps>[]>((resolve, reject) => {
		dispatch(setLayoutsLoading(true))
		getMenus()
			.then(({ data }) => {
				if (data.length) {
					const { allRoutes, menu, btnGatherer } = menuHandle([...data, ...BASIC_FUNCTIONS_ROUTES])
					dispatch(setMenus(menu))
					dispatch(setRoutes(allRoutes))
					dispatch(setBtnGatherer(btnGatherer))
					dispatch(setLayoutsLoading(false))
					resolve(allRoutes)
				} else {
					message.error('未授权菜单、请联系管理员！')
					reject()
				}
			})
			.catch(err => {
				reject(err)
			}) as {}
	})
}

export { menuHandle, getDynamicRoutes }
