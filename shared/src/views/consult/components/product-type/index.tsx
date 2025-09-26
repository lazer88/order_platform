import { AutoComplete, Form, Select, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import type { SelectProps } from '@shared/deps/antd'
import { useBoolean } from '@/hooks'
import { commodityPageForConsultOrderV2, commodityPageForConsultOrderV3 } from '@/api/consult/order'
import { REG_EXP } from '@/const'
import { TModelOrlData } from '../../consult-order/futures/detail/interface'
import { SetState } from '@shared/deps/ahooks'
import { FormInstance } from '@shared/deps/form-render'
import { checkModelForConsultOrder } from '@/api/consult/technical'

interface Props {
	addons: {
		dataPath: string
	} & FormInstance
	path: string | (string | number)[]
	value?: string
	id: string
	onChange?: (e: any) => void
	disabled?: boolean
	hidden?: boolean
	mode?: number // 默认是2级查询，传1是查询三级子码信息(参考型号)
	setModelOrlData: SetState<TModelOrlData>
	modelOrlData: TModelOrlData
}
const apiDataV2: Record<string, { label: string; value: number }[] | null> = {} // 申请型号
const apiDataV3: Record<string, { label: string; value: number }[] | null> = {} //参考型号

const Index = (props: Props) => {
	console.log(props);

	const { path, mode, disabled, hidden, setModelOrlData, modelOrlData, addons } = props
	const form = Form.useFormInstance()
	let timeout = useRef<any>(null)
	let currentValue: string
	const selectRef = useRef<BaseSelectRef>(null)
	const [data, setData] = useState<SelectProps['options']>([])
	const [notFoundContent, setNotFoundContent] = useState<ReactNode | null>(null)
	const textRef = useRef('')
	useEffect(() => {
		console.log('modelOrlData', modelOrlData)
		if (modelOrlData.referenceModel) {
			apiDataV3[modelOrlData.referenceModel.label] = [modelOrlData.referenceModel]
		}
		if (modelOrlData.applicationModel) {
			apiDataV2[modelOrlData.applicationModel.label] = [modelOrlData.applicationModel]
		}
	}, [modelOrlData])
	const handleSearch = (newValue: string) => {
		console.log('newValue', newValue, REG_EXP[7])

		textRef.current = newValue
		props.onChange && props.onChange(newValue)
		if (mode === 1) {
			setModelOrlData({
				canSubmitReferenceModel:
					modelOrlData?.referenceModel?.label === newValue || apiDataV3[newValue]?.length == 1 ? true : false,
				referenceModel: apiDataV3[newValue]?.[0] ?? modelOrlData.referenceModel
			})
		} else {
			setModelOrlData({
				submitApplicationModelErr:
					modelOrlData?.applicationModel?.label === newValue || apiDataV2[newValue]?.length == 1
						? void 0
						: '请选择申请型号',
				applicationModel: apiDataV2[newValue]?.[0] ?? modelOrlData.applicationModel
			})
		}

		if (!REG_EXP[7].test(newValue)) {
			console.log('不行')
			setData([])
			setNotFoundContent(null)
			return
		}
		if (newValue) {
			fetch(newValue, setData)
		} else {
			setData([])
		}
	}

	const fetch = (value: string, callback: Function) => {
		if (timeout.current) {
			clearTimeout(timeout.current)
			timeout.current = null
		}
		// currentValue = value

		const fake = () => {
			let category = form.getFieldValue(path).category
			const obj = { categoryId: category?.value, modelAllLike: value, page: 1, size: 20 }
			let getApi = mode == 1 ? commodityPageForConsultOrderV3 : commodityPageForConsultOrderV2
			// if( apiData)
			let apiData = mode == 1 ? apiDataV3 : apiDataV2
			let keyArr = Object.keys(apiData)
			let key = keyArr.findIndex(item => item == value)
			if (key > -1) {
				// 从缓存里面获取
				console.log('apiData[keyArr[key]]', apiData[keyArr[key]]);
				callback(apiData[keyArr[key]])
				if (apiData[keyArr[key]]?.length === 1) {
					// 如果是标准机，申请型号需要去校验是否已上架
					let productType = addons.getValueByPath('productType')
					productType == 1 && checkModelStatus(apiData[keyArr[key]]?.[0])
				}
				if (!apiData[keyArr[key]]) {
					setNotFoundContent(
						<>
							未找到该型号的信息，
							<Typography.Link onClick={() => dealText()}>点击这里确认使用该型号</Typography.Link>
						</>
					)
				}
			} else {
				getApi(obj).then((res: any) => {
					const { data } = res
					const { records } = data
					if (records.length > 0) {
						const datas = records.map((item: any) => ({
							...item,
							value: `${item.series ? item.series + '/' : ''}${item.commodityModel}${mode == 1 && item?.commodityCode ? '/' + item?.commodityCode : ''
								}${mode == 1 && item?.productionCode ? '/' + item?.productionCode : ''}`,
							label: `${item.series ? item.series + '/' : ''}${item.commodityModel}${mode == 1 && item?.commodityCode ? '/' + item?.commodityCode : ''
								}${mode == 1 && item?.productionCode ? '/' + item?.productionCode : ''}`
						}))
						console.log('对象属性名：：：', value)

						if (mode == 1) {
							apiDataV3[value] = datas
						} else {
							apiDataV2[value] = datas
						}
						callback(datas)
					} else {
						console.log('value:::', value)

						if (mode == 1) {
							apiDataV3[value] = null
						} else {
							apiDataV2[value] = null
						}
						callback(null)
						setNotFoundContent(
							// mode == 1 ? (
							// 	<span style={{ color: '#F03C3C' }}>未找到该型号的信息，请检查型号是否正确</span>
							// ) : (
							<>
								未找到该型号的信息，
								<Typography.Link onClick={() => dealText()}>点击这里确认使用该型号</Typography.Link>
							</>
							// )
						)
					}
				})
			}
		}
		timeout.current = setTimeout(fake, 1500)
	}

	const handleChange = (e: string, option: any) => {
		console.log(e, option)
		if (mode == 1) {
			setModelOrlData({ referenceModel: option, canSubmitReferenceModel: true })
			apiDataV3[e] = [{ ...option }]
		} else {
			setModelOrlData({ applicationModel: option, submitApplicationModelErr: void 0 })
			apiDataV2[e] = [{ ...option }]
			// 如果是标准机，申请型号需要去校验是否已上架
			let productType = addons.getValueByPath('productType')
			console.log('productType', productType);

			productType == 1 && checkModelStatus(option)
		}
		// 如果不是选择选项进行提交的，需要提示先选择型号
		setTimeout(() => {
			props.onChange && props.onChange(e)
		}, 0)
	}
	const checkModelStatus = async (option: any) => {
		let { data } = await checkModelForConsultOrder({ model: option.commodityModel })
		if (data) return
		addons.setErrorFields([{ name: 'applicationModel', error: ['商品未上架，请修改产品类型为衍生机或者全新开发'] }])
		setModelOrlData({ submitApplicationModelErr: '商品未上架，请修改产品类型为衍生机或者全新开发' })

	}
	const dealText = () => {
		if (mode == 1) {
			setModelOrlData({ referenceModel: null, canSubmitReferenceModel: true })
		} else {
			setModelOrlData({ applicationModel: null, submitApplicationModelErr: void 0 })
		}
		// 如果不是选择选项进行提交的，需要提示先选择型号
		console.log(textRef.current);
		// 如果是标准机，申请型号需要去校验是否已上架
		let productType = addons.getValueByPath('productType')
		console.log('productType', productType);
		productType == 1 && checkModelStatus({ commodityModel: textRef.current })
		setTimeout(() => {
			props.onChange && props.onChange(textRef.current)
			selectRef.current?.blur()
		}, 0)
	}

	return (
		// <div style={{ width: '100%' }}>
		<AutoComplete
			showSearch
			disabled={disabled}
			ref={selectRef}
			value={props.value}
			placeholder={'请输入'}
			// loading={loading}
			defaultActiveFirstOption={false}
			suffixIcon={null}
			filterOption={false}
			onSearch={handleSearch}
			onSelect={handleChange}
			notFoundContent={notFoundContent}
			options={data || []}
		/>

		// </div>
	)
}
export default Index
