import Link from '@/components/link'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath, storageKey } from '@/const'
import { useSelector } from 'react-redux'

import { useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'
import { Breadcrumb } from '@shared/deps/antd'
import { StoreState } from '@/store'
import ReactBus from '@/utils/react-bus'
import style from '@/components/layouts/style.module.scss'

interface BreadcrumbItem {
	title: string | JSX.Element
}

const Index: React.FC = () => {
	const { pathname } = useLocation()
	const { routes } = useSelector((store: StoreState) => store.counter)
	const [subMenu] = useLocalStorageState<Partial<{ path: string; state: any }>[]>(storageKey('oms-sub-menu'))
	const [items, setList] = useState<Partial<BreadcrumbItem>[]>([])
	const onUpdate = useMemoizedFn(() => {
		return new Promise<Partial<BreadcrumbItem>[]>(resolve => {
			const breadcrumb = routes.find(({ path }) => path === pathname)?.label.split('-') ?? []
			const paths = pathname.split('/').filter(Boolean)
			const list = breadcrumb.map((label, index) => {
				const cureentPath = `/${paths.slice(0, index + 1).join('/')}`
				const isCurrent = cureentPath === pathname
				const isRoutes = routes.some(item => {
					return item.path === cureentPath
				})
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
			resolve(list)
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
		<div className={style.breadcrumb}>
			<Breadcrumb items={items}></Breadcrumb>
		</div>
	)
}

export default React.memo(Index)
