import { TodoTaskType } from "../approval/interface";

interface BriefProps {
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
	displayName: string;
	inquiryItemCode: string;
	inquiryId: number;
	isCustomizable: boolean;
	approvedUnitPrice: number;
	approvedQuantity: number;
	approvedConsignorUnitPrice: number;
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
	declarationType?: string;
	resourceCategory?: string;
	similarModel?: string;
	similarCode?: string;
	inquiryType?: number;
}
interface PriceListProps {
	state?: any
	dict: any
	detail?: any
	rowSelect?: PriceListType[]
	setCheckState?: ({ open, data }: { open: boolean, data: { id: number, consultType: number } }) => void
	querySelect?: { showQuery: boolean, rowList: PriceListType[] }
	loading?: boolean
	setQuerySelect?: ({ showQuery, rowList }: { showQuery: boolean, rowList: PriceListType[] }) => void
	todoTask?: Partial<TodoTaskType>
	toNavigate?: ({ id, type }: { id: number, type: number }) => void

}

export type { BriefProps, BriefInfoType, PriceListProps, PriceListType }