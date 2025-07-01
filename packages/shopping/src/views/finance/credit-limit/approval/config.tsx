import { checkProjectCreditLimitApproval } from "@/api/finance/project-credit-limit";
import { CREDIT_LIMIT_TYPE } from "../config";
import CompanyDetailConf from "../../credit-limit-company/components/detail-conf";
import ProjectDetailConf from "../../credit-limit-project/components/detail-conf";
import { checkCompanyCreditLimitApproval } from "@/api/finance/company-credit-limit";

export const CREDIT_LIMIT_CONFIG = {
    [CREDIT_LIMIT_TYPE.COMPANY]: {
        getApi: checkCompanyCreditLimitApproval,
        detailComponent: CompanyDetailConf
    },
    [CREDIT_LIMIT_TYPE.PROJECT]: {
        getApi: checkProjectCreditLimitApproval,
        detailComponent: ProjectDetailConf
    }
}