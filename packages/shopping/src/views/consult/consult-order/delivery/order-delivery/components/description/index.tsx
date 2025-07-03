import { Col, Row, Typography } from '@shared/deps/antd'
import { FC } from '@shared/deps/react'
import { IListConfigListItem } from '../../interface'
import Style from './index.module.scss'
import TitleBar from '@/components/title-bar'
import { useMemoizedFn } from '@shared/deps/ahooks'
interface IProps {
	data?: any
	configList: IListConfigListItem[]
	span?: number
	labelCol?: number
	wrapperCol?: number
	title?: string
	ellipsisExclude?: string[]
}

const Description: FC<IProps> = ({
	data,
	configList,
	span = 12,
	labelCol = 8,
	wrapperCol = 16,
	title,
	ellipsisExclude
}) => {
	const renderContent = useMemoizedFn((item: IListConfigListItem) => {
		const text = item.render ? item.render?.(data) || '--' : data?.[item.key] || '--'
		if (item.ellipsis || !ellipsisExclude?.includes(item.key)) {
			return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
		}
		return text
	})

	return (
		<div>
			{title ? <TitleBar label={title} /> : null}
			<Row>
				{configList.map(item => {
					return (
						<>
							{item.blockSpread ? <Col key={item.key} span={24} /> : null}
							<Col key={item.key} className={Style['desc-item']} span={item.span ?? span}>
								<Row>
									<Col
										className={Style['desc-item-label']}
										style={item.labelStyle}
										span={item.labelCol ?? labelCol}
									>
										{item.label}:&nbsp;
									</Col>
									<Col className={Style['desc-item-value']} span={item.wrapperCol ?? wrapperCol}>
										{renderContent(item)}
									</Col>
								</Row>
							</Col>
						</>
					)
				})}
			</Row>
		</div>
	)
}

export default Description
