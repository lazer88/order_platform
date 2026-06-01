const { VITE_CONTEXT_PATH = '' } = import.meta.env

const BASE_PATH = VITE_CONTEXT_PATH
const ADMIN_BASE_PATH = `${VITE_CONTEXT_PATH}/admin`

/** 客户端业务路由 path → 带上下文前缀的完整路径 */
const toPath = (path = '') => {
	if (!path || path === '/') return BASE_PATH || '/'
	if (BASE_PATH && path.startsWith(BASE_PATH)) return path
	return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`
}

/** 管理端业务路由 path → 带上下文前缀的完整路径 */
const toAdminPath = (path = '') => {
	if (!path || path === '/') return ADMIN_BASE_PATH
	if (path.startsWith(ADMIN_BASE_PATH)) return path
	return `${ADMIN_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`
}

/** 从 location.pathname 剥离 BASE_PATH */
const stripPath = (pathname: string) => {
	if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
		return pathname.slice(BASE_PATH.length) || '/'
	}
	return pathname || '/'
}

/** 从 location.pathname 剥离 ADMIN_BASE_PATH */
const stripAdminPath = (pathname: string) => {
	if (pathname.startsWith(ADMIN_BASE_PATH)) {
		return pathname.slice(ADMIN_BASE_PATH.length) || '/'
	}
	if (pathname.startsWith('/admin')) {
		return pathname.slice('/admin'.length) || '/'
	}
	return pathname
}

export { BASE_PATH, ADMIN_BASE_PATH, toPath, toAdminPath, stripPath, stripAdminPath }
