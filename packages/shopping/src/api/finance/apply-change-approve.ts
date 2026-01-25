import { FINANCE_API, get, post } from '@/api/request';
import { IFinanceAssociateProjectVO, IForecastQuotationApplyVO, IForecastQuotationChangeApplyBriefVO, IForecastQuotationChangeApplyItemApprovalVO, IForecastQuotationChangeApplyItemVO, IForecastQuotationPriceListMatchDTO, IGetAdjustPriceForChangeApplyUsingGETRes, IGetRegionScopeForChangeApplyForApprovalUsingGETRes, IGetSummaryInfoForChangeApplyForApprovalUsingGETRes } from '@/interface/finance/apply-change-approve';

/**
* No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetAdjustPriceForChangeApply
 * @summary 变更申请-审批单-调价记录
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getAdjustPriceForChangeApply/{changeApplyId}
 * @secure
 * @response `200` `IGetGetAdjustPriceForChangeApplyData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getAdjustPriceForChangeApply = (changeApplyId: number) =>
  get<IGetAdjustPriceForChangeApplyUsingGETRes[]>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getAdjustPriceForChangeApply/${changeApplyId}`,
  );
/**
 * No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetApplyInfoForChangeApplyForApproval
 * @summary 变更申请-审批单-申请信息
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getApplyInfoForChangeApplyForApproval/{changeApplyId}
 * @secure
 * @response `200` `IGetGetApplyInfoForChangeApplyForApprovalData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getApplyInfoForChangeApplyForApproval = (
  changeApplyId: number,
) =>
  get<IForecastQuotationApplyVO>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getApplyInfoForChangeApplyForApproval/${changeApplyId}`,
  );
/**
 * No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetAssociatedProjectsForChangeApplyForApproval
 * @summary 变更申请-审批单-项目信息
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getAssociatedProjectsForChangeApplyForApproval/{changeApplyId}
 * @secure
 * @response `200` `IGetGetAssociatedProjectsForChangeApplyForApprovalData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getAssociatedProjectsForChangeApplyForApproval = (
  changeApplyId: number,
) =>
  get<IFinanceAssociateProjectVO>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getAssociatedProjectsForChangeApplyForApproval/${changeApplyId}`,
  );
/**
 * No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetChangeApplyBriefForApproval
 * @summary 变更申请-审批单-变更申请简要
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getChangeApplyBriefForApproval/{changeApplyId}
 * @secure
 * @response `200` `IGetGetChangeApplyBriefForApprovalData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getChangeApplyBriefForApproval = (changeApplyId: number) =>
  get<IForecastQuotationChangeApplyBriefVO>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getChangeApplyBriefForApproval/${changeApplyId}`,
  );
/**
 * No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetChangeApplyItemByApplyIdForApproval
 * @summary 变更申请-审批单-预报清单
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getChangeApplyItemByApplyIdForApproval/{changeApplyId}
 * @secure
 * @response `200` `IGetGetChangeApplyItemByApplyIdForApprovalData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getChangeApplyItemByApplyIdForApproval = (
  changeApplyId: number,
) =>
  get<IForecastQuotationChangeApplyItemApprovalVO[]>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getChangeApplyItemByApplyIdForApproval/${changeApplyId}`,
  );
/**
 * No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetRegionScopeForChangeApplyForApproval
 * @summary 变更申请-审批单-执行区域
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getRegionScopeForChangeApplyForApproval/{changeApplyId}
 * @secure
 * @response `200` `IGetGetRegionScopeForChangeApplyForApprovalData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getRegionScopeForChangeApplyForApproval = (
  changeApplyId: number,
) =>
  get<IGetRegionScopeForChangeApplyForApprovalUsingGETRes[]>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getRegionScopeForChangeApplyForApproval/${changeApplyId}`,
  );
/**
 * No description
 *
 * @tags 预报管理-变更申请-审批
 * @name GetGetSummaryInfoForChangeApplyForApproval
 * @summary 变更申请-审批单-简要信息
 * @request GET:/admin-api/v1/financeForecastQuotationChangeApplyApproval/getSummaryInfoForChangeApplyForApproval/{changeApplyId}
 * @secure
 * @response `200` `IGetGetSummaryInfoForChangeApplyForApprovalData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getSummaryInfoForChangeApplyForApproval = (
  changeApplyId: number,
) =>
  get<IGetSummaryInfoForChangeApplyForApprovalUsingGETRes>(
    `${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getSummaryInfoForChangeApplyForApproval/${changeApplyId}`,
  );

/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name CreateGetPriceCatalogForAddChangeApply
 * @summary 匹配预报清单-变更申请适用
 * @request POST:/admin-api/v1/financeForecastQuotation/getPriceCatalogForAddChangeApply/{forecastQuotationId}
 * @secure
 * @response `200` `ICreateGetPriceCatalogForAddChangeApplyData` OK
 * @response `201` `void` Created
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getPriceCatalogForAddChangeApply = (
  forecastQuotationId: string,
  dto: IForecastQuotationPriceListMatchDTO,
) =>
  post<IForecastQuotationChangeApplyItemVO[]>(
    `${FINANCE_API}/financeForecastQuotation/getPriceCatalogForAddChangeApply/${forecastQuotationId}`,
    { data: dto },
  );