import Link from '@/components/link'
import useLocation from '@/hooks/use-location'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'

import { Breadcrumb } from '@shared/deps/antd'
import { StoreState } from '@/store'
import ReactBus from '@/utils/react-bus'
import { useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'
import { storageKey, stripPath } from '@/const'
import style from './style.module.scss'

interface BreadcrumbItem {
	title: string | JSX.Element
}

const Index: React.FC = () => {
	const navRef = useRef<HTMLDivElement>(null)
	const { pathname } = useLocation()
	const { routes } = useSelector((store: StoreState) => store.counter)
	const [items, setList] = useState<Partial<BreadcrumbItem>[]>([])
	const [subMenu] = useLocalStorageState<Partial<{ path: string; state: any }>[]>(storageKey('shopping-sub-menu'))

	const buildList = useMemoizedFn((): Partial<BreadcrumbItem>[] => {
		const breadcrumb = routes.find(e => stripPath(e.path) === pathname)?.label.split('-') ?? []
		const paths = pathname.split('/').filter(Boolean)
		return breadcrumb.map((label, index) => {
			const cureentPath = `/${paths.slice(0, index + 1).join('/')}`
			const isCurrent = cureentPath === pathname
			const isRoutes = routes.some(item => stripPath(item.path) === cureentPath)
			const { state: cureentState } = subMenu?.find(item => item.path === cureentPath) ?? {}
			return {
				title: isRoutes && !isCurrent ? (
					<Link to={cureentPath} state={cureentState}>
						{label}
					</Link>
				) : (
					label
				)
			}
		})
	})

	const onUpdate = useMemoizedFn(() => {
		return new Promise<Partial<BreadcrumbItem>[]>((resolve) => {
			const list = buildList()
			const node = navRef.current
			if (!node) {
				resolve(list)
				return
			}
			node.animate(
				{ transform: ['translateX(0)', 'translateX(-10px)'], opacity: [1, 0] },
				{ duration: 300, easing: 'ease-in-out' }
			).finished.then(() => {
				node.animate(
					{ transform: ['translateX(10px)', 'translateX(0)'], opacity: [0, 1] },
					{ duration: 300, easing: 'ease-in-out' }
				)
				resolve(list)
			}).catch(() => resolve(list))
		})
	})

	const onUpdateLabel = useMemoizedFn(() => {
		onUpdate().then(list => {
			setList(list)
		})
	})

	const init = useMemoizedFn(() => {
		ReactBus.$on('setBreadcrumbLabel', (title: string) => {
			onUpdate().then(list => {
				setList([...list, { title }])
			})
		})
	})

	useEffect(onUpdateLabel, [pathname, routes])
	useEffect(init, [])

	return (
		<div ref={navRef} className={style.breadcrumb}>
			<Breadcrumb items={items}>
			</Breadcrumb>
		</div>
	)
}

export default Index
