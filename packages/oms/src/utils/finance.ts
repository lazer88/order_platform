import _ from '@shared/deps/lodash'

type OnePlusTaxRateProps = Partial<{ price: number; taxRate: number; precision: number; qty: number }>
const getOnePlusTaxRate = (value: OnePlusTaxRateProps) => {
	const { price = 0, qty = 1, taxRate = 0.13, precision = 2 } = value
	// return _.round(_.round(_.round(price * qty) / (1 + taxRate), precision) * taxRate, precision)
    return _.round((price * qty) / (1 + taxRate) * taxRate, precision)
}

export { getOnePlusTaxRate }
