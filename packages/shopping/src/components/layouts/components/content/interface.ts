import { RouterContextProps } from '@/router/interface'

interface FCP {
	path: string
}

type MakeOptional<T> = {
	[K in keyof T]?: T[K]
}

interface ContentContextProps extends MakeOptional<RouterContextProps> {
	path: string
	scrollSize: Partial<{ width: number; height: number }>
}

export type { FCP, ContentContextProps }
