export enum ModalTypeEnum {
	DELETE = 'DELETE', //  删除
	OPERATE_FAIL = 'OPERATE_FAIL', //  操作失败
	SUBMIT = 'SUBMIT', //  提交确认
	START = 'START', //  启用确认
	DISABLE = 'DISABLE', // 禁用确认
	VOID = 'VOID', //  作废确认
	BATCH_DEL = 'BATCH_DEL',  //  批量删除
	NEW_BATCH_DEL = 'NEW_BATCH_DEL',  //  批量删除
	COVER_PRODUCTS = 'COVER_PRODUCTS',  // 覆盖商品
	OPERATE_FAIL_TABLE = 'OPERATE_FAIL_TABLE', //  操作失败表格
	BATCH_ADJUST_POINT = 'BATCH_ADJUST_POINT',  //  批量调整点位
	BATCH_SET_PRICE = 'BATCH_SET_PRICE',  //  基准价客户范围批量设置价格
	BATCH_SET_PRICE_COEFFICIENT = 'BATCH_SET_PRICE_COEFFICIENT',  //  基准价客户范围批量填写价格系数
	OPERATE_FAIL_TABLE_NEXT = 'OPERATE_FAIL_TABLE_NEXT', //  操作失败表格
}
