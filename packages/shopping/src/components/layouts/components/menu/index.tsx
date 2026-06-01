import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useContext, useEffect, useRef } from '@shared/deps/react'
import { storageKey } from '@/const'

import { useSelector } from 'react-redux'
import { Button, Menu, MenuProps } from '@shared/deps/antd'
import { MenuUnfoldOutlined, MenuFoldOutlined } from '@ant-design/icons'
import type { CounterState } from '@/store/features/counter'
import { useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { MainContext } from '../..'
import style from './style.module.scss'

interface State {
	openKeys: string[]
	selectedKeys: string[]
	menu: MenuProps['items']
}

const Index: React.FC = () => {
	const navigate = useNavigate()
	const menuRef = useRef<HTMLDivElement>(null)
	const scrollRef = useRef<HTMLDivElement>(null)
	const { pathname } = useLocation()
	const { menus } = useSelector((store: { counter: CounterState }) => store.counter)
	const { submenu } = useContext(MainContext)
	const [foldMenu, setFoldMenu] = useLocalStorageState<boolean>(storageKey('shopping-fold-menu'), {
		defaultValue: false
	})
	const [state, setState] = useSetState<State>({
		openKeys: [],
		selectedKeys: [],
		menu: []
	})

	// 监听菜单点击
	const onMenuClick: MenuProps['onClick'] = ({ key, keyPath }) => {
		navigate(key, { state: submenu?.find(e => e.path === key)?.state })
		// keyPath: [当前项, 父级 submenu, ...]，openKeys 需保留全部父级以避免嵌套菜单折叠再展开
		setState({ openKeys: keyPath.slice(1), selectedKeys: keyPath })
	}

	// 监听菜单展开关闭
	const onOpenChange: MenuProps['onOpenChange'] = openKeys => {
		setState({ openKeys })
	}

	// 菜单展开或收起
	const setInlineCollapseds = () => {
		if (foldMenu) {
			setState({ openKeys: [pathname.replace(/(\/[a-z-]+)(\/.*)/, '$1')] })
		}
		setFoldMenu(!foldMenu)
	}

	// 修改选中项
	const getDefaultSelectedKeys = (path: string) => {
		const flatten: (list: CounterState['menus']) => string[] = (list: CounterState['menus']) => {
			return list.reduce((result: string[], item) => {
				const str = (Array.isArray(item.children) ? flatten(item.children) : item.key) as ConcatArray<string>
				return result.concat(str)
			}, [])
		}
		const _path = flatten(menus).find(e => e === path)
		if (_path) {
			const selectedKeys: string[] = []
			const getSelectedKeys = (path: string) => {
				selectedKeys.push(path)
				if (path.split('/').length > 2) {
					getSelectedKeys(path.replace(/\/[a-z-]+$/, ''))
				} else {
					setState({
						openKeys: foldMenu ? [] : selectedKeys.slice(1),
						selectedKeys
					})
				}
			}
			getSelectedKeys(path)
		} else if (path) {
			getDefaultSelectedKeys(path.replace(/\/[a-z-]+$/, ''))
		}
	}

	const setSelectCenter = () => {
		const scroll = scrollRef.current
		const selected = document.querySelector('.ant-menu-item-selected') as HTMLDivElement
		if (scroll && selected) {
			const offsetTop = selected.offsetTop
			const offsetHeight = selected.offsetHeight
			const scrollTop = scroll.scrollTop
			const clientHeight = scroll.clientHeight
			const scrollHeight = scroll.scrollHeight
			const offsetBottom = offsetTop + offsetHeight
			if (offsetTop < scrollTop || offsetBottom > scrollTop + clientHeight) {
				const scrollTo = offsetTop - (clientHeight - offsetHeight) / 2
				const maxScrollTop = scrollHeight - clientHeight
				const time = setTimeout(() => {
					scroll.style.removeProperty('scroll-behavior')
					clearTimeout(time)
				}, 1000)
				scroll.style.setProperty('scroll-behavior', 'smooth')
				scroll.scrollTo({ top: Math.min(Math.max(scrollTo, 0), maxScrollTop) })
			}
		}
	}

	// 等待菜单数据处理完成后执行
	useEffect(() => {
		const relativePath = pathname
		if (relativePath !== '/') {
			getDefaultSelectedKeys(relativePath)
			// 等待二级菜单打开后动画结束再计算（否则可能存在误差）
			setTimeout(() => {
				setSelectCenter()
			}, 300)
		}
	}, [state.menu, pathname])

	useEffect(() => {
		if (menus) {
			const menu = []
			// for (let { iconSrc, ...item } of menus) {
			// 	const Icons = ({ src }: { src: string }) => {
			// 		const iconRef = useRef<HTMLSpanElement>(null)
			// 		useEffect(() => {
			// 			if (src) {
			// 				const xhlr = new XMLHttpRequest()
			// 				xhlr.open('get', src, true)
			// 				xhlr.onreadystatechange = () => {
			// 					const svgXML = xhlr.responseXML
			// 					if (xhlr.readyState === 4 && iconRef.current && svgXML) {
			// 						svgXML.documentElement.setAttribute('fill', 'currentColor')
			// 						svgXML.documentElement.setAttribute('width', '1em')
			// 						svgXML.documentElement.setAttribute('height', '1em')
			// 						iconRef.current.innerHTML = xssReplace(
			// 							svgXML.documentElement.outerHTML.replace(
			// 								/ fill="#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})"/g,
			// 								''
			// 							)
			// 						)
			// 					}
			// 				}
			// 				xhlr.send()
			// 			}
			// 		}, [])
			// 		return <span ref={iconRef} className="anticon anticon-calendar ant-menu-item-icon" />
			// 	}
			// 	// 临时处理菜单显示过滤浏览采购
			// 	if (item.key === '/browser') continue
			// 	menu.push({
			// 		...item,
			// 		icon: <Icons src={iconSrc || ''} />
			// 	})
			// }
			// setState({ menu })
			for (let { iconSrc, selectedIcon, ...item } of menus) {
				menu.push({
					...item,
					icon: (
						<span className="menu-icon">
							<img src={iconSrc} />
							<img className="selected-icon" loading="lazy" src={selectedIcon} />
						</span>
					)
				})
			}
			setState({ menu })
		}
	}, [])

	useEffect(() => {
		const main = menuRef.current?.parentNode as HTMLElement | null
		main?.style.setProperty('--menu-width', foldMenu ? '80px' : '180px')
	}, [foldMenu])

	return (
		<section ref={menuRef} className={style.menu}>
			<div ref={scrollRef} className={style.scroll}>
				<Menu
					openKeys={state.openKeys}
					selectedKeys={state.selectedKeys}
					mode="inline"
					inlineCollapsed={foldMenu}
					items={state.menu}
					onClick={onMenuClick}
					onOpenChange={onOpenChange}
				/>
			</div>
			<Button className="inline-collapsed-btn" onClick={setInlineCollapseds}>
				{foldMenu ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
				<span className="text" style={foldMenu ? { width: 0, opacity: 0 } : {}}>
					折叠菜单
				</span>
			</Button>
		</section>
	)
}

export default Index
