import { ComponentType, lazy } from '@shared/deps/react'
import { toPath } from '@/const'
import { modules } from '@/components/layouts/components/content'
import Suspense from '@/components/suspense'
import Layouts from '@/components/layouts'

const { VITE_APP_ENV } = import.meta.env
const files = import.meta.glob('../assets/images/favicon/*', { eager: true, import: 'default' })
const favicon: string = files?.[`../assets/images/favicon/${VITE_APP_ENV}.png`] as string
enum LAYOUT {
	SINGLE = 'single',
	PUBLIC = 'public'
}
// 基础路由
const list: Partial<{ path: string; src: string; layout: LAYOUT }>[] = [
	{ path: '', src: 'home' },
	{ path: 'home' },
	{ path: '*', src: 'error' },
	{ path: 'login' },
	{ path: 'detail' },
	{ path: 'shopping-cart' },
	{ path: 'purchase-list' },
	{ path: 'finance/cash-desk' },
	{ path: 'finance/cash-desk/pay-result' },
	{ path: 'url-handler' } // url重定向、将search参数转state
]

const Errors = lazy(() => import('@/views/error'))
const basicsRoutes: Partial<{ path: string; element: JSX.Element }>[] = list.map(item => {
	const { path, src = path, layout = LAYOUT.SINGLE } = item
	if (layout === LAYOUT.PUBLIC) {
		return {
			path,
			element: <Layouts path={path} />
		}
	}
	const views = modules[`/src/views/${src}/index.tsx`]
	const Components = views ? lazy(views as () => Promise<{ default: ComponentType<any> }>) : Errors
	return {
		path: toPath(`/${path}`),
		element: (
			<Suspense>
				<Components path={path} />
			</Suspense>
		)
	}
})

//  crm项目详情跳转咨询单路径  1 - 技术咨询，2 - 货期咨询，3 - 价格咨询，4 - 暖通设计方案咨询
const toConsultUrl: Record<string, string> = {
	'1': toPath('/consult/consult-technology'),
	'2': toPath('/consult/consult-order'),
	'3': toPath('/consult/consult-order')
}

export { favicon, basicsRoutes, toConsultUrl }
