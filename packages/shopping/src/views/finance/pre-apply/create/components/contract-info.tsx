import { getContractInfo, getContractInfoDetails } from "@/api/finance/price-apply"
import ContractInformation from "@/views/finance/price-apply/components/contract-information"
import { useEffect, useState } from "@shared/deps/react"

export default (({ id = 158, dict }: {dict: any; id: number}) => {
    const [state, setState] = useState<any>({})
    useEffect(() => {
        id && getData()
    }, [id])
    const getData = async () => {
        const res = await getContractInfo(id)
        const resp = await getContractInfoDetails(id)

        setState({
            detail: res.data,
            contractTable: resp.data.performanceClauseList ?? [] 
        })
    }
    return <>
        {state?.detail && state?.contractTable && <ContractInformation
            detailState={state?.detail}
            contractTable={state?.contractTable}
            dict={dict}
        />}
    </>
})