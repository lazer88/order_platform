const dragging = {
	offsetX: 0,
	offsetY: 0,
	startX: 0,
	startY: 0
}

const getBtnNode = (element: HTMLElement): HTMLElement => {
	if (element.tagName === 'BUTTON') {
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
		const { left = 0, top = 0 } = btn?.getBoundingClientRect() ?? {}
		dragging.startX = e.clientX
		dragging.startY = e.clientY
		dragging.offsetX = e.clientX - left
		dragging.offsetY = e.clientY - top
		// 鼠标移动事件
		const onMouseMove = (e: MouseEvent) => {
			requestAnimationFrame(() => {
				const containerRect = container.getBoundingClientRect()
				const btnRect = btn.getBoundingClientRect()

				// 计算按钮的新位置，但限制在容器边界内
				let newLeft = e.clientX - dragging.offsetX - containerRect.left
				let newTop = e.clientY - dragging.offsetY - containerRect.top

				// 确保按钮不会超出容器的左边和右边
				newLeft = Math.max(0, Math.min(newLeft, containerRect.width - btnRect.width))

				// 确保按钮不会超出容器的顶部和底部
				newTop = Math.max(0, Math.min(newTop, containerRect.height - btnRect.height))

				// 应用限制后的新位置
				btn.style.left = `${newLeft}px`
				btn.style.top = `${newTop}px`
				btn.style.transition = 'none'
				btn.setAttribute('data-move', '')
			})
		}

		// 鼠标松开事件，计算吸附位置
		const onMouseUp = (e: MouseEvent) => {
			// 计算鼠标按下和松开之间的位移
			const dx = e.clientX - dragging.startX
			const dy = e.clientY - dragging.startY
			const distance = Math.sqrt(dx * dx + dy * dy)
			const container = btn.parentElement as HTMLElement
			if (distance < 5) {
				click()
			} else {
				const btnRect = btn.getBoundingClientRect()
				const containerRect = container.getBoundingClientRect()

				// 计算按钮与容器四边的距离
				const distanceToLeft = btnRect.left - containerRect.left
				const distanceToRight = containerRect.right - btnRect.right
				const distanceToTop = btnRect.top - containerRect.top
				const distanceToBottom = containerRect.bottom - btnRect.bottom

				// 找到最近的边
				const minDistance = Math.min(distanceToLeft, distanceToRight, distanceToTop, distanceToBottom)
				btn.style.transition = ''

				// 吸附到最近的边
				if (minDistance === distanceToLeft) {
					btn.style.left = '0px'
				} else if (minDistance === distanceToRight) {
					btn.style.left = `${containerRect.width - btnRect.width}px`
				} else if (minDistance === distanceToTop) {
					btn.style.top = '0px'
				} else if (minDistance === distanceToBottom) {
					btn.style.top = `${containerRect.height - btnRect.height}px`
				}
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
