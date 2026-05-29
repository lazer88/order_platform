import { useEffect, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'
import { Breadcrumb } from '@shared/deps/antd'
import { StoreState } from '@/store'
import ReactBus from '@/utils/react-bus'
import { useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'
import { storageKey } from '@/const'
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

	const onUpdate = useMemoizedFn(() => {
		return new Promise<Partial<BreadcrumbItem>[]>(resolve => {
			const node = navRef.current
			if (node) {
				node.animate(
					{ transform: ['translateX(0)', 'translateX(-10px)'], opacity: [1, 0] },
					{ duration: 300, easing: 'ease-in-out' }
				).finished.then(() => {
					const breadcrumb = routes.find(e => e.path === pathname)?.label.split('-') ?? []
					const paths = pathname.split('/').filter(Boolean)
					const list = breadcrumb.map((label, index) => {
						const cureentPath = `/${paths.slice(0, index + 1).join('/')}`
						const isRoutes = routes.some(item => {
							return item.path === cureentPath
						})
						const { state: cureentState } = subMenu?.find(item => item.path === cureentPath) ?? {}
						return {
							title: isRoutes ? (
								<Link to={cureentPath} state={cureentState}>
									{label}
								</Link>
							) : (
								label
							)
						}
					})
					node.animate(
						{ transform: ['translateX(10px)', 'translateX(0)'], opacity: [0, 1] },
						{ duration: 300, easing: 'ease-in-out' }
					)
					resolve(list)
				})
			}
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

	useEffect(onUpdateLabel, [pathname])
	useEffect(init, [])

	return (
		<div ref={navRef} className={style.breadcrumb}>
			<Breadcrumb items={items}>
			</Breadcrumb>
		</div>
	)
}

export default Index
