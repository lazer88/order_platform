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

/** 完整前缀匹配，避免 /crm 误剥 /crmtest */
const stripPath = (pathname: string) => {
	if (!BASE_PATH) return pathname || '/'
	if (pathname === BASE_PATH || pathname.startsWith(`${BASE_PATH}/`)) {
		return pathname.slice(BASE_PATH.length) || '/'
	}
	return pathname || '/'
}

/** 完整前缀匹配；无 VITE_CONTEXT_PATH 时兼容裸 /admin 前缀 */
const stripAdminPath = (pathname: string) => {
	if (pathname === ADMIN_BASE_PATH || pathname.startsWith(`${ADMIN_BASE_PATH}/`)) {
		return pathname.slice(ADMIN_BASE_PATH.length) || '/'
	}
	if (!VITE_CONTEXT_PATH && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
		return pathname.slice('/admin'.length) || '/'
	}
	return pathname
}

export { BASE_PATH, ADMIN_BASE_PATH, toPath, toAdminPath, stripPath, stripAdminPath }
