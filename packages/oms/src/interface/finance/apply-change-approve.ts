/** 预报单查看-调价记录VO */
export interface IGetAdjustPriceForChangeApplyUsingGETRes {
  /**
   * 调价人ID
   * @format int64
   */
  adjustBy?: number;
  /** 调价人姓名 */
  adjustByName?: string;
  /** 调价记录明细集合 */
  adjustPriceItemVOList?: IGetAdjustPriceForChangeApplyUsingGETResAdjustPriceItemVOListListItem[];
  /**
   * 调价时间
   * @format date-time
   */
  adjustTime?: string;
  /** 节点名称 */
  nodeName?: string;
}
/**
 * AdjustPriceItemVO
 * 调价记录明细
 */
export interface IGetAdjustPriceForChangeApplyUsingGETResAdjustPriceItemVOListListItem {
  /** 调整后单价 */
  adjustAfterPrice?: string;
  /** 调整前单价 */
  adjustBeforePrice?: string;
  /** 申请单价(变更单价) */
  applicationUnitPrice?: string;
  /** 商品编码 */
  commodityCode?: string;
  /** 商品型号 */
  commodityModel?: string;
  /** 生产用编码 */
  productionCode?: string;
}
/**
 * ForecastQuotationApplyVO
 * 预报单-申请信息VO
 */
export interface IForecastQuotationApplyVO {
  /** 申请原因 */
  applicationReason?: string;
  /** 附件集合 */
  attachmentFileVOList?: IForecastQuotationApplyVOAttachmentFileVOListListItem[];
  /** 合同文件 */
  contractFile?: any;
  /**
   * 合同ID
   * @format int64
   */
  contractId?: number;
  /** 合同名称 */
  contractName?: string;
  /**
   * 合同选项-数据字典finance_price_application_contract_option的枚举值
   * @format int32
   */
  contractOption?: number;
  /** 对口业务科室名称 */
  correspondingBusinessDeptName?: string;
  /**
   * 预计提货时间
   * @format date-time
   */
  estimateDeliveryTime?: string;
  /** 说明文件 */
  explainFile?: any;
  /**
   * 是否申请特批，0-否，1-是
   * @format int32
   */
  isSpecialApproval?: number;
  /** 价格编号 */
  priceCode?: string;
  /**
   * 项目ID，非空表示有关联项目
   * @format int64
   */
  projectId?: number;
  /** 项目名称 */
  projectName?: string;
  /**
   * 场景类型，数据字典dict_code为finance_price_application_scene_type的枚举值
   * @format int32
   */
  sceneType?: number;
  /** 特批文件 */
  specialFileVO?: any;
}
/**
 * FinanceFileVO
 * 文件VO
 */
export interface IForecastQuotationApplyVOAttachmentFileVOListListItem {
  /**
   * 分类，数据字典dict_code为finance_file_classification的枚举值
   * @format int32
   */
  classification?: number;
  /**
   * 主键
   * @format int64
   */
  id?: number;
  /** 原始文件名称 */
  name?: string;
  /** OSS文件路径 */
  ossUrl?: string;
  /**
   * 文件大小，byte单位
   * @format int64
   */
  size?: number;
  /**
   * 文件来源，数据字典dict_code为finance_file_source的枚举值
   * @format int32
   */
  source?: number;
  /**
   * 来源ID，根据文件来源source确定含义
   * @format int64
   */
  sourceId?: number;
  /**
   * 文件类型，数据字典dict_code为finance_file_type的枚举值
   * @format int32
   */
  type?: number;
}
/**
 * FinanceAssociateProjectVO
 * 财务-关联项目信息
 */
export interface IFinanceAssociateProjectVO {
  /** 投标总价 */
  bidTotalPrice?: string;
  /**
   * 业务id，根据type确定具体业务
   * @format int64
   */
  businessId?: number;
  /**
   * 业务类型，数据字典dict_code为finance_business_type的枚举值
   * @format int32
   */
  businessType?: number;
  /** 客户名称 (项目关联的客户名称) */
  customerName?: string;
  /** 工程合同总造价 */
  engineeringContractTotalCost?: string;
  /**
   * 主键
   * @format int64
   */
  id?: number;
  /** 安装费 */
  installationFee?: string;
  /** 是否总部签订战略客户， false-否， true-是 */
  isStrategicHeadquartersCustomer?: boolean;
  /** 付款条件 */
  paymentTermVOList?: IFinanceAssociateProjectVOPaymentTermVOListListItem[];
}
/**
 * PaymentTermVO
 * 财务-关联项目信息
 */
export interface IFinanceAssociateProjectVOPaymentTermVOListListItem {
  /** 比例 */
  ratio?: string;
  /** 结算方式, 数据字典contract_performance_clause_settlement_method的枚举值 */
  settlementMethod?: string;
  /**
   * 条款, 数据字典contract_terms_type的枚举值
   * @format int32
   */
  termType?: number;
}
/**
 * ForecastQuotationChangeApplyBriefVO
 * 预报单变更申请简要VO
 */
export interface IForecastQuotationChangeApplyBriefVO {
  /**
   * 申请人ID
   * @format int64
   */
  applicantId?: number;
  /** 申请人姓名 */
  applicantName?: string;
  /**
   * 申请时间
   * @format date-time
   */
  applicationTime?: string;
  /** 变更说明 */
  changeDescription?: string;
  /**
   * 主键
   * @format int64
   */
  id?: number;
  /** 是否审批通过, false-否， true-是 */
  isApprovalPass?: boolean;
  /** 当前版本号 */
  version?: string;
}
/**
 * ForecastQuotationChangeApplyItemApprovalVO
 * 预报单变更申请明细审批单VO
 */
export interface IForecastQuotationChangeApplyItemApprovalVO {
  /** 调整单价 */
  adjustPrice?: number;
  /** 调整差价(元)(相比变更单价) */
  adjustPriceDiffApplicationUnitPrice?: number;
  /** 调整总额(元) */
  adjustTotalAmount?: number;
  /** 调整差额(元)(相比变更总额) */
  adjustTotalAmountDiffApplicationTotalAmount?: number;
  /**
   * 已使用数量（快照）
   * @format int32
   */
  alreadyUsedQuantity?: number;
  /**
   * 变更数量
   * @format int32
   */
  applicationQuantity?: number;
  /** 变更总额(元) */
  applicationTotalAmount?: number;
  /** 变更单价(元) */
  applicationUnitPrice?: number;
  /** 调整点位(基于变更单价) */
  applicationUnitPriceAdjustPoint?: number;
  /** 定价点位(基于变更单价) */
  applicationUnitPriceFixedUnitPricePoint?: number;
  /** 批复提货方单价 */
  approvedConsignorUnitPrice?: number;
  /**
   * 批复数量
   * @format int32
   */
  approvedQuantity?: number;
  /** 批复总额(元) */
  approvedTotalAmount?: number;
  /** 批复单价 */
  approvedUnitPrice?: number;
  /**
   * 属性，数据字典dict_code为commodity_attribute的枚举值
   * @format int32
   */
  attribute?: number;
  /**
   * 变更申请ID
   * @format int64
   */
  changeApplyId?: number;
  /**
   * 变更类型,1-新增,2-更改,3-删除，4-无变更
   * @format int32
   */
  changeType?: number;
  /**
   * 商品业务分类，数据字典dict_code为global_business_classification的枚举值
   * @format int32
   */
  commodityClassification?: number;
  /** 商品编码 */
  commodityCode?: string;
  /**
   * 商品id
   * @format int64
   */
  commodityId?: number;
  /** 商品型号 */
  commodityModel?: string;
  /**
   * 商品来源，数据字典finance_forecast_quotation_commodity_source的枚举值，1-商城商品,2-咨询单商品
   * @format int32
   */
  commoditySource?: number;
  /** 商品规格 */
  commoditySpecificationList?: IForecastQuotationChangeApplyItemApprovalVOCommoditySpecificationListListItem[];
  /** 变更提货方单价 */
  consignorUnitPrice?: number;
  /**
   * 咨询单id(目前只有货期咨询)
   * @format int64
   */
  consultId?: number;
  /** 咨询单条目编码(询价单子单号，目前只有货期咨询) */
  consultItemCode?: string;
  /**
   * 咨询单条目id(目前只有货期咨询)
   * @format int64
   */
  consultItemId?: number;
  /** 变更合同总额(元) */
  contractTotalAmount?: number;
  /** 变更合同单价 */
  contractUnitPrice?: number;
  /**
   * 申报类型，数据字典finance_forecast_quotation_declaration_type
   * @format int32
   */
  declarationType?: number;
  /** 展示名称 */
  displayName?: string;
  /** 变更执行方总额(元) */
  executorTotalAmount?: number;
  /** 变更执行方单价 */
  executorUnitPrice?: number;
  /** 定价总额(元) */
  fixedTotalAmount?: number;
  /** 定价差额(元)(相比变更总额) */
  fixedTotalAmountDiffApplicationTotalAmount?: number;
  /** 定价单价 */
  fixedUnitPrice?: number;
  /** 定价差价(元)(相比变更单价) */
  fixedUnitPriceDiffApplicationUnitPrice?: number;
  /**
   * 预报单ID
   * @format int64
   */
  forecastQuotationId?: number;
  /**
   * 预报清单ID
   * @format int64
   */
  forecastQuotationPriceListId?: number;
  /**
   * 变更申请明细ID
   * @format int64
   */
  id?: number;
  /**
   * 询价单id
   * @format int64
   */
  inquiryId?: number;
  /** 询价单条目编码(询价单号) */
  inquiryItemCode?: string;
  /**
   * 询价单条目id
   * @format int64
   */
  inquiryItemId?: number;
  /**
   * 询价单类型,1-价格咨询, 2-货期咨询
   * @format int32
   */
  inquiryType?: number;
  /**
   * 是否定制，0-否，1-是
   * @format int32
   */
  isCustomization?: number;
  /** 原批复提货方单价(元) */
  originApprovedConsignorUnitPrice?: number;
  /**
   * 原批复数量
   * @format int32
   */
  originApprovedQuantity?: number;
  /** 原批复总额(元) */
  originApprovedTotalAmount?: number;
  /** 原批复单价(元) */
  originApprovedUnitPrice?: number;
  /** 原合同总额(元) */
  originContractTotalAmount?: number;
  /** 原合同单价(元) */
  originContractUnitPrice?: number;
  /** 原执行方总额(元) */
  originExecutorTotalAmount?: number;
  /** 原执行方单价 */
  originExecutorUnitPrice?: number;
  /** 生产用编码 */
  productionCode?: string;
  /**
   * 生产用编码配置id(商品属性配置id)
   * @format int64
   */
  productionCodeId?: number;
  /**
   * 资源品类，数据字典finance_forecast_quotation_resource_category
   * @format int32
   */
  resourceCategory?: number;
  /** 相近机型编码 */
  similarCode?: string;
  /** 相近机型型号 */
  similarModel?: string;
  /** 基准价 */
  standardPrice?: number;
  /** 调整点位(基于基准价) */
  standardPriceAdjustPoint?: number;
  /** 定价点位(基于基准价) */
  standardPriceFixedUnitPricePoint?: number;
  /** 浮动点位(基于基准价) */
  standardPriceFloatPoint?: number;
  /** 单位 */
  unit?: string;
}
/**
 * CommoditySpecificationVO
 * 商品规格
 */
export interface IForecastQuotationChangeApplyItemApprovalVOCommoditySpecificationListListItem {
  /** 属性名称 */
  name?: string;
  /**
   * 商品属性主表ID
   * @format int64
   */
  propertyId?: number;
  /**
   * 商品属性值ID
   * @format int64
   */
  propertyItemId?: number;
  /** 属性值 */
  value?: string;
}
/** 预报单查看-执行区域 */
export interface IGetRegionScopeForChangeApplyForApprovalUsingGETRes {
  /**
   * 渠道网点ID
   * @format int64
   */
  channelOutletsId?: number;
  /** 渠道网点名称 */
  channelOutletsName?: string;
  /** 网点对应的商用区域所在地 */
  commercialAreaLocation?: string;
}
/** 预报单查看-简要信息 */
export interface IGetSummaryInfoForChangeApplyForApprovalUsingGETRes {
  /**
   * 申请方ID
   * @format int64
   */
  applicantId?: number;
  /** 申请方名称 */
  applicantName?: string;
  /**
   * 申请方类型，数据字典finance_forecast_quotation_applicant_type的枚举值
   * @format int32
   */
  applicantType?: number;
  /** 申请原因 */
  applicationReason?: string;
  /** 预报单号(编码) */
  code?: string;
  /**
   * 提货方渠道网点id
   * @format int64
   */
  consignorChannelOutletsId?: number;
  /** 合同文件 */
  contractFile?: any;
  /**
   * 合同ID
   * @format int64
   */
  contractId?: number;
  /** 合同名称 */
  contractName?: string;
  /**
   * 合同选项-数据字典finance_price_application_contract_option的枚举值
   * @format int32
   */
  contractOption?: number;
  /**
   * 业务科室ID
   * @format int64
   */
  correspondingBusinessDeptId?: number;
  /**
   * 结束时间
   * @format date-time
   */
  endTime?: string;
  /**
   * 预计提货时间
   * @format date-time
   */
  estimateDeliveryTime?: string;
  /**
   * 执行方（渠道网点id或者客户id，执行主体来源为签约主体时按格力渠道处理）
   * @format int64
   */
  executiveSubject?: number;
  /**
   * 执行主体来源(1:用户配置的签约主体,2:用户所在的渠道网点+销售体系的下级网点，3:直签工程商客户)
   * @format int32
   */
  executiveSubjectSource?: number;
  /** 说明文件 */
  explainFile?: any;
  /**
   * 主键
   * @format int64
   */
  id?: number;
  /**
   * 是否审批通过，0-否，1-是
   * @format int32
   */
  isApprovalPass?: number;
  /**
   * 是否申请特批，0-否，1-是
   * @format int32
   */
  isSpecialApproval?: number;
  /**
   * 所属人ID
   * @format int64
   */
  ownerId?: number;
  /** 所属人 */
  ownerName?: string;
  /**
   * 所属组织ID
   * @format int64
   */
  ownerOrgId?: number;
  /** 所属组织 */
  ownerOrgName?: string;
  /** 价格编号 */
  priceCode?: string;
  /** 流程实例ID，跳转审批单使用 */
  processInstanceId?: string;
  /**
   * 产品线value，数据字典dict_code为commodity_product_line_value的枚举值
   * @format int32
   */
  productLineValue?: number;
  /** 项目编号 */
  projectCode?: string;
  /**
   * 项目ID，非空表示有关联项目
   * @format int64
   */
  projectId?: number;
  /** 项目名称 */
  projectName?: string;
  /**
   * 受理方-渠道网点ID
   * @format int64
   */
  receiverChannelOutletsId?: number;
  /**
   * 受理方公司id
   * @format int64
   */
  receiverCompanyId?: number;
  /** 受理方-公司名称 */
  receiverCompanyName?: string;
  /**
   * 区域范围, 数据字典finance_forecast_quotation_region_scope_config的枚举值
   * @format int32
   */
  regionScopeConfig?: number;
  /**
   * 场景类型，数据字典dict_code为finance_forecast_quotation_scene_type的枚举值
   * @format int32
   */
  sceneType?: number;
  /** 提货方!=受理方条件 */
  showFlagA?: boolean;
  /** (场景类型=渠道公司申报 &&【关联项目的执行单位=申请方的下级渠道网点】) || (场景类型=总部战略项目申报 &&【执行方 != 提货方】&&【执行方来源 != 客户(即直签工程商)】)条件 */
  showFlagB?: boolean;
  /**
   * 开始时间
   * @format date-time
   */
  startTime?: string;
  /**
   * 状态，数据字典dict_code为finance_forecast_quotation_status的枚举值
   * @format int32
   */
  status?: number;
}

/**
 * ForecastQuotationChangeApplyItemVO
 * 预报单变更申请明细VO
 */
export interface IForecastQuotationChangeApplyItemVO {
  /** 调整单价 */
  adjustPrice?: number;
  /**
   * 已使用数量（快照）
   * @format int32
   */
  alreadyUsedQuantity?: number;
  /**
   * 申请数量（变更数量）
   * @format int32
   */
  applicationQuantity?: number;
  /** 申请单价（变更单价） */
  applicationUnitPrice?: number;
  /** 批复提货方单价 */
  approvedConsignorUnitPrice?: number;
  /**
   * 批复数量
   * @format int32
   */
  approvedQuantity?: number;
  /** 批复单价 */
  approvedUnitPrice?: number;
  /**
   * 属性，数据字典dict_code为commodity_attribute的枚举值
   * @format int32
   */
  attribute?: number;
  /**
   * 变更申请ID
   * @format int64
   */
  changeApplyId?: number;
  /**
   * 变更类型,1-新增,2-更改,3-删除，4-无变更
   * @format int32
   */
  changeType?: number;
  /**
   * 商品业务分类，数据字典dict_code为global_business_classification的枚举值
   * @format int32
   */
  commodityClassification?: number;
  /** 商品编码 */
  commodityCode?: string;
  /**
   * 商品id
   * @format int64
   */
  commodityId?: number;
  /** 商品型号 */
  commodityModel?: string;
  /**
   * 商品来源，数据字典finance_forecast_quotation_commodity_source的枚举值，1-商城商品,2-咨询单商品
   * @format int32
   */
  commoditySource?: number;
  /** 商品规格 */
  commoditySpecificationList?: IForecastQuotationChangeApplyItemVOCommoditySpecificationListListItem[];
  /** 提货方单价（变更提货方单价） */
  consignorUnitPrice?: number;
  /**
   * 咨询单id(目前只有货期咨询)
   * @format int64
   */
  consultId?: number;
  /** 咨询单条目编码(询价单子单号，目前只有货期咨询) */
  consultItemCode?: string;
  /**
   * 咨询单条目id(目前只有货期咨询)
   * @format int64
   */
  consultItemId?: number;
  /** 合同单价（变更合同单价） */
  contractUnitPrice?: number;
  /** 展示名称 */
  displayName?: string;
  /** 执行方单价（变更执行方单价） */
  executorUnitPrice?: number;
  /** 定价单价 */
  fixedUnitPrice?: number;
  /**
   * 预报单ID
   * @format int64
   */
  forecastQuotationId?: number;
  /**
   * 预报清单ID
   * @format int64
   */
  forecastQuotationPriceListId?: number;
  /**
   * 变更申请明细ID
   * @format int64
   */
  id?: number;
  /**
   * 询价单id
   * @format int64
   */
  inquiryId?: number;
  /** 询价单条目编码(询价单号) */
  inquiryItemCode?: string;
  /**
   * 询价单条目id
   * @format int64
   */
  inquiryItemId?: number;
  /**
   * 询价单类型,1-价格咨询, 2-货期咨询
   * @format int32
   */
  inquiryType?: number;
  /**
   * 是否定制，0-否，1-是
   * @format int32
   */
  isCustomization?: number;
  /** 原批复提货方单价 */
  originApprovedConsignorUnitPrice?: number;
  /**
   * 原批复数量
   * @format int32
   */
  originApprovedQuantity?: number;
  /** 原批复单价 */
  originApprovedUnitPrice?: number;
  /** 原合同单价 */
  originContractUnitPrice?: number;
  /** 原执行方单价 */
  originExecutorUnitPrice?: number;
  /** 生产用编码 */
  productionCode?: string;
  /**
   * 生产用编码配置id(商品属性配置id)
   * @format int64
   */
  productionCodeId?: number;
  /** 相近机型编码 */
  similarCode?: string;
  /** 相近机型型号 */
  similarModel?: string;
  /** 基准价 */
  standardPrice?: number;
  /** 单位 */
  unit?: string;
  selectedKey?: string
}
/**
 * CommoditySpecificationVO_1
 * 商品规格
 */
export interface IForecastQuotationChangeApplyItemVOCommoditySpecificationListListItem {
  /** 属性名称 */
  name?: string;
  /**
   * 商品属性主表ID
   * @format int64
   */
  propertyId?: number;
  /**
   * 商品属性值ID
   * @format int64
   */
  propertyItemId?: number;
  /** 属性值 */
  value?: string;
}
/**
 * ForecastQuotationPriceListMatchDTO
 * 匹配报价清单-入参DTO
 */
export interface IForecastQuotationPriceListMatchDTO {
  /** 无定制要求的商品Key集合 */
  commodityKeyList?: ICommodityKeyListListItem[];
  /**
   * 商品来源，数据字典finance_forecast_quotation_commodity_source的枚举值，1-商城商品,2-咨询单商品
   * @format int32
   */
  commoditySource?: number;
  /**
   * 预报单ID
   * @format int64
   */
  forecastQuotationId?: number;
  /**
   * 操作类型, 1-新增, 2-编辑
   * @format int32
   */
  operationType?: number;
}
/**
 * FinanceCommodityKey
 * 商品Key
 */
export interface ICommodityKeyListListItem {
  /**
   * 商品ID
   * @format int64
   */
  commodityId?: number;
  /**
   * 生产用编码ID
   * @format int64
   */
  productionCodeId?: number;
}