import { FINANCE_API, get, post } from '@/api/request';
import { ICreateChangeApplyUsingPOSTRes, IFinanceAssociateProjectVO, IFinanceForecastQuotationChangeApplyAddOrUpdateDTO, IForecastQuotationApplyVO, IForecastQuotationChangeApplyItemVO, IForecastQuotationChangeApplyVO, IGetRegionScopeForChangeApplyUsingGET1Res, IGetSummaryInfoForChangeApplyUsingGET1Res } from '@/interface/finance/apply-change';

/**
* No description
 *
 * @tags 预报申请-客户端
 * @name GetGetApplyInfoForChangeApply
 * @summary 申请变更-查看-申请信息
 * @request GET:/admin-api/v1/financeForecastQuotation/getApplyInfoForChangeApply/{forecastQuotationId}
 * @secure
 * @response `200` `IGetGetApplyInfoForChangeApplyData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getApplyInfoForChangeApply = (forecastQuotationId: number) =>
    get<IForecastQuotationApplyVO>(
        `${FINANCE_API}/financeForecastQuotation/getApplyInfoForChangeApply/${forecastQuotationId}`,
    );
/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name GetGetAssociatedProjectsForChangeApply
 * @summary 申请变更-查看-项目信息
 * @request GET:/admin-api/v1/financeForecastQuotation/getAssociatedProjectsForChangeApply/{forecastQuotationId}
 * @secure
 * @response `200` `IGetGetAssociatedProjectsForChangeApplyData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getAssociatedProjectsForChangeApply = (
    forecastQuotationId: number,
) =>
    get<IFinanceAssociateProjectVO>(
        `${FINANCE_API}/financeForecastQuotation/getAssociatedProjectsForChangeApply/${forecastQuotationId}`,
    );
/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name GetGetChangeApplyInfo
 * @summary 申请变更-查看-变更申请
 * @request GET:/admin-api/v1/financeForecastQuotation/getChangeApplyInfo/{forecastQuotationId}
 * @secure
 * @response `200` `IGetGetChangeApplyInfoData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getChangeApplyInfo = (forecastQuotationId: number) =>
    get<IForecastQuotationChangeApplyVO>(
        `${FINANCE_API}/financeForecastQuotation/getChangeApplyInfo/${forecastQuotationId}`,
    );
/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name GetGetRegionScopeForChangeApply
 * @summary 申请变更-查看-执行区域
 * @request GET:/admin-api/v1/financeForecastQuotation/getRegionScopeForChangeApply/{forecastQuotationId}
 * @secure
 * @response `200` `IGetGetRegionScopeForChangeApplyData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getRegionScopeForChangeApply = (forecastQuotationId: number) =>
    get<IGetRegionScopeForChangeApplyUsingGET1Res[]>(
        `${FINANCE_API}/financeForecastQuotation/getRegionScopeForChangeApply/${forecastQuotationId}`,
    );
/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name GetGetSummaryInfoForChangeApply
 * @summary 申请变更-查看-简要信息
 * @request GET:/admin-api/v1/financeForecastQuotation/getSummaryInfoForChangeApply/{forecastQuotationId}
 * @secure
 * @response `200` `IGetGetSummaryInfoForChangeApplyData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getSummaryInfoForChangeApply = (forecastQuotationId: number) =>
    get<IGetSummaryInfoForChangeApplyUsingGET1Res>(
        `${FINANCE_API}/financeForecastQuotation/getSummaryInfoForChangeApply/${forecastQuotationId}`,
    );

/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name CreateCreateChangeApply
 * @summary 新增变更申请
 * @request POST:/admin-api/v1/financeForecastQuotation/createChangeApply
 * @secure
 * @response `200` `ICreateCreateChangeApplyData` OK
 * @response `201` `void` Created
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const createChangeApply = (
    addDTO: IFinanceForecastQuotationChangeApplyAddOrUpdateDTO,
) =>
    post<ICreateChangeApplyUsingPOSTRes>(
        `${FINANCE_API}/financeForecastQuotation/createChangeApply`,
        { data: addDTO },
    );
/**
 * No description
 *
 * @tags 预报申请-客户端
 * @name GetGetPriceCatalogForChangeApply
 * @summary 申请变更-查看-预报清单
 * @request GET:/admin-api/v1/financeForecastQuotation/getPriceCatalogForChangeApply
 * @secure
 * @response `200` `IGetGetPriceCatalogForChangeApplyData` OK
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const getPriceCatalogForChangeApply = (params: {
    forecastQuotationId: number
    operationType: number
}) =>
    get<IForecastQuotationChangeApplyItemVO[]>(
        `${FINANCE_API}/financeForecastQuotation/getPriceCatalogForChangeApply`, {
        params
    }
    );

export const updateChangeApply = (
    addDTO: IFinanceForecastQuotationChangeApplyAddOrUpdateDTO,
) =>
    post<ICreateChangeApplyUsingPOSTRes>(
        `${FINANCE_API}/financeForecastQuotation/updateChangeApply`,
        { data: addDTO },
    );

// 预报单-预报清单-导入-下载模板
export const getPreApplyImportTemplate = (params: any) =>
    get(
        `${FINANCE_API}/financeForecastQuotation/import/getChangeApplyPriceListImportTemplate`, {
        params
    }
    );
export const importPreApplyFile = (
    addDTO: any,
) =>
    post<ICreateChangeApplyUsingPOSTRes>(
        `${FINANCE_API}/financeForecastQuotation/import/executeChangeApplyImportPriceList`,
        { data: addDTO },
    );

// 导入-获取导入成功数据
export const getPriceSuccessData = (params: object) =>
    get(`${FINANCE_API}/financeForecastQuotation/import/getChangeApplyImportCommodityList`, { params })

// 导入-下载失败记录
export const downloadPreApplyFailRecord = (params: object) =>
    get(`${FINANCE_API}/financeForecastQuotation/import/downloadImportPriceFailList`, { params, responseType: 'blob' })