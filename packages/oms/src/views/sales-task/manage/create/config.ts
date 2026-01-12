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

export { STEP, ACTIONS, actions }
