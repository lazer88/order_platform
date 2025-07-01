import notes from './components/notes'
import commodityCode from './components/commodityCode'
import commodityModel from './components/commodityModel'
import commodityPrice from './components/commodityPrice'
import externalResidualPressure from './components/externalResidualPressure'
import { WidgetProps } from './interface'

const widgets: Record<string, React.FC<WidgetProps>> = {
    notes,
    commodityCode,
    commodityModel,
    externalResidualPressure,
    commodityPrice,
}

export default widgets
