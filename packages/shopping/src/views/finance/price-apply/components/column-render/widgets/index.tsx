import applicationUnitPrice from './components/applicationUnitPrice'
import applicationQuantity from './components/applicationQuantity'
import contractUnitPrice from './components/contractUnitPrice'
import executorUnitPrice from './components/executorUnitPrice'
import similarModel from './components/similarModel'
import similarCode from './components/similarCode'
import adjustPrice from './components/adjustPrice'
import estimatedPrice from './components/estimatedPrice'
import declarationType from './components/declarationType'
import resourceCategory from './components/resourceCategory'
import fixedUnitPrice from './components/fixedUnitPrice'
import purchasePrice from './components/purchasePrice'


const widgets: Record<string, React.FC<any>> = {
	applicationUnitPrice,
	applicationQuantity,
	contractUnitPrice,
	executorUnitPrice,
	similarModel,
	similarCode,
	adjustPrice,
	estimatedPrice,
	declarationType,
	resourceCategory,
	fixedUnitPrice,
	purchasePrice,
}

export default widgets
