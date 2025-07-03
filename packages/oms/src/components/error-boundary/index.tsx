import { loadTrackingSDK } from '@/utils/tracking'
import React from '@shared/deps/react'

class ErrorBoundary extends React.Component {
	constructor(props: any) {
		super(props)
		this.state = { hasError: false }
	}

	componentDidMount(): void {
		loadTrackingSDK()
	}

	componentDidCatch(error: any, errorInfo: any) {
		// 调用监控上报
		if (window.monitor && typeof window.monitor.reactError === 'function') {
			window.monitor.reactError(error, errorInfo)
		} else {
			console.error('Error reporting failed - monitor not initialized:', error)
		}
	}

	render() {
		// 和原来组件保持一致
		return this.props.children
	}
}

export default ErrorBoundary
