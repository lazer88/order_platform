import { DrawerProps } from '@/components/drawer'
import { Columns } from '../../interface'

interface FCP extends DrawerProps {
	record: Partial<Columns>
	info: Partial<{ seriesIds: number[]; other: Map<number, string[]> }>
}

interface Source {
	id: number
	name: string
	children: Partial<Source>[]
}

export type { FCP, Source }
