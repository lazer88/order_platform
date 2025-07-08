import { Form, Input, Switch } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import {
	CityDifferentProps,
	Columns,
	ColumnsHandlerProps,
	CONSIGNEE_INFO_CACHE_PROPS,
	ConstructionSite,
	SelfPickupColumns
} from './interface'
import {
	getDeliveryList,
	getSalesCompanyWarehouseList,
	getSalesCompanyWarehouseRecentConfig,
	getSelfList
} from '@/api/send-out-goods/send-order/add'
import { DELIVERY_TYPE } from './config'
import { CN_DEFAULT, RULES } from '@/const'
import { OptionType } from './address/interface'
import { getMultiplePlacesUnloadWhiteLists } from '@/api/send-out-goods/redelivery-application'
import Template from '@/components/template'
import Address from './address'
import _ from '@shared/deps/lodash'

const { SMALL_WAREHOUSE, CONSTRUCTION_SITEADDRESS, SELF_PICKUP } = DELIVERY_TYPE ?? {}

const PHONE_CODE_REG = /^(?:(?:\+|00)86)?1[3-9]\d{9}$/

const ID_CARD_REG = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/

const isValidID = (idCard: string) => {
	if (!/^(\d{17}[\dXx])$/.test(idCard)) {
		return false
	}

	const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
	const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']

	let sum = 0
	for (let i = 0; i < 17; i++) {
		sum += parseInt(idCard[i], 10) * weights[i]
	}

	const calculatedCheckCode = checkCodes[sum % 11]
	return idCard[17].toUpperCase() === calculatedCheckCode
}

const getColumnsHandler = (config: Partial<ColumnsHandlerProps>) => {
	const { type = '', id = 0, view = false, actions } = config
	const list: ColumnsType<Partial<Columns>> = [
		{
			width: 70,
			align: 'center',
			title: '序号',
			dataIndex: 'index',
			render: (text, record, index) => {
				return index + 1
			}
		},
		{
			width: 100,
			title: '是否默认',
			dataIndex: 'isDefault',
			render: (value, record) => {
				const content = value ? '是' : '否'
				return (
					<Template open={record.id === id} fillers={content}>
						<Form.Item
							name={'isDefault'}
							valuePropName="checked"
							rules={[{ required: true, message: '请选择是否默认' }]}
							initialValue={false}
						>
							<Switch checkedChildren={'是'} unCheckedChildren={'否'} />
						</Form.Item>
					</Template>
				)
			}
		},
		{
			width: 120,
			title: '姓名',
			dataIndex: 'consigneeName',
			render: (value, record) => {
				return (
					<Template open={record.id === id} fillers={value}>
						<Form.Item
							name={'consigneeName'}
							rules={[{ required: true, message: '请输入姓名' }, ...CN_DEFAULT]}
						>
							<Input placeholder="请输入姓名" maxLength={16} />
						</Form.Item>
					</Template>
				)
			}
		},
		{
			width: 150,
			title: '手机号',
			dataIndex: 'consigneePhoneNumber',
			render: (value, record) => {
				const content = view ? value : value?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
				return (
					<Template open={record.id === id} fillers={content}>
						<Form.Item
							name={'consigneePhoneNumber'}
							rules={[
								{ required: true, message: '请输入手机号' },
								{
									validator: async (rule, value) => {
										if (value && !PHONE_CODE_REG.test(value)) {
											return Promise.reject('请输入正确的手机号')
										}
									}
								}
							]}
						>
							<Input placeholder="请输入手机号" maxLength={11} />
						</Form.Item>
					</Template>
				)
			}
		}
	]
	if (type && [CONSTRUCTION_SITEADDRESS, SELF_PICKUP].includes(type)) {
		list.splice(1, 0, {
			width: 100,
			title: '操作',
			render: (_, record) => {
				if (actions) {
					const Actions = actions
					return <Actions {...record} />
				}
			}
		})
		list.push({
			width: 200,
			title: '身份证号码',
			dataIndex: 'idCardNumber',
			render: (value, record) => {
				const content = view ? value : value?.replace(/(.{3}).*(.{3})/, '$1****$2')
				return (
					<Template open={record.id === id} fillers={content}>
						<Form.Item
							name={'idCardNumber'}
							rules={[
								{ required: true, message: '请输入身份证号码' },
								{
									validator: async (rule, value) => {
										if ((value && !ID_CARD_REG.test(value)) || !isValidID(value)) {
											return Promise.reject('请输入正确的身份证号码')
										}
									}
								}
							]}
						>
							<Input placeholder="请输入身份证号码" />
						</Form.Item>
					</Template>
				)
			}
		})
	}
	if (type && [SMALL_WAREHOUSE, CONSTRUCTION_SITEADDRESS].includes(type)) {
		list.push({
			title: '详细地址',
			dataIndex: 'address',
			render: (_, record) => {
				const { provinceName = '', cityName = '', areaName = '', townName, detailedAddress = '' } = record
				const content = provinceName + cityName + areaName + (view ? townName + detailedAddress : '****')
				return (
					<Template open={record.id === id} fillers={content}>
						<Form.Item name={'address'}>
							<Address />
						</Form.Item>
					</Template>
				)
			}
		})
	}
	if (type === SELF_PICKUP) {
		list.push({
			title: '车牌号',
			dataIndex: 'licensePlateNumber',
			render: (value: string, record) => {
				const content = view ? value : value?.replace(/^(.{2}).*(.{3})$/, '$1**$2')
				return (
					<Template open={record.id === id} fillers={content}>
						<Form.Item
							name={'licensePlateNumber'}
							rules={[{ required: true, message: '请输入车牌号' }, RULES.DEFAULT(9, '请输入车牌号')]}
						>
							<Input placeholder="请输入车牌号" maxLength={8} />
						</Form.Item>
					</Template>
				)
			}
		})
	}
	return list
}

const getSmallWarehouseDelfaultId = () => {
	return new Promise<number>((resolve, reject) => {
		getSalesCompanyWarehouseRecentConfig<Partial<Columns> | null>()
			.then(({ data }) => {
				const { id } = data ?? {}
				resolve(id ?? 0)
			})
			.catch(() => resolve(0))
	})
}

const getSmallWarehouseAddress = () => {
	return new Promise<Partial<Columns>[]>(resolve => {
		getSalesCompanyWarehouseList<Partial<Columns>[] | null>()
			.then(async ({ data }) => {
				const defaultId = await getSmallWarehouseDelfaultId()
				const list = data?.map(item => {
					const isDefault = (item.id === defaultId ? 1 : 0) as 0 | 1
					return { ...item, isDefault }
				})
				resolve(list ?? [])
			})
			.catch(() => resolve([]))
	})
}

const getConstructionSiteAddress = () => {
	return new Promise<Partial<Columns>[]>(resolve => {
		getDeliveryList<Partial<ConstructionSite>[] | null>()
			.then(({ data }) => {
				const list = data?.map(item => {
					const { name, mobilePhone, downtownCode, downtownName, detailAddress, ...values } = item
					return {
						consigneeName: name,
						consigneePhoneNumber: mobilePhone,
						areaCode: downtownCode,
						areaName: downtownName,
						detailedAddress: detailAddress,
						...values
					}
				})
				resolve(list ?? [])
			})
			.catch(() => resolve([]))
	})
}

const getSelfPickupInfo = () => {
	return new Promise<Partial<Columns>[]>(resolve => {
		getSelfList<Partial<SelfPickupColumns>[] | null>()
			.then(({ data }) => {
				const list = data?.map(item => {
					const { id, name, mobilePhone, licensePlateNumber, idCardNumber, isDefault } = item
					return {
						id,
						consigneeName: name,
						consigneePhoneNumber: mobilePhone,
						licensePlateNumber,
						idCardNumber,
						isDefault
					}
				})
				resolve(list ?? [])
			})
			.catch(() => resolve([]))
	})
}

const CONSIGNEE_INFO_CACHE: Record<string, Partial<CONSIGNEE_INFO_CACHE_PROPS>> = {}
const getConsigneeInfo = (deliveryType: DELIVERY_TYPE) => {
	const deliveryTypeEnum: Record<DELIVERY_TYPE, () => Promise<Partial<Columns>[]>> = {
		[SMALL_WAREHOUSE]: getSmallWarehouseAddress,
		[CONSTRUCTION_SITEADDRESS]: getConstructionSiteAddress,
		[SELF_PICKUP]: getSelfPickupInfo
	}
	return new Promise<Partial<Columns>[]>(resolve => {
		const info = CONSIGNEE_INFO_CACHE[deliveryType]
		if (info?.status === 'wait') {
			info.callbacks = [...(info.callbacks ?? []), resolve]
		} else {
			CONSIGNEE_INFO_CACHE[deliveryType] = {
				status: 'wait'
			}
			deliveryTypeEnum[deliveryType]?.()
				.then(data => {
					CONSIGNEE_INFO_CACHE[deliveryType].callbacks?.forEach(resolve => {
						resolve(data ?? [])
					})
					resolve(data ?? [])
				})
				.catch(() => {
					CONSIGNEE_INFO_CACHE[deliveryType].callbacks?.forEach(resolve => {
						resolve([])
					})
					resolve([])
				})
				.finally(() => {
					CONSIGNEE_INFO_CACHE[deliveryType] = {}
				})
		}
	})
}

const getEqualStatus = (
	value: any = {},
	other: Partial<Columns> = {},
	whole: Record<string, string> = {},
	street: Partial<OptionType>[] = []
) => {
	const { address, ...rest } = value
	const { codes, detailed } = address ?? []
	const [provinceCode, cityCode, areaCode, townCode] = codes ?? []
	const params = {
		...rest,
		provinceCode,
		provinceName: whole?.[provinceCode],
		cityCode,
		cityName: whole?.[cityCode],
		areaCode,
		areaName: whole?.[areaCode],
		townCode,
		townName: street?.find(item => item.value === townCode)?.label,
		detailedAddress: detailed
	}
	const otherParams = Object.keys(params).reduce<Record<string, any>>((acc, key) => {
		acc[key] = other[key as keyof Columns]
		return acc
	}, {})
	return _.isEqual(params, otherParams)
}

// 判断城市是否相同（部分城市划分同一区域）
const getCityDifferent = (config: Partial<CityDifferentProps>) => {
	const { deliveryType, multiplePlacesUnload = 0, cityCodes, sameCityCodes = [] } = config
	const [city1, city2] = cityCodes ?? []
	// 判断是否属于相同城市列表
	const isSameCity = sameCityCodes.some(list => cityCodes?.every((code = 0) => list.includes(code)))
	if (!city1 || !city2 || isSameCity) {
		return false
	}
	return deliveryType === CONSTRUCTION_SITEADDRESS && multiplePlacesUnload > 1 && city1 !== city2
}

const sameCityCodesCache: Partial<{
	status: 'wait'
	data: number[][]
	callbacks: ((list: number[][]) => void)[]
}> = {}
const getSameRegionList = (deliveryType: DELIVERY_TYPE) => {
	return new Promise<number[][]>(resolve => {
		if (deliveryType === CONSTRUCTION_SITEADDRESS) {
			if (sameCityCodesCache.data) {
				resolve(sameCityCodesCache.data)
			} else if (sameCityCodesCache.status === 'wait') {
				sameCityCodesCache.callbacks = [...(sameCityCodesCache.callbacks ?? []), resolve]
			} else {
				sameCityCodesCache.status = 'wait'
				getMultiplePlacesUnloadWhiteLists()
					.then(({ data }) => {
						try {
							sameCityCodesCache.status = void 0
							sameCityCodesCache.data = JSON.parse(data)
							sameCityCodesCache.callbacks?.forEach(resolve => resolve(sameCityCodesCache.data ?? []))
							resolve(sameCityCodesCache.data ?? [])
						} catch (e) {
							sameCityCodesCache.callbacks?.forEach(resolve => resolve([]))
							resolve([])
						}
					})
					.catch(() => {
						sameCityCodesCache.callbacks?.forEach(resolve => resolve([]))
						resolve([])
					})
					.finally(() => {
						sameCityCodesCache.status = void 0
						sameCityCodesCache.callbacks = []
					})
			}
		} else {
			resolve([])
		}
	})
}

export { isValidID, getColumnsHandler, getConsigneeInfo, getEqualStatus, getCityDifferent, getSameRegionList }
