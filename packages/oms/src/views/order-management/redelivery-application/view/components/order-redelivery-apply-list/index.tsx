import React, { useMemo } from '@shared/deps/react'
import { Row, Typography } from '@shared/deps/antd'
import sortProperties from 'form-render/es/models/sortProperties'
import style from './style.module.scss'
import { Schema } from '@/components/form-render'
import { FCP } from './interface'
import cx from 'classnames'

const Index: React.FC<FCP> = props => {
	const { fields, schema, rootPath, renderCore } = props
	const itemSchema = useMemo(() => schema?.items?.properties ?? {}, [schema])
	return (
		<div className={cx(style.list, 'ant-form-item')}>
			{fields?.map((field: { name: number }, index: number) => {
				return (
					<div className={style.list_item} key={index}>
						<Typography.Text className={style.list_item_title} strong>
							改发明细{(fields?.length ?? 0) > 1 ? '-' + (index + 1) : ''}
						</Typography.Text>
						<Row className={style.list_item_content}>
							{sortProperties(Object.entries(itemSchema)).map((info: [string, Schema]) => {
								const [dataIndex, item] = info
								const fieldSchema = {
									type: 'object',
									properties: {
										[dataIndex]: {
											...item,
											fieldCol: 24
										}
									}
								}
								return renderCore({
									schema: fieldSchema,
									parentPath: [field.name],
									rootPath: [...rootPath, field.name],
									key: dataIndex
								})
							})}
						</Row>
					</div>
				)
			})}
		</div>
	)
}

export default Index
