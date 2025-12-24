import { DrawerProps } from '@/components/drawer'
import { Columns } from '../../interface'

interface FCP extends DrawerProps {
	loading: boolean
	record: Partial<Columns>
	info: Partial<{
		month: Partial<PeriodSalesTaskColumns>[]
		quarter: Partial<PeriodSalesTaskColumns>[]
		year: Partial<PeriodSalesTaskColumns>[]
		indicator: Partial<IndicatorSalesTaskColumns>[]
	}>
}

interface PeriodSalesTaskColumns {
	time: string
	base: number
	challenge: number
}

interface IndicatorSalesTaskColumns {
	taskSummaryMoney: number
	taskSummaryNum: number
	taskColdNum: number
}

export type { FCP, PeriodSalesTaskColumns, IndicatorSalesTaskColumns }
