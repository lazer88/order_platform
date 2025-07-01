const getPaymentStatusColor: { [key: number]: string } = {
	145: '#503FA6', // 待支付
	159: '#F1761C', // 支付中
	160: '#F1761C', // 退款中
	161: '#503FA6', // 待冻结
	162: '#503FA6', // 待解冻
	146: '#45AF2E', // 支付成功
	147: '#F03C3C', // 支付失败
	149: '#B0AEB9', // 取消交易
	148: '#B0AEB9', // 交易关闭
	150: '#503FA6', // 待退款
	151: '#45AF2E', // 退款成功
	152: '#F03C3C', // 退款失败
	157: '#45AF2E', // 解冻成功
	158: '#F03C3C', // 解冻失败
	154: '#45AF2E', // 冻结成功
	155: '#F03C3C' // 冻结失败
}

//  退补单状态
const getReturnOrderStatusColor: { [key: number]: string } = {
	37: '#45AF2E', // 已处理
	138: '#503FA6', // 待处理
	139: '#F1761C' // 处理中
}

//  退补单类型
const returnOrderTypeArr = [
	{
		value: 1,
		typeName: '退',
		amountName: '退差金额',
		signColor: '#503FA6',
		borderColor: '2px solid #503FA6',
		bgColor: '#edebf6'
	},
	{
		value: 2,
		typeName: '补',
		amountName: '补差金额',
		signColor: '#F03C3C',
		borderColor: '2px solid #F03C3C',
		bgColor: '#fdebeb'
	}
]

export { getPaymentStatusColor, getReturnOrderStatusColor, returnOrderTypeArr }
