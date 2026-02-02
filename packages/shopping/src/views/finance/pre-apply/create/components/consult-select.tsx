import { getConsultList } from "@/api/finance/pre-apply"
import { Select } from "@shared/deps/antd"
import { useEffect, useState } from "@shared/deps/react"
type Props = {
    value?: number
    onChange?: Function
    isCustomize?: number
    commodityId?: number
    commodityProductionId?: number
    model?: string
}
export default (({ value, onChange, model, isCustomize, commodityId, commodityProductionId }: Props) => {
    const [options,setOptions] = useState([])
    const getOptions = () => {
        getConsultList(isCustomize == 1 ? {
            isCustomize: isCustomize,
            model: model
        }:{
            isCustomize: isCustomize,
            commodityId,
            commodityProductionId
        }).then(res => {
            setOptions(res.data)
        })
    }
    useEffect(() => {
        getOptions()
    }, [isCustomize, model, commodityId, commodityProductionId])
    return <Select value={value} placeholder='请选择' fieldNames={{ label: 'priceInquiryCode', value: 'priceItemId'}} onChange={(e)=> onChange?.(e)} options={options}></Select> 
})