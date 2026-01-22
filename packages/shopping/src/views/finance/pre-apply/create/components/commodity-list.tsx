import { Button, Form, Table, Tabs } from "@shared/deps/antd"
import ContractInfo from "./contract-info"
import { getDictDetails, ObjectMapStructure } from "@/utils/dict.handler"
import OppoInfo from "./oppo-info"
import CommodityTable from "./commodity-table"
const dict = await getDictDetails(
    `finance_price_application_status,finance_price_application_scene_type,oppty_cross_regional_approval_result,
commodity_product_line_value,commodity_attribute,finance_price_application_modification_type,
oppty_project_type,oppty_project_status,finance_price_application_contract_option,contract_type,
contract_terms_type,contract_price_type,contract_payment_collection_condition,order_type,order_status,
finance_price_application_commodity_source,contract_performance_clause_settlement_method,contract_terms_type,
commodity_application_dimension,finance_price_application_declaration_type,finance_price_application_resource_category,
finance_price_application_import_scene_type,oppty_participation_mode
`,
    false,
    ObjectMapStructure
)
export default (({ value, onChange, contractId, projectId, productLineValue, hasExecutorUnitPrice, sceneType }: { value: []; onChange: any; contractId?: number; projectId?: number; productLineValue?: number; hasExecutorUnitPrice: boolean; sceneType: number}) => {
    // const [state, ]
        // querySchema={{
        //             amount: {
        //                 type: 'string',
        //                 title: '商品型号',
        //                 max: 100,
        //                 placeholder: '请输入商品型号'
        //             },
        //                 code: {
        //                 type: 'string',
        //                 title: '商品编码',
        //                 max: 100,
        //                 placeholder: '请输入商品编码'
        //             },
        //         }}
    //         toolbarRenderer={toolbarRenderer}
    const handleCommodity = (list: any) => {
        onChange?.(list)
    }
    const items = [
	
        {
			label: '预报清单',
			key: '1',
            children: <CommodityTable
                value={value}
                productLineValue={productLineValue}
                sceneType={sceneType}
                projectId={projectId}
                hasExecutorUnitPrice={hasExecutorUnitPrice}
                onChange={handleCommodity}
                dict={dict}
            />
        },
        ... !!projectId ? [{
            label: '项目信息',
			key: '2',
            children: <OppoInfo id={projectId} dict={dict} />
        }]: [],
        ... !!contractId ? [{
            label: '合同信息',
			key: '3',
            children: <ContractInfo id={contractId} dict={dict} />
        }]: []]
    return (<div>
        <Tabs items={items} 
        />
    </div>)
})