interface Fail {
	open: boolean
	message: string
	channel: Partial<{ channelCode: string; channelName: string }>[]
}

export type { Fail }
