import { getDictDetails } from "@/utils/common"
import CompanyCreditLimit from "./company"
import { ObjectMapStructure } from "@/utils/dict.handler"

const dict = await getDictDetails(
	`finance_credit_limit_application_status,finance_credit_limit_handle_status,finance_wallet_account_type,finance_credit_limit_application_type,tool_status,contract_type`,
	false,
	ObjectMapStructure
)


const Index = () => {
    return <CompanyCreditLimit dict={dict} />
}

export default Index