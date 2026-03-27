import { ReactDOM, AntdConfig, zhCN } from '@shared/deps'
import { Provider } from 'react-redux'
import { App } from '@shared/deps/antd'
import store from '@/store'
import Router from '@/router'
import '@/assets/style/common.scss'
import theme from '@/assets/style/theme'
import '@shared/deps/react'
import ErrorBoundary from './components/error-boundary'

ReactDOM.render(
	<Provider store={store}>
		<AntdConfig locale={zhCN} theme={theme} space={{ size: 16 }}>
			<App>
				<ErrorBoundary>
					<Router />
				</ErrorBoundary>
			</App>
			
		</AntdConfig>
	</Provider>,
	document.getElementById('app')
)
