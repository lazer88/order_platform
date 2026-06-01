import React, { useEffect, useCallback, useRef, useContext } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useSelector } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUpdateEffect, useBoolean } from '@shared/deps/ahooks'
import { DndProvider, useDrag, useDrop } from '@shared/deps/react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Dropdown, MenuProps } from '@shared/deps/antd'
import { DoubleLeftOutlined, DoubleRightOutlined, EllipsisOutlined, CloseOutlined } from '@ant-design/icons'
import { StoreState } from '@/store'
import { FlipMove } from '@shared/deps'
import ReactBus from '@/utils/react-bus'
import update from 'immutability-helper'
import lodash from '@shared/deps/lodash'
import style from '@/components/layouts/style.module.scss'
import { MainContext } from '..'

const Draggable: React.FC<{ index: number; onUpdate?: (oldIndex: number, newIndex: number) => void }> = props => {
	const ref = useRef<HTMLSpanElement>(null)

	const [{ isOver, isActive }, drop] = useDrop({
		accept: 'sub-nav',
		collect: monitor => {
			const { index: dragIndex } = (monitor.getItemType() === 'sub-nav' && monitor.getItem()) || {}
			return dragIndex === props.index
				? {}
				: {
						isOver: monitor.isOver(),
						isActive: monitor.getHandlerId()
				  }
		},
		drop: (item: { index: number }) => {
			props.onUpdate?.(item.index, props.index)
		}
	})

	const [, drag] = useDrag({
		type: 'sub-nav',
		item: { index: props.index },
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	})

	const className = ['draggable', isOver && 'is-over', !isActive && 'is-move'].filter(Boolean).join(' ')

	drop(drag(ref))

	return (
		<span ref={ref} className={className}>
			{props.children}
		</span>
	)
}

const Index: React.FC = () => {
	const navigate = useNavigate()
	const contentRef = useRef<HTMLDivElement>(null)
	const listRef = useRef<HTMLUListElement>(null)
	const { submenu, setSubmenu } = useContext(MainContext)
	const { pathname, state } = useLocation()
	const { routes } = useSelector((store: StoreState) => store.counter)
	const [forTheFirstTime, setForTheFirstTime] = useBoolean(true)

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
		// navigate(`${ADMIN_BASE_PATH}${e.to}`)
		onClose(e?.close || stripAdminPath(pathname), e?.to)
	})

	// 关闭子菜单
	const onClose = (path: string, to?: string) => {
		const i = submenu?.findIndex(e => e.path === path)
		if (i !== void 0 && i > -1) {
			// 先从页签中移除
			setSubmenu?.(submenu?.filter(e => e.path !== path))
			if (to) {
				const { state } = submenu?.find(e => e.path === to) ?? {}
				navigate(`${ADMIN_BASE_PATH}${to}`, { state })
			}
			// 关闭当前打开页跳转前一页
			else if (path === stripAdminPath(pathname)) {
				const { path, state } = submenu?.[i + (i === 0 ? 1 : -1)] ?? {}
				navigate(`${ADMIN_BASE_PATH}${path}`, { state })
			}
		}
	}

	// 页签所有菜单弹窗显示
	const AllMenu: MenuProps['items'] = submenu?.map(e => {
		return {
			key: e.path,
			className: e.path === stripAdminPath(pathname) ? 'is-active' : '',
			label: (
				<Link to={`${ADMIN_BASE_PATH}${e.path}`} state={e.state}>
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
		let menulist = lodash.cloneDeep(submenu)
		const current = routes?.find(e => e.path === stripAdminPath(pathname))
		// 首次加载过滤路由不存在的菜单（权限可能发生变化）
		if (forTheFirstTime) {
			menulist = menulist?.filter(e => {
				const exist = routes?.some(_e => _e.path === e.path)
				!exist && onClose(e.path)
				return exist
			})
			setForTheFirstTime.setFalse()
		}
		if (menulist && current && !menulist.find(e => e.path === stripAdminPath(pathname))) {
			console.log(current)
			const { label = '', path } = current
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
				if (e.path === stripAdminPath(pathname)) {
					e.state = state
				}
				return e
			})
			setSubmenu?.(list)
			getActive()
		}
	}, [pathname])

	useUpdateEffect(() => {
		getActive()
	}, [submenu])

	// 注册bus事件
	ReactBus.$on('update-sub-menu', (props?: { path?: string }) => {
		const submenuCopy = submenu?.map(e => {
			let { path, ...state } = props ?? {}
			if (!path) {
				path = stripAdminPath(pathname)
			}
			if (e.path === path) {
				// 缓存当前页面数据时存储到location、避免刷新后状态丢失
				navigate('', { state })
				e = { ...e, state }
			}
			return e
		})
		setSubmenu?.(submenuCopy)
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
										className={item.path === stripAdminPath(pathname) ? 'is-active' : ''}
										data-draggable-id={key}
										key={key}
									>
										<Draggable index={index} onUpdate={onUpdate}>
											<span
												className="name"
												onClick={() =>
													item.path !== stripAdminPath(pathname) &&
													navigate(`${ADMIN_BASE_PATH}${item.path}`, { state: item.state })
												}
											>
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

export default React.memo(Index)
