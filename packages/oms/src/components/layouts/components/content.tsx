import useLocation from '@/hooks/use-location'
import React, { useState, useEffect, lazy, useRef } from '@shared/deps/react'

import { stripAdminPath } from '@/const'
import Suspense from '@/components/suspense'
import ScrollBar from '@/components/scroll-bar'
import style from '@/components/layouts/style.module.scss'

type FCP = {
	path: string
}

const Errors = lazy(() => import('@/views/error'))

// 引用所有组件
const modules = import.meta.glob('@/views/**/index.tsx')

const Index = React.forwardRef<HTMLDivElement, Partial<FCP>>(({ path }, ref) => {
	const scrollRef = ref === null || typeof ref === 'function' ? useRef<HTMLDivElement>(null) : ref
	const { pathname, state: HistoryState } = useLocation()
	const [views, setViews] = useState(<Errors />)

	const setAnimation = () => {
		const view = scrollRef?.current
		const relativePath = stripAdminPath(path ?? '')
		const pathlist: string[] = Array.from({ length: relativePath.split('/').length ?? 0 }, (_, index) => {
			const paths = relativePath
				.split('/')
				.filter(Boolean)
				.map((str, i) => (i && index === i ? '$$$' : str))
				.join('/')
			return `/src/views/${paths}/index.tsx`
		})
		const matchedKey = pathlist.find(key => key in modules) as string
		const views = modules[matchedKey]
		const Components = views ? lazy(views as any) : Errors
		view?.animate(
			{ transform: 'translateX(-20px)', opacity: 0 },
			{ duration: 200, fill: 'forwards' }
		).finished.then(() => {
			view.animate(
				{ transform: 'translateX(30px)', opacity: 0 },
				{ duration: 0, fill: 'forwards' }
			).finished.then(() => {
				view.animate(
					{ transform: 'translateX(0)', opacity: 1 },
					{ delay: 100, duration: 300, fill: 'forwards' }
				)
				setViews(<Components {...HistoryState} />)
			})
		})
	}

	useEffect(setAnimation, [pathname])

	return (
		<div className={style.content}>
			<ScrollBar ref={scrollRef} className={style.scroll} innerClassName={style.scroll_inner}>
				<Suspense>{views}</Suspense>
			</ScrollBar>
		</div>
	)
})

export default React.memo(Index)
