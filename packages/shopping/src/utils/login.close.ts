import { clearShoppingStorage } from '@/const'

// 清理登录状态
const loginClose = () => {
	clearShoppingStorage()
	Object.keys(sessionStorage)
		.filter(key => /(shopping)/.test(key))
		.forEach(key => sessionStorage.removeItem(key))
	location.reload()
}

export default loginClose
