import React, { useEffect, useMemo } from '@shared/deps/react'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { FCP } from './interface'
import { Form, Row, Space, Typography } from '@shared/deps/antd'
import { space } from '@/const'
import { Schema } from '@/components/form-render'
import { DELIVERY_TYPE } from '../receive-info-select/modal/config'
import { DependentContext } from './config'
import sortProperties from 'form-render/es/models/sortProperties'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const Index: React.FC<FCP> = props => {
	const { rootPath, fields, schema, renderCore, addItem, removeItem } = props
	const parent = Form.useWatch(rootPath)
	const deliveryType = Form.useWatch('deliveryType') as DELIVERY_TYPE
	const multiplePlacesUnload = Form.useWatch('multiplePlacesUnload') as number

	const dependent = useMemo(() => {
		return {
			parent,
			deliveryType,
			multiplePlacesUnload
		}
	}, [parent, deliveryType, multiplePlacesUnload])

	const itemSchema = useMemo(() => schema?.items?.properties ?? {}, [schema])

	const init = useMemoizedFn(() => {
		if (multiplePlacesUnload) {
			const m = deliveryType === DELIVERY_TYPE.CONSTRUCTION_SITEADDRESS ? multiplePlacesUnload : 1
			const fl = fields?.length ?? 0
			if (fl > m) {
				const n = fl - m
				Array.from(new Array(n)).forEach(() => {
					removeItem(fl - 1)
				})
			} else {
				const n = m - fl
				Array.from(new Array(n)).forEach(() => {
					addItem({})
				})
			}
		}
	})

	useEffect(init, [deliveryType, multiplePlacesUnload])

	return (
		<div className={style.change_list}>
			<DependentContext.Provider value={dependent}>
				{fields?.map((field: { name: number }, index: number) => {
					return (
						<div className={style.change_list_item} key={index}>
							<Typography.Text className={style.change_list_item_title} strong>
								改发明细{(fields?.length ?? 0) > 1 ? '-' + (index + 1) : ''}
							</Typography.Text>
							<Row>
								<Space className={style.change_list_item_content} direction="vertical" size={32}>
									{sortProperties(Object.entries(itemSchema)).map((info: [string, Schema]) => {
										const [dataIndex, item] = info
										const fieldSchema = {
											type: 'object',
											properties: {
												[dataIndex]: {
													...item,
													props: {
														...item.props,
														dependent: {
															index,
															...dependent
														}
													},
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
								</Space>
							</Row>
						</div>
					)
				})}
			</DependentContext.Provider>
		</div>
	)
}

export default Index
