import { ComponentType, lazy } from '@shared/deps/react'
import { modules } from '@/components/layouts/components/content'
import Suspense from '@/components/suspense'
// import icon_1 from '@/assets/images/icons/menu/icon-1.svg'
// import icon_2 from '@/assets/images/icons/menu/icon-2.svg'
import icon_3 from '@/assets/images/icons/menu/icon-3.svg'
import icon_3_unselect from '@/assets/images/icons/menu/icon-3-unselect.svg'
import icon_4 from '@/assets/images/icons/menu/icon-4.svg'
import icon_4_unselect from '@/assets/images/icons/menu/icon-4-unselect.svg'
import icon_6 from '@/assets/images/icons/menu/icon-6.svg'
import icon_6_unselect from '@/assets/images/icons/menu/icon-6-unselect.svg'
import menu from '@/components/layouts/components/menu'

const { VITE_APP_ENV } = import.meta.env
const files = import.meta.glob('../assets/images/favicon/*', { eager: true, import: 'default' })
const favicon: string = files?.[`../assets/images/favicon/${VITE_APP_ENV}.png`] as string

// 静态菜单
const stillnessMenus = [
	{
		menuName: '订单中心',
		code: 'order-center',
		type: 1,
		icon: icon_3_unselect,
		selectedIcon: icon_3,
		children: [
			{
				menuName: '我的订单',
				code: 'order',
				type: 1,
				children: [
					{
						menuName: '订单详情',
						code: 'detail',
						type: 3,
						newPage: true
					},
					{
						menuName: '订单审批',
						code: 'approve',
						type: 3,
						newPage: true
					},
					{
						menuName: '订单创建',
						code: 'create',
						type: 3,
						newPage: true
					},
					{
						menuName: '订单修改',
						code: 'edit',
						type: 3,
						newPage: true
					},
					{
						menuName: '订单提交',
						code: 'submit',
						type: 3,
						newPage: true
					}
				]
			},
			{
				menuName: '订单跟踪表',
				code: 'order-tracking',
				type: 1
			}
		]
	},
	{
		menuName: '发货中心',
		code: 'send-out-goods',
		type: 1,
		icon: icon_4_unselect,
		selectedIcon: icon_4,
		children: [
			{
				menuName: '我的发货单',
				code: 'send-order',
				type: 1,
				children: [
					{
						menuName: '创建发货单',
						code: 'add',
						type: 3,
						newPage: true,
						children: [
							{
								menuName: '创建发货单成功',
								code: 'success',
								type: 3,
								newPage: true
							}
						]
					},
					{
						menuName: '编辑发货单',
						code: 'edit',
						type: 3,
						newPage: true
					},
					{
						menuName: '发货单详情',
						code: 'detail',
						type: 3,
						newPage: true
					},
					{
						menuName: '提交改发申请',
						code: 'change-shipping-info',
						type: 3,
						newPage: true
					}
				]
			},
			{
				menuName: '发货跟踪表',
				code: 'shipment-tracking',
				type: 1
			},
			{
				menuName: '改发申请表',
				code: 'redelivery-application',
				type: 1,
				children: [
					{
						menuName: '查看',
						code: 'see',
						type: 3,
						newPage: true
					},
					{
						menuName: '审批',
						code: 'approval',
						type: 3,
						newPage: true
					},
					{
						menuName: '修改',
						code: 'update',
						type: 3,
						newPage: true
					}
				]
			}
		]
	}
]

// 基础路由
const list = [
	{ path: '', src: 'home' },
	{ path: '*', src: 'error' },
	'login',
	'detail',
	'shopping-cart',
	'purchase-list',
	'finance/cash-desk',
	'finance/cash-desk/pay-result',
	'url-handler' // url重定向、将search参数转state
]

const Errors = lazy(() => import('@/views/error'))
const basicsRoutes: Partial<{ path: string; element: JSX.Element }>[] = list.map(e => {
    const { path, src } = e instanceof Object ? e : { path: e, src: e }
	const views = modules[`/src/views/${src}/index.tsx`]
	const Components = views ? lazy(views as () => Promise<{ default: ComponentType<any> }>) : Errors
	return {
		path: `/${path}`,
		element: (
			<Suspense>
				<Components path={path} />
			</Suspense>
		)
	}
})

//  crm项目详情跳转咨询单路径  1 - 技术咨询，2 - 货期咨询，3 - 价格咨询，4 - 暖通设计方案咨询
const toConsultUrl: Record<string, string> = {
	'1': '/consult/consult-technology',
	'2': '/consult/consult-order',
	'3': '/consult/consult-order'
}

export { favicon, stillnessMenus, basicsRoutes, toConsultUrl }
