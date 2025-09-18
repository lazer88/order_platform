import { getAppointPrice, getRebatePrice, getUploadTemplate } from '@/api/home/quick'
import { AppointPriceResult, Countdown, RepeatRowKeys, Results } from './interface'
import dayjs from '@shared/deps/dayjs'
import { message } from '@shared/deps/antd'
import { Columns } from '../commodity-tabs/interface'
import { dict } from './config'
import { QuickContextProps } from '../../interface'
import _ from '@shared/deps/lodash'

const getFileType = (fileName?: string) => {
	const matches = fileName?.match(/\.(\w+)$/)
	return matches ? matches[1] : void 0
}

const onFileUploadHandler = (file: File, callback: () => void) => {
	const { name } = file
	const type = getFileType(name)
	const types = ['xls', 'xlsx']
	if (types.includes(type ?? '')) {
		callback()
	} else {
		alert('请上传Excel文件')
	}
}

const getUploadTemplateHandler = () => {
	return new Promise<void>((resolve, reject) => {
		getUploadTemplate()
			.then(({ data }) => {
				const xhr = new XMLHttpRequest()
				xhr.open('GET', data, true)
				xhr.responseType = 'blob'
				xhr.send()
				xhr.onload = () => {
					if (xhr.status === 200) {
						const url = window.URL.createObjectURL(xhr.response)
						const a = document.createElement('a')
						a.href = url
						a.download = `快捷下单-商品导入模板.${dayjs().format('YYYY-MM-DD')}.xlsx`
						a.click()
						a.remove()
						message.success('下载成功')
						resolve()
					}
				}
			})
			.catch(reject)
	})
}

const onCountdownTask = (value?: Countdown, update?: (value: Countdown) => void) => {
	return new Promise<void>(resolve => {
		if (value) {
			let { timeStart, timeEnd } = value
			const timer = setInterval(() => {
				timeStart += 1000
				if (timeStart < timeEnd) {
					update?.({ timeStart, timeEnd })
				} else {
					resolve()
					clearInterval(timer)
				}
			}, 1000)
		} else {
			resolve()
		}
	})
}

// 检查重复
const checkRepeat = (value: Partial<QuickContextProps>, results: Partial<Results>) => {
	return new Promise<RepeatRowKeys>(resolve => {
		const { STANDARD_LIST, NON_STANDARD_LIST, SECOND_LIST } = value
		let {
			standardList: standardListCopy,
			nonStandardList: nonStandardListCopy,
			secondClassList: secondClassListCopy
		} = results
		const handlerRepeat = (commodityList?: Partial<Columns>[], source?: Partial<Columns>[]) => {
			return commodityList?.reduce<(number | undefined)[]>((list, item) => {
				const { commodityId, applicationDimension, commodityModel, specificationList } = item
				// 检查重复
				const find = source?.find(commodity => commodity.commodityId === commodityId)
				if (find) {
					const { productionCodeId, commodityRowKey } = find ?? {}
					// 指定生产用编码
					if (applicationDimension === 1 && specificationList?.length) {
						if (!productionCodeId) {
							list.push(commodityRowKey)
						}
					} else {
						list.push(commodityRowKey)
					}
				}
				return list
			}, [])
		}
		const standardRepeatRowKeys = handlerRepeat(standardListCopy, STANDARD_LIST)
		const nonStandardRepeatRowKeys = handlerRepeat(nonStandardListCopy, NON_STANDARD_LIST)
		const secondRepeatRowKeys = handlerRepeat(secondClassListCopy, SECOND_LIST)
		resolve({
			standardRepeatRowKeys,
			nonStandardRepeatRowKeys,
			secondRepeatRowKeys
		})
	})
}

const getCommodityListEndRowKey = (list?: Partial<Columns>[]) =>
	Math.max(...(list?.map(item => item.commodityRowKey ?? 0) ?? [0]))

const setCommondityRowKey = (list?: Partial<Columns>[] | null, START_KEY: number = 0) => {
	return list?.map(item => {
		START_KEY += 1
		return _.assign(item, { commodityRowKey: START_KEY })
	})
}

const setPriceHandler = (
	commodityList?: Partial<Columns>[],
	prices?: Record<string, Partial<AppointPriceResult>[]>
) => {
	return commodityList?.map(item => {
		const { commodityId = 0, price, priceId = 0, specificationList } = item
		const priceList = prices?.[commodityId]
		if (priceList?.some(priceItem => priceItem.commodityId === commodityId)) {
			if (specificationList?.length) {
				specificationList.forEach(speciItem => {
					const { price, priceId, productionCodeId } = speciItem
					const specifyPriceList = priceList
						.filter(
							priceItem =>
								priceItem.commodityId === commodityId && priceItem.productionCodeId === productionCodeId
						)
						.map(priceItem => {
							const { id, name, price, type = 0, priceRelationId } = priceItem
							return {
								id,
								name: `${dict.commodity_price_type?.[type]}(${name})`,
								price,
								type,
								priceRelationId
							}
						})
					if (price) {
						const guidePrice = {
							priceRelationId: priceId,
							name: dict.commodity_price_type?.[1] ?? '基准价',
							price,
							type: 1
						}
						speciItem.priceList = [guidePrice, ...specifyPriceList]
					} else {
						speciItem.priceList = specifyPriceList
					}
				})
			} else {
				const commodityPriceInfo = priceList?.find(priceItem => priceItem.commodityId === commodityId)
				const specifyPriceList = priceList
					.filter(priceItem => priceItem.commodityId === commodityId)
					.map(priceItem => {
						const { id, name, price, type = 0, priceRelationId } = priceItem
						return {
							id,
							name: `${dict.commodity_price_type?.[type]}(${name})`,
							price,
							type,
							priceRelationId
						}
					})
				if (specifyPriceList.length) {
					if (price) {
						const guidePrice = {
							priceRelationId: priceId,
							name: dict.commodity_price_type?.[1] ?? '基准价',
							price,
							type: 1
						}
						item.priceList = [guidePrice, ...specifyPriceList]
					} else {
						item.priceList = specifyPriceList
					}
					item.price = void 0
					item.priceId = void 0
					item.priceType = void 0
				}
			}
		}
		return item
	})
}

// 获取指定价&返利价&合并数据
const getAppointAndRebatePrice = (list: Partial<{ commodityId: number }>[]) => {
	return new Promise<Record<string, Partial<AppointPriceResult>[]>>((resolve, reject) => {
		Promise.all([
			getAppointPrice<Partial<AppointPriceResult>[]>(list).then(({ data }) => data),
			getRebatePrice<Partial<AppointPriceResult>[]>(list).then(({ data }) => data)
		])
			.then(([appointData, rebateData]) => {
				const list = [...appointData, ...rebateData]
				const data = list.reduce<Record<string, Partial<AppointPriceResult>[]>>((pre, cur) => {
					const { commodityId = 0 } = cur
					pre[commodityId] = [...(pre[commodityId] ?? []), cur]
					return pre
				}, {})
				resolve(data)
			})
			.catch(reject)
	})
}

export {
	getFileType,
	onFileUploadHandler,
	getUploadTemplateHandler,
	onCountdownTask,
	checkRepeat,
	getCommodityListEndRowKey,
	setCommondityRowKey,
	setPriceHandler,
	getAppointAndRebatePrice
}
