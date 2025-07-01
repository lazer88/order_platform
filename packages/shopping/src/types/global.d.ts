export {}

interface IConfig {
	url?: string
	maxQueue?: number
	scopeEnv: 'crm' | 'ordering' | 'oms'
	commitId?: string
	error?: {
		isFilterErrorFunc?: (data: any) => boolean
	}
}

global {
	interface Window {
		monitor: {
			init?: (config: IConfig) => void
			reactError?: (err: any, info: any) => void
		}
	}
}
