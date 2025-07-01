// 清理登录状态
const loginClose = () => {
	const keys = Object.keys(localStorage).filter(key => /(shopping)/.test(key) && key !== 'shopping-device-key')
	for (let key of keys) {
		localStorage.removeItem(key)
		sessionStorage.removeItem(key)
	}
	location.reload()
}

export default loginClose
