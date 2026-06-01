import useLocation from '@/hooks/use-location'
import React, { useState, useEffect, lazy, useRef } from '@shared/deps/react'

import { FCP } from './interface'
import { Error, modules } from './config'
import { stripPath } from '@/const'
import ScrollBar from '@/components/scroll-bar'
import Suspense from '@/components/suspense'
import style from './style.module.scss'

const Index = React.forwardRef<HTMLDivElement, Partial<FCP>>((props, ref) => {
	const { path } = props
	const scrollRef = ref === null || typeof ref === 'function' ? useRef<HTMLDivElement>(null) : ref
	const { pathname } = useLocation()
	const [views, setViews] = useState(<Error />)

	const setAnimation = () => {
		const view = scrollRef?.current
		const relativePath = stripPath(path ?? '')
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
		const Components = views ? lazy(views as any) : Error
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
				setViews(<Components />)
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

export { modules }

export default React.memo(Index)
