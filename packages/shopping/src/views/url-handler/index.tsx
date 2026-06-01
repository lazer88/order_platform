import useNavigate from '@/hooks/use-navigate'
import { CounterState } from '@/store/features/counter'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { message } from '@shared/deps/antd'
import React, { useEffect } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

const Index: React.FC = () => {
	const navigate = useNavigate()
	const [search] = useSearchParams()
	const { routes } = useSelector((store: { counter: CounterState }) => store.counter)
	useEffect(() => {
		const params = search.get('p')
		const { to, path, options } = JSON.parse(decodeURIComponent(atob(params ?? '')))
		const url = to ?? path
		// console.log(url)

		// navigate(`${url.startsWith('/') ? '' : '/'}${url.replaceAll('_', '-')}`, options)

		let hasRouter = false
		routes.find(e => {
			if(e.path === `${url.startsWith('/') ? '' : '/'}${url.replaceAll('_', '-')}`){
				hasRouter = true
			}
		})
		if(!hasRouter && routes?.length > 0){
			message.error('权限与当前账户不匹配、将跳转首页，如有疑问、请联系管理员')
			setTimeout(() => {
				navigate('/')
			}, 1000);
		}else{
			navigate(`${url.startsWith('/') ? '' : '/'}${url.replaceAll('_', '-')}`, options)
		}
	}, [])
	return <></>
}

export default Index
