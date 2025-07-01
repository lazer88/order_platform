import logisticsCompany from './components/logistics-company'
import logisticsCompanyType from './components/type'
import quotation from './components/quotation'
import validity from './components/validity'
import notes from './components/notes'
import paymentMethod from './components/payment-method'
import salesCompanyNotes from './components/sales-company-notes'
import logisticsNumber from './components/logistics-number'
import paymentAccountId from './components/payment-account-id'
import { WidgetProps } from './interface'

const widgets: Record<string, React.FC<WidgetProps>> = {
	logisticsCompany,
	type: logisticsCompanyType,
	quotation,
	validity,
	notes,
	paymentMethod,
	salesCompanyNotes,
	logisticsNumber,
	paymentAccountId
}

export default widgets
