import adjustPrice from './components/adjustPrice'
import estimatedPrice from './components/estimatedPrice'
import similarModel from './components/similarModel'
import similarCode from './components/similarCode'
import declarationType from './components/declarationType'
import resourceCategory from './components/resourceCategory'
import fixedUnitPrice from './components/fixedUnitPrice'
import purchasePrice from './components/purchasePrice'


const widgets: Record<string, React.FC<any>> = {
	adjustPrice,
	estimatedPrice,
	similarModel,
	similarCode,
	declarationType,
	resourceCategory,
	fixedUnitPrice,
	purchasePrice,
}

export default widgets
