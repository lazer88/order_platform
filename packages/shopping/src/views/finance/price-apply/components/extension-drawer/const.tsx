export const DRAWER_TITLE: Record<string, string> = {
    'extension': '申请延期',
    'advanceShipment': '申请提前发货',
}

export const getStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		22: '#503FA6', // 审批中
		23: '#F03C3C', // 已驳回
		24: '#45AF2E', // 已通过
	}
	return obj[status]
}