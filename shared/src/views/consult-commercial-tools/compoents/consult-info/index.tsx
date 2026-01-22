import TitleBar from "@/components/title-bar";
import { Descriptions, Radio } from "@shared/deps/antd";
import { DescripItem, getShowByValue } from "@shared/src/views/consult-technology/product-selection/config";
import modules from './index.module.scss'

interface IProps {
	seriesName?: string
	selectionRequirement?: string
	file?: string
	isFactory?: number		// 是否指定厂家
	factoryName?: string	// 厂家名称
}

export default function Index(props: IProps) {
	const {
		seriesName,
		selectionRequirement,
		file,
		isFactory,
		factoryName
	} = props
	return <div>
		<div style={{ marginBottom: '45px' }}></div>
		<TitleBar label={'咨询信息'}></TitleBar>
		<div className={modules['card']}>
			<TitleBar label={'产品信息'}></TitleBar>
			<Descriptions column={3}>
				{DescripItem('产品系列', <>{seriesName ? seriesName : '/'}</>)}
			</Descriptions>
			<TitleBar label={'咨询内容'} style={{ marginTop: '48px' }}></TitleBar>
			<Descriptions column={3}>
				{DescripItem('技术要求', <>{selectionRequirement}</>)}
			</Descriptions>
			<Descriptions column={3}>
				{DescripItem('指定厂家', <>
					<Radio.Group
						disabled
						options={[
							{ value: 0, label: '不指定厂家' },
							{ value: 1, label: '指定厂家' },
						]}
						value={isFactory}
					/>
					<span>{factoryName}</span>
				</>)}
			</Descriptions>
			<Descriptions column={3}>
				{DescripItem(
					'附件',
					<div>{file ? getShowByValue(file) : '--'}</div>
				)}
			</Descriptions>
		</div>
	</div>
}