
// 场景类型枚举
export enum SceneType {
    CHANNEL = 'channel', // 渠道公司申报
    HEADQUARTERS_OPERATION = 'headquarters_operation', // 总部经营部门申报
    HEADQUARTERS_STRATEGY = 'headquarters_strategy', // 总部战略项目申报
}

// 审批状态
export enum ApprovalStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
}

// 核价状态
export enum PriceReviewStatus {
    COMPLETED = '已完成核价',
    FINANCIAL_REVIEW = '财务审核',
    NOT_TO_FINANCE = '未到财务',
}

// 生产用编码信息
export interface ProductionCodeInfo {
    code: string;
    isBasePrice: boolean; // 是否为基准价定价编码
    priceStatus?: PriceReviewStatus;
    isTopCode?: boolean; // 是否为顶码
}

// 规格信息
export interface SpecificationInfo {
    displayName: string;
    attributes?: string;
}

// 预报单数据行
export interface ForecastDataItem {
    id: string | number;
    status?: 'enabled' | 'disabled'; // 状态
    isApproved: boolean; // 是否已审批通过
    sceneType: SceneType; // 场景类型

    // 关联信息
    consultationOrder?: string; // 关联咨询单
    quotationOrder?: string; // 关联报价单

    // 商品信息
    productModel: string; // 商品型号
    productCode?: string; // 商品编码
    specification?: SpecificationInfo; // 规格信息
    productionCodes?: ProductionCodeInfo[]; // 生产用编码
    unit: string; // 单位
    isStandard: string; // 是否标品
    isCustomized: string; // 是否定制

    // 询价信息
    inquiryNumber?: string; // 询价单号

    // 批复信息
    approvedQuantity?: number; // 批复数量
    approvedUnitPrice?: number; // 批复单价
    approvedPickupUnitPrice?: number; // 批复提货方单价

    // 用量信息
    usedQuantity?: number; // 已用数量

    // 申请信息
    applyQuantity: number; // 申请数量
    applyUnitPrice: number; // 申请单价

    // 浮动点位
    basePrice?: number; // 基准价
    applicantPriceVisible?: boolean; // 申请方价格可见

    // 提货方信息
    pickupParty?: string; // 提货方
    acceptingParty?: string; // 受理方
    pickupUnitPrice?: number; // 提货方单价

    // 执行方信息
    executionParty?: string; // 执行方
    executionSource?: string; // 执行方来源
    executionUnit?: string; // 执行单位
    executionUnitPrice?: number; // 执行方单价

    // 合同信息
    contractUnitPrice?: number; // 合同单价

    // 相近机型
    similarModel?: string; // 相近机型型号
    similarModelCode?: string; // 相近机型编码
}

// 列配置接口
export interface ForecastColumnConfig {
    title: string;
    dataIndex: string;
    key: string;
    width?: number;
    render?: (text: any, record: ForecastDataItem, index: number) => React.ReactNode;
    shouldShow?: (sceneType: SceneType, record?: ForecastDataItem) => boolean;
    ellipsis?: boolean;
}



// 修改类型枚举
export enum ModificationType {
    ADD_PRODUCT = '新增商品',
    MODIFY_PRICE = '修改价格',
    MODIFY_QUANTITY = '修改数量',
    DELETE_PRODUCT = '删除商品',
}

// 修改记录数据项
export interface ModificationRecordItem {
    id: string | number;
    modificationType: ModificationType; // 修改类型
    productModel: string; // 商品型号
    productCode?: string; // 商品编码
    productionCode?: string; // 生产用编码
    beforeValue: string | number; // 调整前信息
    afterValue: string | number; // 调整后信息
    modifier: string; // 修改人
    modificationTime: string | Date; // 修改时间
}

export interface extensionModalType {
    showBtn: boolean,
    visible: boolean,
    priceIdList: React.Key[]
}