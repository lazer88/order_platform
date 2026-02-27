import { createContext, lazy } from '@shared/deps/react'
import { RouterContextProps, RoutesProps } from './interface'
const { VITE_APP_ENV } = import.meta.env
const files = import.meta.glob('../assets/images/favicon/*', { eager: true })
const favicon: string = (files?.[`../assets/images/favicon/${VITE_APP_ENV}.png`] as { default: string })?.default
const UrlHandler = lazy(() => import('@/views/url-handler'))

const BASIC_FUNCTIONS_ROUTES = [
	{
		menuName: '个人中心',
		code: 'personal',
		type: 3,
		newPage: true
	},
	{
		menuName: '文件助手',
		code: 'file-assistant',
		type: 3,
		newPage: true
	},
	{
		menuName: '消息/公告',
		code: 'notice',
		type: 3,
		newPage: true,
		children: [
			{
				menuName: '查看',
				code: 'view',
				type: 3,
				newPage: true
			}
		]
	}
]

const RouterContext = createContext<Partial<RouterContextProps>>({})

export { favicon, UrlHandler, BASIC_FUNCTIONS_ROUTES, RouterContext }
