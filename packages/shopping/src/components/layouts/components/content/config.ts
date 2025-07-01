import { createContext, lazy } from 'react'
import _ from 'lodash'
import { ContentContextProps } from './interface'

const Error = lazy(() => import('@/views/error'))

const ContentContext = createContext<Partial<ContentContextProps>>({})

// 引用所有组件
const modules = _.assign(
	import.meta.glob('@/views/*/index.tsx'),
	import.meta.glob('@/views/*/*/index.tsx'),
	import.meta.glob('@/views/*/*/*/index.tsx'),
	import.meta.glob('@/views/*/*/*/*/index.tsx')
)

export { Error, ContentContext, modules }
