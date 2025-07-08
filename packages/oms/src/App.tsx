import { ReactDOM, AntdConfig, zhCN } from '@shared/deps'
import { Provider } from 'react-redux'
import store from '@/store'
import Router from '@/router'
import '@/assets/style/common.scss'
import theme from '@/assets/style/theme'
import '@shared/deps/react';
import ErrorBoundary from './components/error-boundary'

ReactDOM.render(
	<Provider store={store}>
		<AntdConfig theme={theme} locale={zhCN}>
			<ErrorBoundary>
				<Router />
			</ErrorBoundary>
		</AntdConfig>
	</Provider>,
	document.getElementById('app')
)
