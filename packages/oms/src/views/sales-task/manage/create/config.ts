import base from './components/base'
import task from './components/task'

enum STEP {
	BASE = 0,
	TASK = 1
}

enum ACTIONS {
	CREATE = 1,
	UPDATE = 2
}

const actions = {
	[ACTIONS.CREATE]: '创建',
	[ACTIONS.UPDATE]: '编辑'
}

// 配置项
const items = [
	{
		title: '基础信息',
		component: base
	},
	{
		title: '任务制定',
		component: task
	}
]

export { STEP, ACTIONS, actions, items }
