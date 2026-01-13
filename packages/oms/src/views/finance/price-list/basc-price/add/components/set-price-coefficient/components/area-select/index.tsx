import { StoreState } from '@/store'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Form, Select, Typography } from '@shared/deps/antd'
import { useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'

interface IProps {
	currentIndex: number
}

const Index: React.FC<IProps> = (props: IProps) => {
	const { currentIndex } = props
	const form = Form.useFormInstance()
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const PROVINCE_DATA =
		administrativeCode?.options.map(i => {
			return { value: i.value, label: i.label }
		}) ?? []
	const [options, setOptions] = useState(PROVINCE_DATA)

	const handleChange = (value: number[], currentIndex: number) => {
		const newData = form.getFieldsValue().regionPriceCoeffList.map((i: any, index: number) => {
			if (currentIndex === index) {
				return { ...i, regionCodeList: value }
			} else return i
		})
		form.setFieldsValue({ regionPriceCoeffList: newData })
	}

	const dropdownRender = (index: number) => {
		const currentValues = form.getFieldValue('regionPriceCoeffList')?.[currentIndex]?.regionCodeList
		const isAllSelected = currentValues?.length === options?.length
		return (menu: any) => (
			<div>
				<div
					style={{ padding: '8px 12px', cursor: 'pointer' }}
					onClick={
						isAllSelected
							? () => handleChange([], index)
							: () => {
									handleChange(
										options?.map(i => i.value),
										index
									)
							  }
					}
				>
					{options.length > 0 && <Typography.Link>{isAllSelected ? '取消全选' : '全选'}</Typography.Link>}
				</div>
				<div>{menu}</div>
			</div>
		)
	}

	const onDropdownVisibleChange = useMemoizedFn((open: boolean) => {
		if (open) {
			let selectedProvince: number[] = []
			form.getFieldValue('regionPriceCoeffList')?.forEach((i: { regionCodeList: number[] }, index: number) => {
				if (index !== currentIndex) {
					selectedProvince = selectedProvince.concat(i?.regionCodeList ?? [])
				}
			})
			const filterProvinceData = PROVINCE_DATA.filter(i => !selectedProvince.includes(i.value))
			setOptions(filterProvinceData)
		}
	})
	return (
		<Form.Item name={[currentIndex, 'regionCodeList']} rules={[{ required: true, message: '请选择地区' }]}>
			<Select
				showSearch
				optionFilterProp="label"
				mode="multiple"
				onChange={e => handleChange(e, currentIndex)}
				dropdownRender={dropdownRender(currentIndex)}
				style={{ width: '100%' }}
				// maxTagTextLength={8}
				// maxTagCount={8}
				allowClear={true}
				options={options}
				onDropdownVisibleChange={onDropdownVisibleChange}
			></Select>
		</Form.Item>
	)
}

export default Index
