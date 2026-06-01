import type { To } from 'react-router-dom'

type PathFn = (path?: string) => string

/** Link / useNavigate 共用：将业务路径 to 解析为带部署前缀的完整路径 */
const resolveTo = (to: To, toPathFn: PathFn): To => {
	if (typeof to === 'number') return to
	if (typeof to === 'string') return toPathFn(to)
	if (to.pathname) {
		return { ...to, pathname: toPathFn(to.pathname) }
	}
	return to
}

export { resolveTo }
