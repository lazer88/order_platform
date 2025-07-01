import ReactDOM from 'react-dom'
import { Provider } from 'react-redux'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/es/locale/zh_CN'
import store from '@/store'
import Router from '@/router'
import 'dayjs/locale/zh-cn'
import '@/assets/style/common.scss'
import theme from '@/assets/style/theme'
import 'antd/dist/reset.css'
import ErrorBoundary from './components/error-boundary'

ReactDOM.render(
	<Provider store={store}>
		<ConfigProvider theme={theme} locale={zhCN}>
			<ErrorBoundary>
				<Router />
			</ErrorBoundary>
		</ConfigProvider>
	</Provider>,
	document.getElementById('app')
)
