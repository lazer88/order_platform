import { get, post, del, COMMODITY_API, ORDER_CLIENT_API } from '@/api/request'

// 获取商详信息
export const mallCommodityDetail = (id: number) => get(`${COMMODITY_API}/mallCommodityDetail/${id}`)

// 立即购买检查
export const buyNowCheck = (data: { commodityId: number; orderQuantity: number }) =>
	post(`${COMMODITY_API}/mallCommodityDetail/buyNowCheck`, { data })

// 订单结算 拆单接口
export const orderSettle = (data: any) => post(`${ORDER_CLIENT_API}/orderInfo/orderSettle`, { data })

// 我要定制检查
export const customCheck = (id: number) => get(`${COMMODITY_API}/mallCommodityDetail/customCheck/${id}`)

// 定制加购 根据商品id获取非标点信息
export const getItemListByCommodityId = (id: number) =>
	get(`${COMMODITY_API}/commodityNonstandardPointItem/getItemListByCommodityId/${id}`)

// 定制加购
export const shoppingCartAdd = (data: any) => post(`${COMMODITY_API}/shoppingCart/add`, { data })

// 商品是否可自定义定制检查
export const userCustomizableCheck = (data: { commodityId: number }) =>
	get(`${COMMODITY_API}/mallCommodityDetail/userCustomizableCheck/${data.commodityId}`, { data })
