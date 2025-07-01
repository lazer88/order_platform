export interface IConfirmStatementListItem {
	businessName: string;
	createdTime: string;
	flowStatus: number;
	id: number;
	inAccountName: string;
	payerAccountNumber: string;
	payerName: string;
	paymentRecognitionCode: string;
	receiptAmount: number;
	receiptSerialNumber: string;
	receiptTime: string;
}

export interface IConfirmPaymentPageListItem {
	applicantId: number
	applicantName: string
	applicationTime: string
	code: string
	contractName: string
	contractNo: string
	customerName: string
	id: number
	paymentRecognitionStatus: number
	paymentSuccessTime: string
	receiptImageUrl: string
	receiptSerialNumber: string
	receiptTransactionFlowId: number
	status: number
	statusActionList: any[]
	tranSerialNumber: string
    processInstanceId?: string
    processInstanceName?: string
    taskId?: string
}


export interface IFinanceFileDisplayVO {
	classification: number;
	id: number;
	name: string;
	ossUrl: string;
	size: number;
	source: number;
	sourceId: number;
	type: number;
}

export interface IConfirmPaymentDetail {
	contractId: number;
	contractName: string;
	contractNo: string;
	customerArchivesId: number;
	customerId: number;
	customerName: string;
	financeFileDisplayVO: IFinanceFileDisplayVO;
	id: number;
	payAmount: number;
	payTime: string;
	payerAccountNumber: string;
	payerName: string;
	receiptAmount: number;
	receiptSerialNumber: string;
	receiptTime: string;
	receiptTransactionFlowId: number;
	tranSerialNumber: string;
}