import { todoTaskType } from "@/views/approval/finance-price-application/view/interface";


interface BriefProps {
    btn?: JSX.Element
	briefInfo: Partial<BriefInfoType>;
}

interface BriefInfoType {
	id: number;
	code: string;
	sceneType: number;
	status: number;
	isSpecialApproval: number;
	processInstanceId: string;
	isApprovalPass: boolean;
	endTime: string;
	startTime: string;
	productLineValue: string;
	hasAssociatedApproval: boolean;
}

interface PriceListType {
	id: number;
	key: string;
    propertyPairVOList: { propertyName: string, value: string }[];
    commoditySpecificationList?: { name: string, value: string }[];
	displayName: string;
	inquiryItemCode: string;
    inquiryId: number;
    changeType?: number;
	isCustomizable: boolean;
	approvedUnitPrice: number;
    approvedQuantity: number;
    originApprovedQuantity?: number;
    approvedConsignorUnitPrice: number;
    originApprovedUnitPrice?: number;
    originExecutorUnitPrice?: number;
	usedQuantity: number;
	applicationUnitPrice: number;
	applicationQuantity: number;
	standardPrice: string;
	consignorUnitPrice: number;
	executorUnitPrice: number;
	contractUnitPrice: number;
	commodityModel: string;
	commodityCode: string;
	adjustPrice: number;
	fixedUnitPrice: number;
	declarationType: number;
	resourceCategory: number;
	similarModel: string;
	similarCode: string;
	inquiryType?: number;
}
interface PriceListProps {
	state?: any
    dict: any
    type?: string
	detail?: any
	setRowSelect?: (rowSelect: PriceListType[]) => void
	rowSelect?: PriceListType[]
	toNavigate?: ({ id, type }: { id: number, type: number }) => void
	querySelect?: { showQuery: boolean, params?: object, rowList: PriceListType[] }
	loading?: boolean
	setQuerySelect?: ({ showQuery, rowList }: { showQuery: boolean, rowList: PriceListType[] }) => void
	todoTask?: Partial<todoTaskType>
	form?: any
	changeStatus?: (status: boolean, record: PriceListType) => void
	updatePriceList?: () => void
}

export type { BriefProps, BriefInfoType, PriceListProps, PriceListType }