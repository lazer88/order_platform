import dayjs from '@shared/deps/dayjs'

interface Config {
	title: string
	orgName?: string
	userName?: string
	loginDate?: number
}

const drawWatermark = (config: Config) => {
	const div = document.createElement('div')
	const canvas = document.createElement('canvas')
	const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
	const ob = new MutationObserver(record => {
		const IS_DRAW = record.some(({ target, removedNodes }) => {
			return target === div || Array.from(removedNodes).some(node => node === div)
		})
		if (IS_DRAW) {
			ob.disconnect()
			div.remove()
			drawWatermark(config)
		}
	})

	const { title, orgName, userName, loginDate } = config

	// 设置画布尺寸
	canvas.width = 296 + 68 + 120
	canvas.height = 172 + 68 + 180

	// 移动原点到画布中心
	ctx.translate(68, 86)
	// 旋转水印
	ctx.rotate((-Math.PI / 180) * 20)
	// 设置颜色
	ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'
	// 绘制系统名称
	ctx.font = '16px Microsoft YaHei'
	ctx.fillText(title, 68, 118)
	// 绘制组织名称
	ctx.font = '14px Microsoft YaHei'
	ctx.fillText(orgName ?? '', 68, 142)
	// 绘制系统名称
	ctx.font = '14px Microsoft YaHei'
	ctx.fillText(userName ?? '', 68, 164)
	// 绘制登录时间
	ctx.font = '14px Microsoft YaHei'
	ctx.fillText(dayjs(loginDate).format('YYYY-MM-DD HH:mm:ss'), 68, 186)
	// 恢复旋转
	ctx.translate(0, 0)
	ctx.rotate((Math.PI / 180) * 20)

	div.style.position = 'absolute'
	div.style.left = '0'
	div.style.top = '0'
	div.style.width = '100%'
	div.style.height = '100%'
	div.style.pointerEvents = 'none'
	div.style.backgroundImage = `url(${canvas.toDataURL()})`
	div.style.zIndex = '9999999'
	document.body.appendChild(div)

	ob.observe(document.body, { childList: true, attributes: true, subtree: true })
}

export default drawWatermark
