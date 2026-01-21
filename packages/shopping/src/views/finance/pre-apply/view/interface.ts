import { TodoTaskType } from "../approval/interface";

interface BriefProps {
	briefInfo: Partial<BriefInfoType>;
}

interface BriefInfoType {
	id: number;
	code: string;
	sceneType: number;
	status: number;
	specialApproval: boolean;
	processInstanceId: string;
	approvalPass: boolean;
	endTime: string;
	startTime: string;
	productLineValue: string;
	hasAssociatedApproval: boolean;
}

interface PriceListType {
	id: number;

	commodityPropertyPairList: { name: string, value: string }[];
	displayName: string;
	consultCode: string;
	consultId: number;
	isCustomizable: boolean;
	approvedUnitPrice: number;
	approvedQuantity: number;
	approvedConsignorUnitPrice: number;
	usedQty: number;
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

}

export type { BriefProps, BriefInfoType, PriceListProps, PriceListType }