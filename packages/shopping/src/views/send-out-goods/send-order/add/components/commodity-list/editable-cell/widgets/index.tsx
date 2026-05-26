import commodityCode from './components/commodity-code'
import commodityPrice from './components/commodity-price'
import commodityPriceType from './components/commodity-price-type'
import commodityQty from './components/commodity-qty'
import opptyProjectInfo from './components/oppty-project-info'
import relatedContractInfoId from './components/related-contract'
import relatedFinanceQuotationPriceListId from './components/related-quotation'
import { WidgetProps } from './interface'

const widgets: Record<string, React.FC<WidgetProps>> = {
	commodityQty,
	commodityPriceType,
	commodityPrice,
	commodityCode,
	opptyProjectInfo,
	relatedContractInfoId,
	relatedFinanceQuotationPriceListId,
}

export default widgets
