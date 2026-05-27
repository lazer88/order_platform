import { Columns } from './interface'

const getCheckboxProps = (record: Partial<Columns>, rows: Partial<Columns>[] = []) => {
	const {
		customerName,
		supplier,
		productLine,
		releaseQty = 0,
		commodityQty = 0,
		appliedInvoicesQty = 0,
		priceApplicationNature = 0,
		deliveryRefundSupplementStatus = 0
	} = record
	const different = rows?.some(item => {
		return item?.customerName !== customerName || item.supplier !== supplier || item.productLine !== productLine
	})
	const attention =
		!!priceApplicationNature &&
		priceApplicationNature === 2 &&
		!!deliveryRefundSupplementStatus &&
		deliveryRefundSupplementStatus !== 137
	return {
		disabled: appliedInvoicesQty === releaseQty || commodityQty === appliedInvoicesQty || different || attention
	}
}

export { getCheckboxProps }
