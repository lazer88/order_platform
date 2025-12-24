import base from './components/base'
import task from './components/task'

// 不能放到config里，子组件调用了config，会引起循环依赖
export default [
	{ title: '基础信息', component: base },
	{ title: '任务制定', component: task }
]
