import {
	get,
	post,
	del,
	put,
	AUTHTOOL_API,
	ADMIN_API,
	COMMODITY_API,
	CHANNEL_API,
	TOOL_ADMIN_API,
	ORDER_API
} from '@/api/request'

// 商品授权分页
export const getProductPage = (data: object) => post(`${AUTHTOOL_API}/toolAuthorization/authorizationPage`, { data })

// 新增授权管理
export const createAuth = (data: object) => post(`${AUTHTOOL_API}/toolAuthorization/create`, { data })

// 删除商品授权信息
export const delProductAuth = (id: number) => del(`${AUTHTOOL_API}/toolAuthorization/deleteAuthorization/${id}`)

// 删除投放管理信息
export const delDelivery = (id: number) => del(`${AUTHTOOL_API}/toolAuthorization/deleteDelivery/${id}`)

// 投放管理列表分页
export const getDeliveryPage = (data: object) => post(`${AUTHTOOL_API}/toolAuthorization/deliveryPage`, { data })

//编辑授权管理
export const doPutEditAuth = (data: object) => put(`${AUTHTOOL_API}/toolAuthorization/edit`, { data })

//查看商品授权详情
export const getAuthProductDetail = (id: number) =>
	get(`${AUTHTOOL_API}/toolAuthorization/getAuthorizationDetail/${id}`)

// 查看投放管理详情
export const getDeliveryDetail = (id: number) => get(`${AUTHTOOL_API}/toolAuthorization/getDeliveryDetail/${id}`)

// 新增授权获取组织树(传入id可置灰)
export const getAuthOrgTree = (data: object) => post(`${ADMIN_API}/org/getRootOrgTree`, { data })

// 新增授权获取员工树(传入id可置灰)
export const getAuthUserTree = (data: object) => post(`${ADMIN_API}/org/getWorkingUserList`, { data })

// 获取商品授权商品类目树
export const getProductTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeByCustomerType`)

// 获取投放管理商品类目树
export const getAuthorizationCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getAuthorizationCategoryTree`)

// 获取当前组织的下级公司列表数据
export const directSubordinatePageList = (params: object) =>
	get(`${CHANNEL_API}/channelOutletsQuery/directSubordinatePageList`, { params })

// 获取商品列表数据
export const getProductList = (data: object) => post(`${COMMODITY_API}/commodity/pageAuthorizationCommodity`, { data })

// 获取被授权的组织id
export const getAuthorizedOrgList = () => get(`${TOOL_ADMIN_API}/toolAuthorization/getAuthorizedOrgList`)

// 获取被授权的账号id列表
export const getAuthorizedUserList = () => get(`${TOOL_ADMIN_API}/toolAuthorization/getAuthorizedUserList`)

// 外仓授权列表
export const getStoreList = (data: object) => post(`${ORDER_API}/orderExternalWarehouseAuthConfig/pageList`, { data })

// 外仓授权创建
export const createStore = (data: object) => put(`${ORDER_API}/orderExternalWarehouseAuthConfig/create`, { data })

// 外仓授权修改
export const editStore = (data: object) => put(`${ORDER_API}/orderExternalWarehouseAuthConfig/edit`, { data })

// 外仓授权详情
export const detailStore = (data: object) => post(`${ORDER_API}/orderExternalWarehouseAuthConfig/detail`, { data })

// 外仓授权详情根据id获取电话号码
export const phoneStoreById = (id: number) =>
	get(`${ORDER_API}/orderExternalWarehouseAuthConfig/getConsigneePhoneNumber`, { params: { id } })

// 外仓修改状态
export const changeStoreStatus = (data: object) =>
	put(`${ORDER_API}/orderExternalWarehouseAuthConfig/updateIsEnable`,{data})
