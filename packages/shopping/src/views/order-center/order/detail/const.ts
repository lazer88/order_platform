export 	const getOrderStatusColor = (status: number) => {
    const obj: { [key: number]: string } = {
        17: '#45af2e', //已完成
		77: '#503fa6', // 待付款
		80: '#503fa6', // 待发货
		81: '#f3b617', // 部分发货
		82: '#f1761c', // 已发货
		83: '#f3b617', // 部分签收
		84: '#bcbcbc', // 已取消
		121: '#f3b617', // 部分付款
		122: '#f1761d', // 已付款
		124: '#503fa6', // 待接单
		125: '#f3b617', // 接单审批中
		126: '#f03c3c', //已拒单
		127: '#503fa6', //待提货
		128: '#f3b617', //部分提货
		129: '#f1761c', //已提货
		130: '#f1761c' //已接单
    }
    return obj[status]
}
export const getFailType:Record<string, any>={
    1:'订单非待付款状态',
    2:'订单正在支付中'
}
export const beautySpecification = (str: string) => {
	let obj = JSON.parse(str)
	if (obj) {
		let text = obj?.map((i: { name: string, value: string }) => `${i.name}:${i.value}`).join(',')
		return text
	} else {
		return ''
	}
}