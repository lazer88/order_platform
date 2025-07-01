const getTextToNode = (text: string, parent: HTMLElement = document.body): HTMLElement | null => {
	const matched = parent.innerText.match(text)
	if (matched) {
		if (parent.children?.length) {
			const list = Array.from(parent.children) as HTMLElement[]
			for (let child of list) {
				const childMatched = getTextToNode(text, child)
				if (childMatched) {
					return childMatched
				}
			}
		} else {
			return parent
		}
	}
	return null
}

// 获取元素的顶边位置差
const getTopDifference = (element1?: HTMLElement | null, element2?: HTMLElement | null) => {
	if (!element1 || !element2) {
		return 0
	}

	const rect1 = element1.getBoundingClientRect()
	const rect2 = element2.getBoundingClientRect()

	// 计算两个元素顶边的差值
	return Math.abs(rect1.top - rect2.top)
}

export { getTextToNode, getTopDifference }
