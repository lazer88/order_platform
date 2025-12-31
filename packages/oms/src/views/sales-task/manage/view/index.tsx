import React from '@shared/deps/react'
import { Divider } from '@shared/deps/antd'
import Header from './components/header'
import Task from './components/task'
import _ from 'lodash'

const Index: React.FC = () => {
	return (
		<>
			<Header />
			<Divider size="middle" />
			<Task />
		</>
	)
}

export default React.memo(Index)
