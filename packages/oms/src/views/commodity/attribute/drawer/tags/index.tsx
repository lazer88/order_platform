import { WidgetProps } from '@/components/form-render'
import { useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import { Input, Tag, InputRef, message, TagProps } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { REG_EXP } from '@/const'
import React, { ChangeEvent, RefObject, useEffect, useImperativeHandle, useRef, useState } from '@shared/deps/react'
import { DndProvider } from '@shared/deps/react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import update from 'immutability-helper'
import { FlipMove } from '@shared/deps'
import modules from './style.module.scss'
import SortMove from './sort-move'

interface FCP extends Omit<WidgetProps, 'value'> {
	value?: { id: number; name: string }[]
	tagRef: RefObject<{ close: () => Promise<void> }>
}

interface State {
	open: boolean
	create: boolean
	updateKey?: React.Key
	list: { id: number; name: string; status?: string }[]
}

interface TagFCP extends TagProps {
	update: boolean
	value?: string
	index?: React.Key
}

const Index: React.FC<FCP> = props => {
	const inputRef = useRef<InputRef>(null)
	const [state, setState] = useSetState<State>({
		open: false,
		create: false,
		list: props.value ?? []
	})

	const onCreate = () => {
		setState({ create: true })
	}

	const Tags: React.FC<TagFCP> = ({ update, value, index, ...tagProps }) => {
		const [input, setInput] = useState(value ?? '')

		const onInputHandle = (e: ChangeEvent<HTMLInputElement>) => {
			setInput(e.target.value)
		}

		const onValueHandle = () => {
			if (input) {
				const repeat = state.create
					? state.list.some(tag => tag.name === input)
					: state.list.filter(tag => tag.id !== index).some(tag => tag.name === value)
				const rules = [
					{
						value: repeat,
						message: `${input}${props.schema?.title}已存在`
					},
					{
						value: REG_EXP[6].test(input),
						message: '请输入中文、大小写字母、数字、标点符号或特殊符号！'
					}
				]
				if (rules.some(rule => rule.value)) {
					inputRef.current?.focus()
					message.error(rules.find(rule => rule.value)?.message)
				} else {
					const list = state.create
						? [
								...state.list,
								{
									id: state.list.length ? Math.max(...state.list.map(tag => tag.id)) + 1 : 0,
									name: input,
									status: 'create'
								}
						  ]
						: state.list.map(tag => {
								if (tag.id === index) tag.name = input
								return tag
						  }) ?? []
					setState({ create: false, updateKey: void 0, list })
				}
			} else {
				setState({ create: false, updateKey: void 0 })
			}
		}

		useImperativeHandle(props.tagRef, () => ({
			close: () => {
				return new Promise(reslove => {
					setState({ create: false, updateKey: void 0 })
					reslove()
				})
			}
		}))

		return update ? (
			<Input
				ref={inputRef}
				value={input}
				className="tag-input"
				placeholder="请输入属性值"
				maxLength={100}
				onInput={onInputHandle}
				onBlur={onValueHandle}
				onPressEnter={onValueHandle}
			/>
		) : (
			<Tag {...tagProps} />
		)
	}

	const onClose = (e: React.MouseEvent, key: React.Key) => {
		const list = state.list.filter(item => item.id !== key)
		e.preventDefault()
		setState({ list })
	}

	const onSortUpdate = (oldIndex: number, newIndex: number) => {
		setState({
			list: update(state.list, {
				$splice: [
					[oldIndex, 1],
					[newIndex, 0, state.list[oldIndex]]
				]
			})
		})
		inputRef.current?.focus()
	}

	useUpdateLayoutEffect(() => {
		props.onChange(state.list)
	}, [state.list])

	useEffect(() => {
		if (state.create || state.updateKey !== void 0) {
			const onFocus = () => {
				if (inputRef.current) {
					inputRef.current.focus()
				} else {
					setTimeout(() => {
						onFocus()
					}, 30)
				}
			}
			onFocus()
		}
	}, [state.create, state.updateKey])

	useEffect(() => {
		if (props.value?.length) {
			setState({ list: props.value })
		}
	}, [props.value])

	return (
		<>
			{props.readOnly ? (
				props.value?.map(e => e.name).join('，')
			) : (
				<DndProvider backend={HTML5Backend}>
					<FlipMove className={modules.tags}>
						{state.list.map((tag, index) => {
							return (
								<span className={modules.tag} data-id={tag.id} key={tag.id}>
									<SortMove index={index} onUpdate={onSortUpdate}>
										<Tags
											update={state.updateKey === tag.id}
											value={tag.name}
											closable
											color="processing"
											index={tag.id}
											onClose={e => onClose(e, tag.id)}
											onDoubleClick={() => setState({ updateKey: tag.id })}
										>
											{tag.name}
										</Tags>
									</SortMove>
								</span>
							)
						})}
						{state.list.length < (props.schema?.max ?? 10) ? (
							<span className="create">
								<Tags
									className="create-tag"
									update={state.create}
									icon={<PlusOutlined />}
									onClick={onCreate}
								>
									添加
								</Tags>
							</span>
						) : (
							<></>
						)}
					</FlipMove>
				</DndProvider>
			)}
		</>
	)
}

export default Index
