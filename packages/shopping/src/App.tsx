import { ReactDOM } from '@shared/deps'
import { Provider } from 'react-redux'
import { ConfigProvider } from '@shared/deps/antd'
import zhCN from 'antd/lib/locale/zh_CN'
import store from '@/store'
import Router from '@/router'
import 'dayjs/locale/zh-cn';
import '@/assets/style/common.scss'
import theme from '@/assets/style/theme'
import 'antd/dist/reset.css'
import ErrorBoundary from './components/error-boundary'

ReactDOM.render(
	<Provider store={store}>
		<ConfigProvider locale={zhCN} theme={theme} space={{ size: 16 }}>
        <ErrorBoundary>
				<Router />
			</ErrorBoundary>
		</ConfigProvider>
	</Provider>,
	document.getElementById('app')
)
