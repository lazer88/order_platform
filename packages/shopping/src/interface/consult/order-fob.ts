/**
 * ConsultDispatchRuleCheckResultVO
 * 咨询单-派单规则校验结果传输对象
 */
export interface IConsultDispatchRuleCheckResultVO {
  /** 校验结果，为true校验通过，false则校验失败 */
  checkResult?: boolean;
  /** 失败的提示语句，失败时有值 */
  failMessage?: string;
  /** 失败的商品类目路径，失败时有值 */
  failedCategoryPathNameList?: string[];
}
/** 咨询单派单规则校验-数据传输对象 */
export interface ICheckDispatchRulerUsingPOSTParams {
  /** 商品类目id列表 */
  categoryIdList?: number[];
  /**
   * 咨询单类型（数据字典consult_type：1-产品选型咨询，2-其他技术咨询，3-货期咨询，4-货期+价格咨询，5-价格咨询，6-暖通设计方案咨询）
   * @format int32
   */
  consultType?: number;
  /**
   * 关联商机的所属渠道类型（数据字典channel_company_type）
   * @format int32
   */
  opptyChannelOutletsType?: number;
  /**
   * 组织id
   * @format int64
   */
  orgId?: number;
  /**
   * 项目id
   * @format int32
   */
  projectId?: number;
  /**
   * 关联项目的总部参与方式:1-总部直签，2-总部代签，3-总部直签工程商，4-销售公司直接操作）
   * @format int32
   */
  projectParticipationMode?: number;
  remark?: string;
  /** @format int64 */
  updatedBy?: number;
  /** @format date-time */
  updatedTime?: string;
}
