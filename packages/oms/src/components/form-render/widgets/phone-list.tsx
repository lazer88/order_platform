import { ChangeEvent, useEffect } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { Input, Select, Space } from '@shared/deps/antd'
import { FormInstance, Schema } from '@shared/deps/form-render'
import { REG_EXP } from '@/const'

type props = {
	title?: string
	addons: {
		dataPath: string
	} & FormInstance
	schema: Schema
	value?: {
		type?: number
		phoneCode?: {
			code1?: string
			code2?: string
			code3?: string
		}
		fixedCode?: string
	}
}

const types = [
	{
		label: '固话',
		value: 1
	},
	{
		label: '手机号',
		value: 2
	},
	{
		label: '手机号+固话',
		value: 3
	}
]

export default (props: props) => {
	const { addons, value, schema } = props
	const { dataPath, setValueByPath, setErrorFields, setSchemaByPath } = addons
	const [state, setState] = useSetState<Record<string, '' | 'error' | 'warning' | undefined>>({
		code_a: '',
		code_b: '',
		code_c: '',
		fixedCode: ''
	})
	const typesChange = (e: number) => {
		setValueByPath(dataPath, { type: e })
	}

	const phoneCodeChange = ({ target }: ChangeEvent<HTMLInputElement>, num: number) => {
		setValueByPath(dataPath, { ...value, phoneCode: { ...value?.phoneCode, [`code${num}`]: target.value } })
	}

	const fixedCodeChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
		setValueByPath(dataPath, { ...value, fixedCode: target.value })
	}

	const checkError = () => {
		new Promise<void>(resolve => resolve()).then(() => {
			if (value) {
				const { type, phoneCode, fixedCode } = value
				if (type) {
					const setErrorState = (obj: object, message: string) => {
						setState({ ...obj })
						setErrorFields([{ name: dataPath, error: [message] }])
					}
					const checkFixedCodeError = () => {
						if (fixedCode) {
							if (!/^(\(\d{3,4}\)|\d{3,4}-|\s)?\d{7,14}$/.test(fixedCode)) {
								setErrorState({ fixedCode: 'error' }, '固定电话格式错误！')
							} else {
								setErrorState({ fixedCode: '' }, '')
							}
						} else if (value?.type) {
							setErrorState({ fixedCode: 'error' }, '请输入固定电话！')
						}
					}
					const checkPhoneCodeError = () => {
						if (phoneCode && Object.values(phoneCode).filter(e => e).length) {
							const obj: Record<string, string> = phoneCode
							const error: Record<string, '' | 'error' | 'warning' | undefined> = {
								code_a: '',
								code_b: '',
								code_c: ''
							}
							const errorarr: string[] = []
							for (let key in obj) {
								if (
									obj[key] &&
									!REG_EXP[1].test(
										obj[key]
									)
								) {
									error[key.replace(/\d/, e => `_${String.fromCharCode(Number(e) + 96)}`)] = 'error'
									errorarr.push(key.replaceAll('code', '手机号'))
								}
							}
							if (errorarr.length) {
								setErrorState(error, `${errorarr.join('、')}格式错误！`)
							} else {
								for (let key in obj) {
									for (let _key in obj) {
										if (
											key !== _key &&
											obj[key] &&
											obj[key] === obj[_key] &&
											!errorarr.find(e => e === key.replaceAll('code', '手机号'))
										) {
											error[key.replace(/\d/, e => `_${String.fromCharCode(Number(e) + 96)}`)] =
												'error'
											errorarr.push(key.replaceAll('code', '手机号'))
										}
									}
								}
								setState({ ...error })
								if (errorarr.length) {
									setErrorState({}, `${errorarr.join('、')}重复，请重新输入！`)
								} else {
									if (value?.type === 2) {
										setErrorState({ code_a: '' }, '')
									} else {
										checkFixedCodeError()
									}
								}
							}
						} else {
							if (value?.type === 2) {
								setErrorState({ code_a: 'error', code_b: '', code_c: '' }, '请输入手机号！')
							} else if (!value?.fixedCode) {
								setErrorState(
									{ code_a: 'error', code_b: '', code_c: '', fixedCode: 'error' },
									'请输入手机号、固定电话！'
								)
							}
						}
					}
					if (value?.type === 1) {
						checkFixedCodeError()
					} else if (value?.type === 2 || value?.type === 3) {
						checkPhoneCodeError()
					}
				} else if (schema.required) {
					setErrorFields([{ name: dataPath, error: ['请选择${title}!'] }])
				} else {
					setState({ code_a: '', code_b: '', code_c: '', fixedCode: '' })
					setErrorFields([{ name: dataPath, error: [''] }])
				}
			}
		})
	}

	useEffect(() => {
		checkError()
		if (!props.schema.rules) {
			setSchemaByPath(dataPath, {
				...props.schema,
				rules: [
					{
						validator: (_: object, e: props['value']) => (schema.required ? !!e?.type : true),
						message: '请选择${title}！'
					},
					{
						validator: (_: object, e: props['value']) =>
							!(
								(e?.type === 1 || e?.type === 3) &&
								e?.fixedCode &&
								!/^(\(\d{3,4}\)|\d{3,4}-|\s)?\d{7,14}$/.test(e?.fixedCode)
							),
						message: '固定电话格式错误！'
					},
					{
						validator: (_: object, e: props['value']) => !(e?.type === 1 && !e?.fixedCode),
						message: '请输入固定电话！'
					},
					{
						validator: (_: object, e: props['value']) => {
							const obj: Record<string, string> | undefined = e?.phoneCode
							const error: Record<string, '' | 'error' | 'warning' | undefined> = {
								code_a: '',
								code_b: '',
								code_c: ''
							}
							const errorarr: string[] = []
							for (let key in obj) {
								if (
									obj[key] &&
									!REG_EXP[1].test(
										obj[key]
									)
								) {
									error[key.replace(/\d/, e => `_${String.fromCharCode(Number(e) + 96)}`)] = 'error'
									errorarr.push(key.replaceAll('code', '手机号'))
								}
							}
							return new Promise<void>((resolve, reject) => {
								if (Object.values(error).filter(e => e).length) {
									setState({ ...error })
									reject(`${errorarr.join('、')}格式错误！`)
								} else {
									resolve()
								}
							})
						}
					},
					{
						validator: (_: object, e: props['value']) => {
							const obj: Record<string, string> | undefined = e?.phoneCode
							const error: Record<string, '' | 'error' | 'warning' | undefined> = {
								code_a: '',
								code_b: '',
								code_c: ''
							}
							const errorarr: string[] = []
							for (let key in obj) {
								for (let _key in obj) {
									if (key !== _key && obj[key] && obj[key] === obj[_key]) {
										error[key.replace(/\d/, e => `_${String.fromCharCode(Number(e) + 96)}`)] =
											'error'
										errorarr.push(key.replaceAll('code', '手机号'))
									}
								}
							}
							return new Promise<void>((resolve, reject) => {
								if (Object.values(error).filter(e => e).length) {
									setState({ ...error })
									reject(`${errorarr.join('、')}重复，请重新输入！`)
								} else {
									resolve()
								}
							})
						}
					},
					{
						validator: (_: object, e: props['value']) =>
							!(e?.type === 2 && !Object.values(e?.phoneCode || {}).filter(e => e).length),
						message: '请输入手机号！'
					}
				]
			})
		}
	}, [value])

	return (
		<Space.Compact>
			<Select
				value={props.value?.type}
				allowClear
				placeholder="请选择联系方式"
				status={!value?.type && schema.required ? 'error' : ''}
				options={types}
				onChange={typesChange}
				style={{ flex: '0 0 140px' }}
			/>
			{props.value?.type !== 1 && (
				<>
					<Input
						value={props.value?.phoneCode?.code1}
						placeholder="请输入手机号1"
						status={!value?.type && schema.required ? 'error' : state.code_a}
						maxLength={11}
						allowClear
						onChange={e => phoneCodeChange(e, 1)}
						onInput={(e: ChangeEvent<HTMLInputElement>) => {
							e.target.value = e.target.value.replace(/[^\d]/g, '')
							return e
						}}
					/>
					<Input
						value={props.value?.phoneCode?.code2}
						placeholder="请输入手机号2"
						status={state.code_b}
						maxLength={11}
						allowClear
						onChange={e => phoneCodeChange(e, 2)}
						onInput={(e: ChangeEvent<HTMLInputElement>) => {
							e.target.value = e.target.value.replace(/[^\d]/g, '')
							return e
						}}
					/>
					<Input
						value={props.value?.phoneCode?.code3}
						placeholder="请输入手机号3"
						status={state.code_c}
						maxLength={11}
						allowClear
						onChange={e => phoneCodeChange(e, 3)}
						onInput={(e: ChangeEvent<HTMLInputElement>) => {
							e.target.value = e.target.value.replace(/[^\d]/g, '')
							return e
						}}
					/>
				</>
			)}
			{(props.value?.type === 1 || props.value?.type === 3) && (
				<Input
					placeholder="请输入固话"
					status={state.fixedCode}
					maxLength={13}
					allowClear
					onChange={fixedCodeChange}
					onInput={(e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.replace(/[^\d-]/g, '')
						return e
					}}
				/>
			)}
		</Space.Compact>
	)
}
