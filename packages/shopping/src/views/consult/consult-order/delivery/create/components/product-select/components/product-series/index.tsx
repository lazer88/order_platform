import TitleBar from '@/components/title-bar'
import { ICategoryListItem } from '@/interface/consult-order'
import { Form } from '@shared/deps/antd'
import { FC, useEffect, useMemo } from '@shared/deps/react'
import Style from './index.module.scss'
import { cx } from '@shared/deps'
import { useMemoizedFn } from '@shared/deps/ahooks'
interface IProps {
	formName: string
	dataList?: ICategoryListItem[]
	title: string
	searchValue?: string
}

interface ISelectPicker {
	dataList?: ICategoryListItem[]
	onChange?: (v: any) => any
	value?: number
	searchValue?: string
}

const FormProductSeries: FC<IProps> = ({ title, dataList, formName, searchValue }) => {
	return (
		<div>
			<TitleBar label={title} />
			<Form.Item name={formName}>
				<SelectPicker dataList={dataList} searchValue={searchValue} />
			</Form.Item>
		</div>
	)
}

export default FormProductSeries

const SelectPicker: FC<ISelectPicker> = ({ dataList, value, onChange, searchValue }) => {
	const list = useMemo(() => {
		if (!searchValue) {
			return dataList
		}
		return dataList
			?.filter(i => i.name?.includes(searchValue))
			.map(i => {
				return {
					...i,
					name: i.name?.replace(
						searchValue,
						`<span style="color: #503fa6;font-weight: 700">${searchValue}</span>`
					)
				}
			})
	}, [dataList, searchValue])

	return (
		<div className={Style['select-picker-wrapper']}>
			{list?.map(item => (
				<div
					className={cx(Style['select-picker-item'], {
						[Style['select-picker-item-active']]: item.id === value
					})}
					key={item.id}
					onClick={() => onChange?.(item.id)}
					dangerouslySetInnerHTML={{ __html: item.name }}
				/>
			))}
		</div>
	)
}
