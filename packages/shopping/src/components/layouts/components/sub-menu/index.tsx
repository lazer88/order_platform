import Link from '@/components/link'
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useCallback, useRef, useContext } from '@shared/deps/react'
import { stripPath } from '@/const'
import { useSelector } from 'react-redux'
import { useUpdateEffect, useBoolean } from '@shared/deps/ahooks'
import { DndProvider } from '@shared/deps/react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Dropdown, MenuProps } from '@shared/deps/antd'
import { DoubleLeftOutlined, DoubleRightOutlined, EllipsisOutlined, CloseOutlined } from '@ant-design/icons'
import { StoreState } from '@/store'
import { MainContext } from '../..'
import { FlipMove } from '@shared/deps'
import ReactBus from '@/utils/react-bus'
import update from 'immutability-helper'
import style from './style.module.scss'
import Draggable from './draggable'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const navigate = useNavigate()
	const contentRef = useRef<HTMLDivElement>(null)
	const listRef = useRef<HTMLUListElement>(null)
	const { pathname, state } = useLocation()
	const { routes } = useSelector((store: StoreState) => store.counter)
	const { submenu, setSubmenu } = useContext(MainContext)
	const [forTheFirstTime, setForTheFirstTime] = useBoolean(true)

	const onNavigate = (info: { path: string; state: object | null }) => {
		const { path, state } = info
		if (path !== pathname) {
			navigate(path, { state })
		}
	}

	// 修改排序
	const onUpdate = useCallback(
		(dragIndex: number, hoverIndex: number) => {
			const dragRow = submenu?.[dragIndex]
			if (dragRow) {
				setSubmenu?.(
					update(submenu, {
						$splice: [
							[dragIndex, 1],
							[hoverIndex, 0, dragRow]
						]
					})
				)
			}
		},
		[submenu]
	)

	// 注册关闭当前页面事件
	ReactBus.$on('closeCurrentPage', (e?: { close?: string; to?: string }) => {
		onClose(e?.close || pathname, e?.to)
	})

	// 关闭子菜单
	const onClose = (path: string, to?: string) => {
		const l = submenu?.length
		if (l && l > 1) {
			for (let i = 0; i < l; i++) {
				if (submenu?.[i].path === path) {
					setSubmenu?.(submenu.filter(e => e.path !== path))
					if (to) {
						const { state } = submenu?.find(e => e.path === to) ?? {}
						navigate(to, { state })
					} else if (path === pathname) {
						const front = submenu?.[i === 0 ? i + 1 : i - 1]
						navigate(front.path, { state: front.state })
					}
				}
			}
		} else {
			const { path: fallbackPath } = routes[0]
			setSubmenu?.([])
			navigate(stripPath(fallbackPath))
		}
	}

	// 页签所有菜单弹窗显示
	const AllMenu: MenuProps['items'] = submenu?.map(e => {
		return {
			key: e.path,
			className: e.path === pathname ? 'is-active' : '',
			label: (
				<Link to={e.path} state={e.state}>
					{e.label}
				</Link>
			)
		}
	})

	// 获取选中项
	const getActive = () => {
		const content = contentRef.current
		const list = listRef.current?.children
		if (content && list) {
			for (let event of list) {
				if (event.className.match(/is-active/)) {
					const e = event as any
					const offsetLeft = e.offsetLeft
					const offsetWidth = e.offsetWidth
					const scrollLeft = content.scrollLeft
					const clientWidth = content.clientWidth
					const scrollWidth = content.scrollWidth
					const offsetBottom = offsetLeft + offsetWidth
					if (offsetLeft < scrollLeft || offsetBottom > scrollLeft + clientWidth) {
						const scrollLef = offsetLeft - (clientWidth - offsetWidth) / 2
						const maxScrollLeft = scrollWidth - clientWidth
						content.scrollLeft = Math.min(Math.max(scrollLef, 0), maxScrollLeft)
					}
				}
			}
		}
	}

	// 获取弹窗选中项
	const getActiveDirection = (e: 'left' | 'right') => {
		const content = contentRef.current
		if (content) {
			content.scrollLeft = content.scrollLeft + (e === 'left' ? -120 : 120)
		}
	}

	// 监听弹窗打开
	const onOpenChange = (e: boolean) => {
		if (e) {
			setTimeout(() => {
				const list = document.querySelector(`.${style.sub_menu} .ant-dropdown-menu`)
				const active = document.querySelector(`.${style.sub_menu} .ant-dropdown .is-active`) as any
				if (list && active) {
					const offsetTop = active.offsetTop
					const offsetHeight = active.offsetHeight
					const scrollTop = list.scrollTop
					const clientHeight = list.clientHeight
					const scrollHeight = list.scrollHeight
					const offsetBottom = offsetTop + offsetHeight
					if (offsetTop < scrollTop || offsetBottom > scrollTop + clientHeight) {
						const scrollTo = offsetTop - (clientHeight - offsetHeight) / 2
						const maxScrollTop = scrollHeight - clientHeight
						list.scrollTop = Math.min(Math.max(scrollTo, 0), maxScrollTop)
					}
				} else {
					onOpenChange(e)
				}
			})
		}
	}

	useEffect(() => {
		let menulist = _.cloneDeep(submenu)
		const current = routes?.find(e => stripPath(e.path) === pathname)
		// 首次加载过滤路由不存在的菜单（权限可能发生变化）
		if (forTheFirstTime) {
			menulist = menulist?.filter(e => {
				const exist = routes?.some(_e => stripPath(_e.path) === e.path)
				!exist && onClose(e.path)
				return exist
			})
			setForTheFirstTime.setFalse()
		}
		if (menulist && current && !menulist.find(e => e.path === pathname)) {
			const { label, path: routePath } = current
			const path = stripPath(routePath)
			const obj = { label: label.replace(/.*-(.*)-(.*)/, '$1-$2'), path, state }
			if (menulist.length === 0) {
				setSubmenu?.([obj])
			} else {
				const isPathEqual: (key: string, path: string) => boolean = (key, path) => {
					const url = key?.replace(/(.*)(\/.*)/, '$1')
					return !!(url === path || (url && isPathEqual(url, path)))
				}
				const list = menulist.reduce<{ path: string; label: string; state: object | null }[]>((arr, e, i) => {
					const isAfter = i + 1 === menulist?.length
					if ((isPathEqual(path, e.path) || isAfter) && !arr.some(e => e.path === path)) {
						arr.push(e, obj)
					} else {
						arr.push(e)
					}
					return arr
				}, [])
				setSubmenu?.(list)
			}
		} else {
			const list = menulist?.map(e => {
				if (e.path === pathname) {
					e.state = state
				}
				return e
			})
			setSubmenu?.(list || [])
			getActive()
		}
	}, [pathname])

	useUpdateEffect(() => {
		getActive()
	}, [submenu])

	// 注册bus事件
	ReactBus.$on('update-sub-menu', (props?: { path?: string }) => {
		const submenuCopy = submenu?.map(item => {
			const { path: currentPath, ...state } = props ?? {}
			const { path } = item
			if ([currentPath, pathname].includes(path)) {
				if (path === pathname) {
					navigate('', { state })
				}
				return { ...item, state }
			}
			return item
		})
		setSubmenu?.(submenuCopy || [])
	})

	return (
		<div className={style.sub_menu}>
			<div className="sub-menus-btn btn-left" onClick={() => getActiveDirection('left')}>
				<DoubleLeftOutlined />
			</div>
			<div className="content" ref={contentRef}>
				<DndProvider backend={HTML5Backend}>
					<ul className="list" ref={listRef}>
						<FlipMove typeName={null}>
							{submenu?.map((item, index) => {
								const key = item.path
									.split('')
									.map(e => e.charCodeAt(0))
									.join('_')
								return (
									<li
										className={item.path === pathname ? 'is-active' : ''}
										data-key={item.path}
										data-draggable-id={key}
										key={key}
									>
										<Draggable index={index} onUpdate={onUpdate}>
											<span className="name" onClick={() => onNavigate(item)}>
												{item.label}
											</span>
											{submenu.length > 1 && (
												<CloseOutlined
													title={`关闭${item.label}`}
													onClick={() => onClose(item.path)}
												/>
											)}
										</Draggable>
									</li>
								)
							})}
						</FlipMove>
					</ul>
				</DndProvider>
			</div>
			<div className="sub-menus-btn btn-right" onClick={() => getActiveDirection('right')}>
				<DoubleRightOutlined />
			</div>
			<div className="sub-menus-btn">
				<Dropdown
					menu={{ items: AllMenu }}
					placement="bottomLeft"
					arrow
					getPopupContainer={() => document.querySelector(`.${style.sub_menu}`) || document.body}
					onOpenChange={onOpenChange}
				>
					<EllipsisOutlined />
				</Dropdown>
			</div>
		</div>
	)
}

export default Index
