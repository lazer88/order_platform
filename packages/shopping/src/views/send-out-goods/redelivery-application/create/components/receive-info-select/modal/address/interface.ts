interface FCP {
	id: string
	value: Partial<Values>
	onChange: (value?: Partial<Values>) => void
}

interface Values {
	codes: number[]
	detailed: string
}

interface State {
	loading: boolean
	options: Partial<OptionType>[]
}

interface OptionType {
	label: React.ReactNode
	value: number | string | null
	isLeaf: boolean
	loading: boolean
	children: Partial<OptionType>[]
}

export type { FCP, State, OptionType }
