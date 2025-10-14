export interface IOrderFileDTO {
	classification: number
	createdBy: number
	createdTime: string
	id: number
	isDeleted: number
	name: string
	ossUrl: string
	remark: string
	size: number
	source: number
	sourceId: number
	updatedBy: number
	updatedTime: string
}

export interface IOrderdeliveryPlanItem {
	allocatedQty: number
	applyCancelQty: number
	applyQty: number
	batchNum: string
	billingStatus: number
	billingType: number
	canApplyQtySubmit: number
	canCanceledQty: number
	canceledQty: number
	code: string
	commodityCode: string
	commodityId: number
	commodityModel: string
	commodityQty: number
	commodityVolume: string
	createdBy: number
	createdTime: string
	deliveryPlanItemStatus: number
	deliveryType: number
	erpLineCode: string
	erpOrderCode: string
	erpOrderCodeSubmit: string
	id: number
	idList: any[]
	issueStatus: number
	issueTime: string
	issueType: number
	omsOrderItemCode: string
	orderDeliveryInfoCode: string
	orderDeliveryInfoDetailCode: string
	orderDeliveryInfoDetailId: number
	orderDeliveryInfoDetailIdList: any[]
	orderDeliveryInfoId: number
	orderInfoCode: string
	orderInfoId: number
	originalDeliveryPlanItemId: number
	redevelopmentStatus: string
	refusedSignQty: number
	releaseQty: number
	remark: string
	shippedQty: number
	signedQty: number
	supplier: number
	totalCommodityVolume: string
	updatedBy: number
	updatedTime: string
	warehouseCode: string
}

export interface IDeliveryCancelApplyInfo {
	cancelApplyId: number
	createdBy: number
	createdByName: string
	orderDeliveryInfoCode: string
	orderDeliveryInfoId: number
	orderFileDTO: IOrderFileDTO
	orderdeliveryPlanItemDTOList: IOrderdeliveryPlanItem[]
	reason: string
    deliveryInfoType: number
}

export interface IDeliveryCancelApplyResultItem {
	commodityCode: string
	errorMessage: string
	orderDeliveryPlanItemCode: string
}

export interface IDeliveryCancelApplyResult {
	errorMessage: string
	resultDTOList: IDeliveryCancelApplyResultItem[]
}

export interface IDeliveryCancelApplyListItem {
	applyCode: string;
	cancelStatus: number;
	cancelStatusName: string;
	createdBy: number;
	createdByName: string;
	createdTime: string;
	customerName: string;
	finishTime: string;
	id: number;
	isAssignee: boolean;
	orderDeliveryInfoCode: string;
	orderDeliveryInfoId: number;
	processInstanceId: string;
	reason: string;
	refundAmount: number;
	refundStatus: number;
	refundStatusName: string;
	remark: string;
	statusActionList: any[];
	taskName: string;
	totalCancelQty: number;
	updatedBy: number;
	updatedTime: string;
}

export interface IOrderDeliveryInfoCancelApplyDetailDTOList {
	allocatedQty: number;
	applyCancelQty: number;
	canCanceledQty: number;
	canceledQty: number;
	commodityCode: string;
	commodityModel: string;
	commodityQty: number;
	deliveryInfoCode: string;
	deliveryPlanItemCode: string;
	deliveryPlanItemStatus: number;
	deliveryPlanItemStatusName: string;
	erpOrderCode: string;
	omsOrderItemCode: string;
	releaseQty: number;
	shippedQty: number;
	warehouseCode: string;
}

export interface IOrderDeliveryInfoCancelFailRecordDTOList {
	cancelApplyId: number;
	commodityModel: string;
	createdBy: number;
	createdTime: string;
	deliveryPlanItemCode: string;
	id: number;
	orderDeliveryPlanItemId: number;
	reason: string;
	remark: string;
	updatedBy: number;
	updatedTime: string;
}

export interface IOrderDeliveryInfoCancelProgressDTOList {
	cancelApplyId: number;
	content: string;
	createdBy: number;
	createdTime: string;
	id: number;
	remark: string;
	updatedBy: number;
	updatedTime: string;
}

export interface IOrderFileDTOList {
	classification: number;
	createdBy: number;
	createdTime: string;
	id: number;
	isDeleted: number;
	name: string;
	ossUrl: string;
	remark: string;
	size: number;
	source: number;
	sourceId: number;
	updatedBy: number;
	updatedTime: string;
}

export interface IOrderDeliveryCancelApplyDetail {
	createdBy: number;
	createdByName: string;
	orderDeliveryInfoCancelApplyDetailDTOList: IOrderDeliveryInfoCancelApplyDetailDTOList[];
	orderDeliveryInfoCancelFailRecordDTOList: IOrderDeliveryInfoCancelFailRecordDTOList[];
	orderDeliveryInfoCancelProgressDTOList: IOrderDeliveryInfoCancelProgressDTOList[];
	orderFileDTOList: IOrderFileDTOList[];
	reason: string;
    applyCode?: string
}