
interface DetailType {
	code: string

}

interface StatusDataType {
	submitLoading: boolean
	valInput: {
		validityDuration: number,
		isCompanySpecialApproval: number | undefined,
		contractOption: number,
		// correspondingBusinessDept: 0,
	}
	querySelect: {
		showQuery: false,
		rowList: any[]
	}
}

interface ApprovalInfoType {

}

interface TodoTaskType {
	processInstanceId?: string
	taskId?: string
	taskName?: string
	taskKey?: string
	visibleFieldTags?: string[]
	invisibleFieldTags?: string[]
	uneditableFieldTags?: string[]
	editableFieldTags?: string[]
	// formKey: string
}

interface ChangeInputType {
	validityDuration: {
		val: number | undefined
		status: '' | 'error'
	}
	isCompanySpecialApproval: {
		val: number | undefined
		status: '' | 'error'
	}
	contractOption: {
		val: number | undefined
		status: '' | 'error'
	}
}

interface ApprovalInfoProps {
	dict: any
	detailState: any
	todoTask: Partial<TodoTaskType>
	valInput: StatusDataType['valInput'],
	setValInput: (val: StatusDataType['valInput']) => void
}

interface PREItem {

}

interface PreapplyListProps {
	dict: any
	setRowSelect: Function
	rowSelect: any
	detail: any
	querySelect: any
	setQuerySelect: Function
	todoTask: Partial<TodoTaskType>
	form: any
	loading: boolean
}

interface PreApplyListType {
	id: number;
	key: string;
	commodityPropertyPairList: { name: string, value: string }[];
	displayName: string;
	consultCode: string;
	consultId: number;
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
	purchasePrice: number;
	failReason?: string;
	adjustPrice?: number;
	fixedUnitPrice?: number;
	declarationType?: string;
	resourceCategory?: string;
	similarModel?: string;
	similarCode?: string;
}

interface ColumnsProps {
	dict: any
	todoTask: Partial<TodoTaskType>
}

export type {
	DetailType,
	StatusDataType,
	TodoTaskType,
	ApprovalInfoProps,
	ChangeInputType,
	PREItem,
	PreapplyListProps,
	ColumnsProps,
	PreApplyListType
}