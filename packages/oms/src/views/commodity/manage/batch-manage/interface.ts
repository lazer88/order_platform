interface FailColumns {
    categoryPathName:  string
    commodityCode: string
    commodityId: number
    commodityModel: string
    failReason: string
}
interface Results {
    failNum: number
    failCommodityList: FailColumns[]
    successNum: number,
}

interface Countdown {
    timeStart: number
    timeEnd: number
}

export type  {
    Countdown,
    Results
}