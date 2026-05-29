import React, { createContext, useContext, useEffect, useMemo, useRef } from '@shared/deps/react'
import { useLocalStorageState, useSize } from '@shared/deps/ahooks'
import type { Routes } from '@/router'
import { RouterContext } from '@/router'
import { MainContextProps, SubmenuProps } from './interface'
import Header from './components/header'
import Menu from './components/menu'
import SubMenu from './components/sub-menu'
import Breadcrumb from './components/breadcrumb'
import Content from './components/content'
import Notice from './components/notice'
import style from './style.module.scss'
import { cx } from '@shared/deps'
import { storageKey } from '@/const'
import _ from '@shared/deps/lodash'

type FCP = {
	path: string
	setRoutes: (menu: Routes[]) => void
}

const MainContext = createContext<Partial<MainContextProps>>({})

const Index: React.FC<Partial<FCP>> = props => {
	const scrollRef = useRef<HTMLDivElement>(null)
	const RouterContextValue = useContext(RouterContext) ?? {}
	const [inlineCollapsed, setInlineCollapsed] = useLocalStorageState<boolean>(storageKey('oms-inline-collapsed'), {
		defaultValue: false
	})
	const [submenu, setSubmenu] = useLocalStorageState<SubmenuProps[]>(storageKey('oms-sub-menu'), { defaultValue: [] })

	const scrollSize = useSize(scrollRef.current?.firstChild as HTMLElement | null)

	const MainContextValue: Partial<MainContextProps> = useMemo(() => {
		return {
			...RouterContextValue,
			path: props.path,
			scrollSize,
			submenu,
			setSubmenu: setSubmenu as any
		}
	}, [RouterContextValue, submenu, scrollSize])

	const init = () => {
		const scroll = scrollRef.current as HTMLElement | null
		const { width = 0, height = 0 } = scrollSize ?? scroll?.getBoundingClientRect() ?? {}
		scroll?.style.setProperty('--content-scroll-width', `${width}px`)
		scroll?.style.setProperty('--content-scroll-height', `${height}px`)
	}

	const debouncedInit = useMemo(() => _.debounce(init, 300), [init])

	useEffect(debouncedInit, [scrollSize])

	useEffect(() => {
		return () => {
			debouncedInit.cancel()
		}
	}, [])

	return (
		<MainContext.Provider value={MainContextValue}>
			<Header setRoutes={props?.setRoutes} />
			<main className={style.main}>
				<Menu inlineCollapsed={inlineCollapsed} setInlineCollapsed={setInlineCollapsed} />
				<section className={cx(style.layout, { [style.menu_hide]: inlineCollapsed })}>
					<SubMenu />
					<Breadcrumb />
					<Content ref={scrollRef} path={props.path} />
				</section>
			</main>
			<Notice />
		</MainContext.Provider>
	)
}

export type { MainContextProps }

export { MainContext }

export default React.memo(Index)
