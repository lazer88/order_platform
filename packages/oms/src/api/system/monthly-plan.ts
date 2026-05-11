import { get, post, put, COMMODITY_API ,CHANNEL_API,ADMIN_API} from '@/api/request'

// 月计划列表
export const getMonthlyPage = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanConfig/page`, { data })

// 账号的所属公司在渠道网点的下一级所有公司 不传递顶级组织id默认取上下文
export const getSubordinateOutletsList = (data: object) => get(`${CHANNEL_API}/channelOutlets/getSubordinateOutletsList`, { data } )

// 新增
export const MonthlyCreate = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanConfig/create`, { data })

// 详情
export const monthlyDetail = (id: number) => get(`${COMMODITY_API}/commodityMonthPlanConfig/detail/${id}` )

// 编辑获取详情
export const monthlyDetailEdit = (id: number) => get(`${COMMODITY_API}/commodityMonthPlanConfig/detail/edit/${id}` )

// 编辑
export const updateMonthly = (data: object) => put(`${COMMODITY_API}/commodityMonthPlanConfig/edit`, { data })

// 获取月计划配置历史版本列表
export const getHistoryList = (id: number) => get(`${COMMODITY_API}/commodityMonthPlanConfigSnapshot/getSnapshotList/${id}` )

// 获取月计划配置快照详情
export const getSnapshotDetail = (id: number) => get(`${COMMODITY_API}/commodityMonthPlanConfigSnapshot/snapshotDetail/${id}` )

// 获取组条件查询当前组织或及上级组织的产品线信息织产品线列表
export const getCurrentOrgProductLine = (data: object) => post(`${ADMIN_API}/sysOrgProduct/getCurrentOrgProductLine`, { data })

