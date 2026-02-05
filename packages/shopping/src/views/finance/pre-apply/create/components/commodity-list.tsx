import { Button, Form, Table, Tabs } from "@shared/deps/antd"
import ContractInfo from "@shared/src/views/pre-apply/components/contract-info"
import { getDictDetails, ObjectMapStructure } from "@/utils/dict.handler"
import OppoInfo from "@shared/src/views/pre-apply/components/oppoty-info"
import CommodityTable from "./commodity-table"
import ModifyRecord from '@/views/finance/price-apply/components/modify-record'
import { useEffect, useMemo, useState } from "@shared/deps/react"
const dict = await getDictDetails(
    `finance_price_application_status,
    oppty_participation_mode,
    oppty_cross_regional_approval_result,
    contract_type,
    contract_terms_type,
    contract_price_type,
    finance_price_application_contract_record_operation,
    contract_payment_collection_condition,
    finance_price_application_contract_option,
    commodity_product_line_value,commodity_attribute,
    oppty_project_type,consult_order_delivery_status,
    finance_forecast_quotation_scene_type,
    consult_order_delivery_status,
    finance_price_application_modification_type
`,
    false,
    ObjectMapStructure
)
export default (({ value, onChange, contractId, projectId, productLineValue, hasExecutorUnitPrice, sceneType, status, recordData }: { value: []; onChange: any; contractId?: number; projectId?: number; productLineValue?: number; hasExecutorUnitPrice: boolean; sceneType: number; status?: number; recordData: any}) => {
    const handleCommodity = (list: any) => {
        onChange?.(list)
    }
    
    const items = useMemo(() =>
     [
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
                status={status}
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
            }] : [],
            ...status ==23 ? [{
                label: '修改记录',
                key: 'record',
				children: <ModifyRecord recordData={recordData} dict={dict} />
        }]: []
        ]
        , [projectId, contractId, productLineValue, value, handleCommodity])
    
    return (<div>
        <Tabs items={items} 
        />
    </div>)
})