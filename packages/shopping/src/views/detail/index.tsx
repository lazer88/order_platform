import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useRef, useEffect, useState } from '@shared/deps/react'
import ScrollBar from 'react-custom-scrollbars'
import modules from './index.module.scss'
import Header from '@/components/layouts/components/header'
import MenuSearch from '@/views/home/components/menu-search'
import Content from '@/views/home/components/content'
import { useSetState } from '@shared/deps/ahooks'

import { SingleValueType } from 'rc-cascader/lib/Cascader'
import { StateProps } from '@/views/home/config'
import { getCateNum } from '@/api/shopping-cart'
import { useDispatch } from 'react-redux'
import { setShoppingCartNum } from '@/store/features/counter'
import DetailHeader from './header'

export default () => {
	const pageRef = useRef<HTMLDivElement>(null)
	const navigate = useNavigate()
	const dispatch = useDispatch()
	const locations = useLocation()
	const [state, setState] = useSetState<StateProps>({ classification: [], tabValue: '2' })
	const [param, setParam] = useState({})
	const getShoppintCartData = () => {
		getCateNum().then((res: { data: any }) => {
			dispatch(setShoppingCartNum(res.data.total))
		})
	}

	useEffect(() => {
		getShoppintCartData()
	}, [])

	const onClassificationChange = (e: (string | number | null)[]) => {
		navigate('', { ...locations, state: { ...locations.state, classification: e } })
	}

	const onKeywordsSearch = (e: string) => {
		setParam({ globalSearch: e })
	}

	return (
		<ScrollBar autoHide>
			<div className={modules.home} ref={pageRef}>
				<Header
					className={modules.header}
					keywords={locations.state?.keywords}
					hideFileCenter
					showSearch
					onSearch={onKeywordsSearch}
				/>
				<MenuSearch
					showSearch={false}
					onCascaderChange={onClassificationChange}
					onChange={(e: string) => setState({ tabValue: e })}
					onReset={() => setParam({})}
					onSet={e => {
						setParam(e)
					}}
				/>
				<DetailHeader />
			</div>
		</ScrollBar>
	)
}
