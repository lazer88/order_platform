import { clearShoppingStorage, clearAppSessionStorage } from '@/const'

// 清理登录状态
const loginClose = () => {
	clearShoppingStorage()
	clearAppSessionStorage()
	location.reload()
}

export default loginClose
