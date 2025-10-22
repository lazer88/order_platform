const APP_CHANNEL = new BroadcastChannel('oms_channel')

const APP_TAG_CONFIG: Record<string, { color: string; text: string }> = {
	dev: {
		color: '#6d55ff',
		text: '开发'
	},
	qa: {
		color: '#2fae97',
		text: '测试'
	},
	uat: {
		color: '#e67a16',
		text: '预生产'
	}
}

export { APP_CHANNEL, APP_TAG_CONFIG }
