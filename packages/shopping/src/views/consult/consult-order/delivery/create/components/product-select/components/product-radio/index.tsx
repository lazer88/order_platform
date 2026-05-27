import TitleBar from '@/components/title-bar'
import { ICategoryListItem } from '@/interface/consult-order'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Checkbox, Col, Form, Radio, Row } from '@shared/deps/antd'
import { FC, useEffect, useState } from '@shared/deps/react'

interface IProps {
	formName: string
	dataList?: ICategoryListItem[]
	title: string
	includeMap?: Map<number, true>
}

const FormItemProductRadio: FC<IProps> = ({ formName, dataList, title, includeMap }) => {
	const [options, setOptions] = useState<any[]>([])

	useEffect(() => {
		if (dataList) {
			changeDataList(dataList, includeMap)
		}
	}, [dataList, includeMap])

	const changeDataList = useMemoizedFn((dataList: ICategoryListItem[], includeMap) => {
		const options = dataList?.map(item => {
			const disabled = includeMap ? !includeMap.has(item.id) : false
			return {
				label: item.name,
				value: item.id,
				disabled: disabled || item.disable
			}
		})
		setOptions(options)
	})

	return (
		<div className="mb-8">
			<TitleBar label={title} />

			<Form.Item name={formName}>
				<Radio.Group style={{ width: '100%' }}>
					<Row>
						{options.map(i => {
							return (
								<Col className="mb-8" span={6} key={i.value}>
									<Radio disabled={i.disabled} value={i.value}>
										{i.label}
									</Radio>
								</Col>
							)
						})}
					</Row>
				</Radio.Group>
			</Form.Item>
		</div>
	)
}

export default FormItemProductRadio
