import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useContext, useEffect, useRef } from '@shared/deps/react'

import { useSelector } from 'react-redux'
import { Button, Menu, MenuProps } from '@shared/deps/antd'
import { MenuUnfoldOutlined, MenuFoldOutlined } from '@ant-design/icons'
import type { CounterState } from '@/store/features/counter'
import { useSetState } from '@shared/deps/ahooks'
import ScrollBar from '@/components/scroll-bar'
import style from '@/components/layouts/style.module.scss'
import { MainContext } from '..'

type FCP = {
	inlineCollapsed?: boolean
	setInlineCollapsed: (e: boolean) => void
}

type State = {
	openKeys: string[]
	selectedKeys: string[]
	menu: MenuProps['items']
}

const Index: React.FC<FCP> = props => {
	const navigate = useNavigate()
	const scrollRef = useRef<HTMLDivElement>(null)
	const { pathname } = useLocation()
	const { menus } = useSelector((store: { counter: CounterState }) => store.counter)
	const { submenu } = useContext(MainContext)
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
	const setInlineCollapsed = () => {
		if (props.inlineCollapsed) {
			setState({ openKeys: [pathname.replace(/(\/[a-z-]+)(\/.*)/, '$1')] })
		}
		props.setInlineCollapsed(!props.inlineCollapsed)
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
						openKeys: props.inlineCollapsed ? [] : selectedKeys.slice(1),
						selectedKeys
					})
				}
			}
			getSelectedKeys(path)
		} else {
			path = path.replace(/\/[a-z-]+$/, '')
			path && getDefaultSelectedKeys(path)
		}
	}

	const setSelectCenter = () => {
		const scroll = scrollRef.current?.firstChild as HTMLDivElement | null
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
		getDefaultSelectedKeys(pathname)
		// 等待耳机菜单打开后动画结束再计算（否则可能存在误差）
		setTimeout(() => {
			setSelectCenter()
		}, 300)
	}, [state.menu, pathname])

	useEffect(() => {
		if (menus) {
			const menu = []
			// for (let { iconSrc, ...item } of menus) {
			// 	if (iconSrc) {
			// 		item.icon = <Icons src={iconSrc || ''} />
			// 	}
			// 	menu.push(item)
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

	return (
		<section className={style.menu} style={{ minWidth: props.inlineCollapsed ? 80 : 180 }}>
			<ScrollBar ref={scrollRef} style={{ height: 'calc(100% - 32px)' }}>
				<Menu
					openKeys={state.openKeys}
					selectedKeys={state.selectedKeys}
					mode="inline"
					inlineCollapsed={props.inlineCollapsed}
					items={state.menu}
					onClick={onMenuClick}
					onOpenChange={onOpenChange}
				/>
			</ScrollBar>
			<Button className="inline-collapsed-btn" onClick={setInlineCollapsed}>
				{props.inlineCollapsed ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
				<span className="text" style={props.inlineCollapsed ? { width: 0, opacity: 0 } : undefined}>
					折叠菜单
				</span>
			</Button>
		</section>
	)
}

export default React.memo(Index)
