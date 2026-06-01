import React, { useContext, useEffect, useMemo, useRef } from '@shared/deps/react'
import { useLocalStorageState, useSize } from '@shared/deps/ahooks'
import { RouterContext } from '@/router'
import { FCP, MainContextProps, SubmenuProps } from './interface'
import Header from './components/header'
import Menu from './components/menu'
import SubMenu from './components/sub-menu'
import Breadcrumb from './components/breadcrumb'
import Content from './components/content'
import style from './style.module.scss'
import { storageKey } from '@/const'
import _ from '@shared/deps/lodash'

const MainContext = React.createContext<Partial<MainContextProps>>({})

const Index: React.FC<Partial<FCP>> = props => {
	const scrollRef = useRef<HTMLDivElement>(null)
	const routerContextValue = useContext(RouterContext) ?? {}
	const [submenu, setSubmenu] = useLocalStorageState<SubmenuProps[]>(storageKey('shopping-sub-menu'), { defaultValue: [] })

	const scrollSize = useSize(scrollRef.current?.firstChild as HTMLElement | null)

	const MainContextValue: Partial<MainContextProps> = useMemo(() => {
		return {
			...routerContextValue,
			path: props.path,
			scrollSize,
			submenu,
			setSubmenu
		}
	}, [routerContextValue, submenu, scrollSize])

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
			<Header className={style.header} />
			<main className={style.main}>
				<Menu />
				<section className={style.layout}>
					<SubMenu />
					<Breadcrumb />
					<Content ref={scrollRef} path={props.path} />
				</section>
			</main>
		</MainContext.Provider>
	)
}

export { MainContext }

export default Index
