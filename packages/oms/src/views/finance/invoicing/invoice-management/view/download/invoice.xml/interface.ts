interface FCP {
	xml: File
}

interface State {
	qr: string
	title: string
	code: string
	date: string
	taxBureauName: string
	buyer: Partial<{
		name: string
		code: string
	}>
	seller: Partial<{
		name: string
		code: string
	}>
	list: Partial<Columns>[]
	TotalTaxAm: string
	TotalAmWithoutTax: string
	TotalTaxIncludedAmountInChinese: string
	TotalTaxIncludedAmount: string
	Drawer: string
	AdditionalInformation: Record<string, string>
}

interface Columns {
	ItemName: string
	MeaUnits: string
	Quantity: string
	UnPrice: string
	Amount: string
	TaxRate: string
	ComTaxAm: string
	TotaltaxIncludedAmount: string
	TaxClassificationCode: string
	SpecMod: string
}

export type { FCP, State, Columns }
