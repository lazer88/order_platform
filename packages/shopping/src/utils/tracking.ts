export const loadTrackingSDK = async () => {
	try {
		// 动态创建script标签加载
		await new Promise((resolve, reject) => {
			const script = document.createElement('script')
			script.src = import.meta.env.VITE_MONITOR_SCRIPT_URL ?? '/monitor-sdk/monitor.js'
			script.onload = resolve
			script.onerror = reject
			document.head.appendChild(script)
		})

		// SDK加载后会在window上暴露Tracking对象
		if (window.monitor) {
			window.monitor?.init?.({
				url: import.meta.env.VITE_MONITOR_URL,
				commitId: import.meta.env.VITE_APP_COMMIT_ID,
				scopeEnv: 'ordering'
			})
		}
	} catch (error) {
		console.error('加载埋点SDK失败:', error)
		return null
	}
}
