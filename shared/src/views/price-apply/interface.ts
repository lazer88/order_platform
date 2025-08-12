interface FilterProps {
    item: { approvedQuantity: number, applicationQuantity: number, usedQty: number, commodityModel: string, commodityCode: string }[],
    params: {
        model?: string,
        code?: string,
        rule?: string,
        num?: string
    },
    nature: number
}


export type { FilterProps }