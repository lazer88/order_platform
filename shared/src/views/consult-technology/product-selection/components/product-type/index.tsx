import { Form, Select, Typography } from '@shared/deps/antd'
import { ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import type { SelectProps } from '@shared/deps/antd'
import { useBoolean } from '@/hooks'
// import { commodityPageForConsultOrderV2, commodityPageForConsultOrderV3 } from '@/api/consult/order'
import { WidgetProps } from '@shared/deps/form-render'
import { ICommodityApi } from '../../interface'
import { checkModelForConsultOrder } from '@/api/consult/technical'

interface Props extends Omit<WidgetProps, 'value'> {
	path: string | (string | number)[]
	value?: string
	onChange?: (e: any) => void
	disabled?: boolean
	hidden?: boolean
	mode?: number // 默认是2级查询，传1是查询三级字码信息
	taskName?: string // 节点名称 商经部技术人员核对阶段不用校验
}

type IProps =  Props & ICommodityApi

const Index = (props: IProps) => {
	// console.log(props)

	const { path, mode, disabled, hidden, commodityPageForConsultOrderV2, commodityPageForConsultOrderV3 } = props
	const form = Form.useFormInstance()
	let timeout: ReturnType<typeof setTimeout> | null
	let currentValue: string
	const selectRef = useRef<BaseSelectRef>(null)
	const [data, setData] = useState<SelectProps['options']>([])
	const [notFoundContent, setNotFoundContent] = useState<ReactNode | null>(null)
	const [loading, setLoading] = useBoolean(false)
	const textRef = useRef('')
	const handleSearch = (newValue: string) => {
		textRef.current = newValue
		if (newValue) {
			fetch(newValue, setData)
		} else {
			setData([])
		}
	}

	const fetch = (value: string, callback: Function) => {
		if (timeout) {
			clearTimeout(timeout)
			timeout = null
		}
		currentValue = value

		// 产品类型
		const productType = props?.addons?.getValueByPath('productType')
		
		const fake = () => {
			console.log(form.getFieldValue(path).category, '产品系列')
			setLoading.on()
			let category = form.getFieldValue(path).category
			const obj = { categoryId: category?.value, modelAllLike: currentValue, page: 1, size: 20 }
			let getApi = mode == 1 ? commodityPageForConsultOrderV3 : commodityPageForConsultOrderV2
			console.log('obj', obj)

			getApi(obj).then((res: any) => {
				const { data } = res
				const { records } = data
				setLoading.off()
				if (records.length > 0) {
					const datas = records.map((item: any) => ({
						...item,
						value: item.commodityId + '/' + item.category + '/' + item.productionCodeId,
						label: `${item.series ? item.series + '/' : ''}${item.commodityModel}${
							mode == 1 && item?.commodityCode ? '/' + item?.commodityCode : ''
						} ${mode == 1 && item?.productionCode ? '/' + item?.productionCode : ''}`
					}))
					callback(datas)
				} else {
					callback(null)
					setNotFoundContent( 
						productType === '1' && props?.taskName !== '商经部技术人员核对' ? (
							<span style={{ color: '#F03C3C' }}>商品未上架，请修改产品类型为衍圣机或者全新开发</span>
						) : (
							<>
								未找到该型号的信息，
								<Typography.Link onClick={() => dealText()}>点击这里确认使用该型号</Typography.Link>
							</>
						)
					)
				}
			})
		}
		timeout = setTimeout(fake, 1500)
	}

	const handleChange = (e: string, option: any) => {
		// 产品类型
		const productType = props?.addons?.getValueByPath('productType')

		const setOnChange = (showError: boolean) => {
			props.onChange && props.onChange({...option, productType, showError})
		}
		
		// 只有申请型号要，参考型号不用校验
		if(productType === '1' && mode !== 1 && props?.taskName !== '商经部技术人员核对'){
			checkModelForConsultOrder({
				model: option?.commodityModel
			}).then(({ data }) => {
				if(data === false){
					// props.addons.setErrorFields([{ name: props?.addons?.dataPath, error: ['商品未上架，请修改产品类型为衍生机或者全新开发'] }])
					setNotFoundContent(<span style={{ color: '#F03C3C' }}>商品未上架，请修改产品类型为衍生机或者全新开发</span>)
					setOnChange(true)
				}else{
					setOnChange(false)
				}
			})
		}else{
			setOnChange(false)
		}
		
	}
	const dealText = () => {
		const obj = { value: textRef.current }
		props.onChange && props.onChange(obj)
		selectRef.current?.blur()
	}

	return (
		<div style={{ width: '100%' }}>
			<Select
				showSearch
				disabled={disabled}
				ref={selectRef}
				value={props.value}
				placeholder={'请输入'}
				loading={loading}
				defaultActiveFirstOption={false}
				suffixIcon={null}
				filterOption={false}
				onSearch={handleSearch}
				onChange={handleChange}
				notFoundContent={notFoundContent}
				options={data || []}
			/>
		</div>
	)
}
export default Index
