import { getMenus } from '@/api/login'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { RoutesProps, StandardMenu } from './interface'
import { dispatch } from '@/store'
import { setMenus, setBtnGatherer, setRoutes, setShoppingCartNum } from '@/store/features/counter'
import { OriginalMenus, StandardMenus } from './interface'
import { getCateNum } from '@/api/shopping-cart'
import { DictHandler } from '@/utils'

// 菜单数据处理
const menuHandle = (list?: Partial<OriginalMenus>[]) => {
	const allRoutes: Partial<RoutesProps>[] = []
	const btnGatherer: Record<string, Partial<{ name: string; type: number }>> = {}
	const recursion: (list?: Partial<OriginalMenus>[], parentPath?: string, parentName?: string) => StandardMenus = (
		list,
		parentPath,
		parentName
	) => {
		return list?.reduce<StandardMenus>((arr, item) => {
			const { code, menuName, type, children, newPage, icon, selectedIcon } = item
			const targetKey = code?.replace(/-$/, '')
			const path = parentPath ? `${parentPath}/${targetKey}` : `/${targetKey}`
			const label = parentName ? `${parentName}-${menuName}` : menuName
			// 路由
			if ((type === 1 && !children?.find(e => e.type === 1)) || (type === 3 && newPage)) {
				allRoutes.push({
					path: toPath(path),
					label,
					type
				})
			}
			// 页签&按钮查看权限
			if ([2, 3].includes(type ?? 0)) {
				btnGatherer[path] = {
					name: menuName,
					type
				}
			}
			// 子菜单递归
			let childrens = recursion(children, path, label)
			// 菜单
			if (type === 1 && code !== 'home' && !arr?.some(item => item?.key === path)) {
				// 仅一级菜单存在icon
				const item: Partial<StandardMenu> = {
					key: path,
					label: menuName,
					children: childrens?.length ? childrens : void 0
				}
				if (parentPath === void 0) {
					item.iconSrc = icon
					item.selectedIcon = selectedIcon
				}
				arr?.push(item)
			}
			return arr
		}, [])
	}
	const menu = recursion(list)

	return {
		allRoutes: [
			...allRoutes,
			{ path: toPath('/file-assistant'), label: '文件助手', type: 1 },
			{ path: toPath('/notice'), label: '消息/公告', type: 1 },
			{ path: toPath('/notice/view'), label: '公告详情', type: 1 }
		],
		menu,
		btnGatherer
	}
}

// 审批中心增加动态路由
const getApprovalRoutes = async (list: Partial<OriginalMenus>[]) => {
	if (list?.some(item => item.code === 'approval')) {
		const approval_business = await DictHandler('approval_business_order_client')
		return list.map(item => {
			if (item.code === 'approval') {
				item.children =
					approval_business?.reduce<Partial<OriginalMenus>[]>((arr, item) => {
						const { label, value } = item
						const path = value?.replace(/_/g, '-')
						arr.push(
							{
								menuName: `${label}-审批`,
								code: `${path}/view`,
								type: 3,
								newPage: true
							},
							{
								menuName: `${label}-修改`,
								code: `${path}/update`,
								type: 3,
								newPage: true
							}
						)
						return arr
					}, []) ?? []
			}
			return item
		})
	}
	return list
}

const DynamicRoutes = () => {
	return new Promise<Partial<RoutesProps>[]>((resolve, reject) => {
		getMenus()
			.then(({ data }) => {
				// getApprovalRoutes(data).then(list => {
				const { allRoutes, menu, btnGatherer } = menuHandle(data)
				// 获取购物车数量
				getCateNum()
					.then(({ data }) => {
						dispatch(setMenus(menu))
						dispatch(setRoutes(allRoutes))
						dispatch(setBtnGatherer(btnGatherer))
						resolve(allRoutes)
						dispatch(setShoppingCartNum(data.total))
					})
					.catch(err => reject(err))
				// })
			})
			.catch(err => {
				reject(err)
			})
	})
}

export default DynamicRoutes
