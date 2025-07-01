const dragging = {
	offsetX: 0,
	offsetY: 0,
	startX: 0,
	startY: 0
}

const getBtnNode = (element: HTMLElement): HTMLElement => {
	if (element.tagName === 'DIV') {
		return element
	}
	return getBtnNode(element.parentElement as HTMLElement)
}

// 鼠标按下事件，准备拖动
const onMouseDown = (e: React.MouseEvent<HTMLElement, MouseEvent>, click: () => void) => {
	e.preventDefault() // 防止默认点击行为
	const btn = getBtnNode(e.target as HTMLElement)
	if (btn) {
		const container = btn.parentElement as HTMLElement
		const containerRect = container.getBoundingClientRect()
		const btnRect = btn.getBoundingClientRect()
		// 初始化 bottom 值（容器高度 - 按钮距顶部距离）
		//  btnRect.top - containerRect.top算出按钮距离父组件顶部距离，结合height算出初始化bottom
		const initialBottom = containerRect.height - (btnRect.top - containerRect.top) - btnRect.height
		btn.style.bottom = `${initialBottom}px`
		// btn.style.top = 'auto'

		// 记录初始参数
		dragging.startY = e.clientY  // 初始clientY
		dragging.offsetY = containerRect.bottom - e.clientY - initialBottom
		// 鼠标移动事件
		const onMouseMove = (e: MouseEvent) => {
			requestAnimationFrame(() => {
				const containerRect = container.getBoundingClientRect()
				const btnHeight = btn.offsetHeight

				// 计算新 bottom 值
				let newBottom = containerRect.bottom - e.clientY - dragging.offsetY
				// 边界限制（0 <= bottom <= 容器高度 - 按钮高度）
				const maxBottom = containerRect.height - btnHeight
				newBottom = Math.max(0, Math.min(newBottom, maxBottom))

				btn.style.bottom = `${newBottom}px`
				btn.style.transition = 'none'
			})
		}

		// 鼠标松开事件，计算吸附位置
		const onMouseUp = (e: MouseEvent) => {
			// 计算鼠标按下和松开之间的位移
			const dy = Math.abs(e.clientY - dragging.startY)
			if (dy < 5) {
			  click()
			} else {
			  // 同步最终位置
			  btn.style.transition = 'bottom 0.2s ease'
			}

			// 移除事件监听器
			document.removeEventListener('mousemove', onMouseMove)
			document.removeEventListener('mouseup', onMouseUp)
		}

		// 监听鼠标移动
		document.addEventListener('mousemove', onMouseMove)
		// 监听鼠标松开
		document.addEventListener('mouseup', onMouseUp)
	}
}

export { onMouseDown }
