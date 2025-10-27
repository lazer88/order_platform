import { ComponentType, lazy } from '@shared/deps/react'
import { modules } from '@/components/layouts/components/content'
import Suspense from '@/components/suspense'

const { VITE_APP_ENV } = import.meta.env
const files = import.meta.glob('../assets/images/favicon/*', { eager: true, import: 'default' })
const favicon: string = files?.[`../assets/images/favicon/${VITE_APP_ENV}.png`] as string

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
	'url-handler',
	'file-assistant' // url重定向、将search参数转state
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

export { favicon, basicsRoutes, toConsultUrl }
