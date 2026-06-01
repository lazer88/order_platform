import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useRef, useEffect, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import Header from '@/components/layouts/components/header'
import MenuSearch from './components/menu-search'
import Content from './components/content'
import Notice from './components/notice'
import { useMemoizedFn, useSetState, useSize } from '@shared/deps/ahooks'

import { StateProps } from './config'

export default () => {
	const homePageRef = useRef<HTMLDivElement>(null)
	const navigate = useNavigate()
	const locations = useLocation()
	const [state, setState] = useSetState<StateProps>({ classification: [], tabValue: '2' })
	const [param, setParam] = useState<any>({})

	const homePageSize = useSize(homePageRef)
	// const getShoppintCartData = () => { // 改为dynamicRoutes初始化中获取
	// 	getCateNum().then((res: { data: any }) => {
	// 		dispatch(setShoppingCartNum(res.data.total))
	// 	})
	// }

	useEffect(() => {
		window.name = 'home'
		// getShoppintCartData()
		if (locations && locations.state?.key) {
			setState({ tabValue: locations.state?.key })
		} else {
			setState({ tabValue: '2' })
		}
	}, [])

	const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
		const { scrollTop } = e.target as HTMLDivElement
		if (scrollTop >= 2) {
			homePageRef.current?.setAttribute('scroll', '')
		} else {
			homePageRef.current?.removeAttribute('scroll')
		}
	}

	const onClassificationChange = (e: (string | number | null)[]) => {
		navigate('', { ...locations, state: { ...locations.state, classification: e } })
	}

	const onKeywordsSearch = (e: string) => {
		setParam({ globalSearch: e })
		navigate('', { ...locations, state: { ...locations.state, keywords: e } })
	}
	const menSearchChange = (e: string) => {
		setState({ tabValue: e })
		navigate('', { ...locations, state: { ...locations.state, key: e } })
		setParam({})
	}

	const init = useMemoizedFn(() => {
		const page = homePageRef.current
		const { width = 0, height = 0 } = homePageSize ?? page?.getBoundingClientRect() ?? {}
		page?.style.setProperty('--home-width', `${width}px`)
		page?.style.setProperty('--home-height', `${height}px`)
	})
	useEffect(init, [homePageSize])

	return (
		<div ref={homePageRef} className={modules.home} onScroll={onScroll}>
			<div className={modules.page}>
				<Header
					className={modules.header}
					keywords={locations.state?.keywords}
					showSearch
					hideFileCenter
					onSearch={onKeywordsSearch}
				/>
				<MenuSearch
					key={state.tabValue}
					defaultActiveKey={state.tabValue}
					onCascaderChange={onClassificationChange}
					onChange={(e: string) => menSearchChange(e)}
					onReset={() => setParam({})}
					onSet={e => {
						setParam(null) //解决查询条件不变 重复点击查询按钮不调用接口的问题
						setTimeout(() => {
							setParam(e)
						}, 300)
					}}
				/>
				<Content tabValue={state.tabValue} params={param} />
				<Notice />
			</div>
		</div>
	)
}
