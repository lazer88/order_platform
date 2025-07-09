import commodityCode from './components/commodity-code'
import commodityPrice from './components/commodity-price'
import commodityPriceType from './components/commodity-price-type'
import commodityQty from './components/commodity-qty'
import opptyProjectInfo from './components/oppty-project-info'
import { WidgetProps } from './interface'

const widgets: Record<string, React.FC<WidgetProps>> = {
	commodityQty,
	commodityPriceType,
	commodityPrice,
	commodityCode,
	opptyProjectInfo,
}

export default widgets
