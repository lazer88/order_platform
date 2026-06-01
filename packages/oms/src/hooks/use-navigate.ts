import { useCallback } from '@shared/deps/react'
import { useNavigate as useRouterNavigate, NavigateOptions, To } from 'react-router-dom'
import { toAdminPath } from '@/const'
import { resolveTo } from '@shared/src/utils/router-to'

const useNavigate = () => {
	const navigate = useRouterNavigate()
	return useCallback(
		(to: To | number, options?: NavigateOptions) => {
			if (typeof to === 'number') {
				navigate(to)
				return
			}
			// 仅更新 location.state、不改变路径（react-router 相对导航）
			if (to === '' || to === '.') {
				navigate('.', options)
				return
			}
			navigate(resolveTo(to, toAdminPath), options)
		},
		[navigate]
	)
}

export default useNavigate
