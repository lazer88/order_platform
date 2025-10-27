import { Columns } from './interface'

const getCheckboxProps = (record: Partial<Columns>, rows: Partial<Columns>[] = []) => {
	const { customerName, supplier, productLine, releaseQty = 0, commodityQty = 0, appliedInvoicesQty = 0 } = record
	const different = rows?.some(item => {
		return item?.customerName !== customerName || item.supplier !== supplier || item.productLine !== productLine
	})
	return {
		disabled: appliedInvoicesQty === releaseQty || commodityQty === appliedInvoicesQty || different
	}
}

export { getCheckboxProps }
