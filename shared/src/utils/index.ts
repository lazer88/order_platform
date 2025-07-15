import _ from 'lodash'
import { getBtnJurisdiction, downloadFileFromStream, formatTime, toPrice } from './common'
import CryptoJS from 'crypto-js'

const ADD_INDEX = <T extends object>(list?: readonly Partial<T>[]) => {
    return list?.map((item, index) => _.assign(item, { index }))
}

const navigate = (to: To, options: NavigateOptions) => {
    const p = btoa(
        encodeURIComponent(
            JSON.stringify({
                to,
                options
            })
        )
    )
    window.open(`url-handler?p=${p}`)
}

const ObjectStructure = 1

const ObjectMapStructure = 2

const getDictInfo = async <T = any>(
    code: string,
    defaults?: boolean,
    structure?: typeof ObjectStructure | typeof ObjectMapStructure,
    valueToNumber?: boolean
) => {
    return await (DictHandler(code, { defaults, structure, valueToNumber }) as unknown as Promise<T>)
}

type FilterCallback = (value: any, key?: string | number) => boolean
const deepOmitBy = <T extends object | null | undefined>(input: T, predicate: FilterCallback = _.isUndefined): T => {
    if (_.isArray(input)) {
        // Handle arrays: filter recursively and remove elements matching the predicate
        return input.filter(item => !predicate(item)).map(item => deepOmitBy(item, predicate)) as unknown as T
    } else if (_.isPlainObject(input)) {
        // Handle objects: recursively filter properties
        return _.omitBy(
            _.mapValues(input, item => deepOmitBy(item, predicate)),
            predicate
        ) as T
    }
    // Return other types directly
    return input
}

const getTextHash = (text: string) => {
    // 使用 SHA-256 算法计算哈希值
    const hash = CryptoJS.SHA256(text)
    // 将哈希值转换为十六进制字符串表示
    return hash.toString(CryptoJS.enc.Hex)
}

export {
    getBtnJurisdiction,
    formatTime,
    toPrice,
    downloadFileFromStream,
    loginClose,
    DictHandler,
    ADD_INDEX,
    navigate,
    getDictInfo,
    deepOmitBy,
    getTextHash,
    eventBus
}
