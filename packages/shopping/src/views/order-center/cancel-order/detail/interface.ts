import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}
type TFile = {
	src: string
	name: string
	size?: number
	fileData?: any
	id?: number | string
	ossUrl?: string
	classification?: number
	fileName?: string
	fileUrl?: string
}

type TProduct = {
	consultType?: number
	specialInquiryNumber?: string
	displayName?: string
	estimatedPrice?: string
	isDeliveryOnOrder?: boolean
	index: number
	canPay?: boolean
	haveDelivery?: boolean
	priceApplicationPriceType: string
	quotationPriceListId?: number
	orderQty?: number
	canOrderNum?: number
	showZero?: boolean
	id?: number
	isEditCommodity?: boolean
	customizedFileList?: any[]
	userCustomization?: boolean
	userCustomizationContent?: string
	customizedItemList: any[]
	oppty?: any
	customized?: {
		id?: number
		isUserCustomization?: boolean
		orderInfoLineId?: number
		userCustomizationContent?: string
	} | null
	actualPaymentPrice?: number | string | null
	commodityCode?: string
	commodityId?: number
	commodityKey: string
	commodityModel: string
	commodityPrice?: any
	commodityPriceType: number | null
	commodityPriceName?: string
	specifiedPriceType?: string
	commodityTotalQty: any
	deliveryPeriod?: number | null
	productLine: number
	actualPrice: number
	isCustomize: boolean
	commodityAttribute: number
	attribute?: number
	originalPrice?: number //原始价格
	originalQty?: number //原始可用数量
	priceApplicationPriceListId?: number //价格申请-价格清单ID
	priceCode?: number //	价格编号
	approvedUnitPrice?: number //	批复单价
	availableQuantity?: number //availableQuantity
	priceApplicationId?: number //价格申请单ID
	sceneType?: number // 场景类型
	priceApplicationSceneType?: number // 修改时候返回的场景类型
	code?: number // 价格单号
	priceApplicationCode?: string // 修改时候返回的 价格申请单单号
	priceApplicationNature?: string
	selectionReport?: TFile[] // 选型报告/参数表文件
	drawingFile?: TFile[] // 图纸文件
	commoditySpecifications?: string //商品规格
	productionCode?: string //商品用编码
	productionCodeId?: number //商品用编码id
	fileList?: TFile[] // 接口返回的附件数组，用于回填
	consultOrderDeliveryId?: number // 接口返回的附件数组，用于回填
	specifiedPriceId?: number
	priceListId?: number
	priceApplicationPriceCode?: string
	applyCancelQty?: number
}
export type { PContextProps, TProduct }
