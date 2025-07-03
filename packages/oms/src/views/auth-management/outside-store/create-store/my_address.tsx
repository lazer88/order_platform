import React, { useCallback, useEffect, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { WidgetProps } from '@shared/deps/form-render'
import { Input, Cascader, Form, Row, Col } from '@shared/deps/antd'
import type { StoreState } from '@/store'
import { getFourLevelAddress } from '@/api/request'
import type { DefaultOptionType } from '@shared/deps/antd'

interface FCP extends Omit<WidgetProps, 'value'> {
	value?: {
		code?: number[]
		detail?: string
	}
}
interface Address extends DefaultOptionType {}

const StreetInfo: Record<string, { label?: string; value?: number }[] | undefined> = {}

const getStreetInfo = (code: string | number = '') => {
	return new Promise<Address[] | undefined>(resolve => {
		if (StreetInfo[code]) {
			resolve(StreetInfo[code])
		} else {
			getFourLevelAddress(code).then(({ data }) => {
				const handler = (_list?: { code: number; name: string }[]) => {
					return _list?.map(_col => {
						const { code, name } = _col ?? {}
						return {
							label: name,
							value: code
						}
					})
				}
				StreetInfo[code] = handler(data)
				resolve(StreetInfo[code])
			})
		}
	})
}

const Index: React.FC<FCP> = props => {
	const { value } = props
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const [options, setOptions] = useState<DefaultOptionType[]>(administrativeCode?.options ?? [])

	const setAreatInfo = useCallback((code?: number, options?: Address[]) => {
		if (code) {
			const _options = [...(options ?? [])]
			const handler = (list?: Address[] | null) => {
				list?.forEach(col => {
					if (col.value === code && !col.children?.length) {
						getStreetInfo(col.value).then(data => {
							col.children = data
							setOptions(_options)
						})
					} else if (col.children) {
						handler(col.children)
					}
				})
			}
			handler(_options)
		}
	}, [])

	const init = useCallback(() => {
		const handler = (list?: Address[] | null): Address[]  | undefined => {
			return list?.map(col => {
				const { label, value, children } = col
				return {
					label,
					value,
					isLeaf: false,
					children: handler(children)
				}
			})
		}
		setOptions(handler(options) ?? [])
	}, [])

	useEffect(() => {
		const [, , areatCode] = value?.code ?? []
		setAreatInfo(areatCode, options)
	}, [value?.code])

	useEffect(init, [])

	return (
		<Row>
			<Col span={10}>
				<Form.Item
					name={['address', 'code']}
					rules={[
						{
							required: true,
							validator(rule, value) {
								if (value.length !== 4) {
									return Promise.reject(new Error('请选择省市区街道'))
								} else return Promise.resolve()
							}
						}
					]}
				>
					<Cascader
						placeholder="请选择省市区"
						options={options}
						allowClear
						changeOnSelect
						loadData={() => {}}
					/>
				</Form.Item>
			</Col>
			<Col span={14}>
				<Form.Item name={['address', 'detail']} rules={[{ required: true, message: '请输入详细地址' }]}>
					<Input placeholder="请输入详细地址" allowClear maxLength={128} />
				</Form.Item>
			</Col>
		</Row>
	)
}

export { StreetInfo }

export default Index
