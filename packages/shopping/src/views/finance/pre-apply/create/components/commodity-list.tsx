import { Button, Form, Table, Tabs } from "@shared/deps/antd"
import ContractInfo from "@shared/src/views/pre-apply/components/contract-info"
import { getDictDetails, ObjectMapStructure } from "@/utils/dict.handler"
import OppoInfo from "@shared/src/views/pre-apply/components/oppoty-info"
import CommodityTable from "./commodity-table"
const dict = await getDictDetails(
    `finance_price_application_status,finance_price_application_scene_type,oppty_cross_regional_approval_result,
commodity_product_line_value,commodity_attribute,finance_price_application_modification_type,
oppty_project_type,consult_order_delivery_status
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