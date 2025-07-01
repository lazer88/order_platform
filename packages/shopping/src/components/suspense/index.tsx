import React, { ExoticComponent, Suspense, SuspenseProps } from 'react'
import { Spin } from 'antd'

const Index: React.FC<{ children?: React.ReactNode }> = props => {
	return (
		<Suspense
			fallback={
				<Spin size="large" tip="正在加载中、请稍候...">
					<div style={{ height: '100%' }}></div>
				</Spin>
			}
		>
			{props.children}
		</Suspense>
	)
}

export default React.memo(Index)
