import { Form, Input, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { Rule } from '@shared/deps/antd';
import { editRowProps } from '../interface';

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const similarModel = Form.useWatch(namePath ? [namePath, record.key, 'similarModel'] : [record.key, 'similarModel'])

	const required = useMemo(() => {
		return [
			{
				validator: async (rule: Rule, value: string) => {
					const reg =
						/[^a-z0-9A-Z\u4e00-\u9fa5',.():;"![\]{}<>=?$，。《》【】（）：；…“”、？！‘’=~@#^+_－¥%&*|/￥——ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ\- ]/g
					if (value && !/^[^\s]+(\s+[^\s]+)*$/.test(value)) {
						return Promise.reject('前后不能有空格')
					} else if (reg.test(value)) {
						return Promise.reject('请输入中英文、数字、标点符号、特殊符号、罗马数字')
					}
				}
			}
		]
	}, [record.similarModel, similarModel])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.similarModel}
			rules={required}>
			<Input
				placeholder='请输入'
				maxLength={100}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
