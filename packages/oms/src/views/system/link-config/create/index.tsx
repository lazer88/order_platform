import useLocation from '@/hooks/use-location'
import React, { ReactNode, createContext, useContext, useEffect, useRef } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { Button, message } from '@shared/deps/antd'
import { CreateLinkContext, schema, companyList, customerList, CompanyProps } from './config'
import { getCreateUpdateLinkNode, getSpecifiedFieldValue } from '@/api/system/line-config'
import { WatchProperties } from '@shared/deps/form-render'
import { Condition, Locations } from './interface'
import FormRender, { FormInstance } from '@/components/form-render'
import ScrollBar from 'react-custom-scrollbars'
import ReactBus from '@/utils/react-bus'
import modules from './index.module.scss'
import Bpmn, { BpmnRefProps } from './components/bpmn'

const Index: React.FC = () => {
	const formRef = useRef<FormInstance>(null)
	const bpmnRef = useRef<BpmnRefProps>(null)
	const { state: HistoryState } = useLocation() as Locations
	const { linkInfo } = useContext(CreateLinkContext)
	const [state, setState] = useSetState({ submit: false })

	// 查询已配置用户
	const getConfigUserInfo = ({
		useConditions,
		orderType,
		productLine
	}: {
		useConditions: number
		orderType: number
		productLine: number
	}) => {
		const config: Record<string, string> = {
			2: 'selectChannel',
			4: 'selectCustomer'
		}
		if ([2, 4].includes(useConditions) && orderType && productLine) {
			const params = {
				linkType: 1,
				appointObject: config[useConditions],
				orderType,
				productLine
			}
			getSpecifiedFieldValue(params).then(({ data }: { data: number[] }) => {
				if (useConditions === 2) {
					const listHandle: (arr?: CompanyProps[], list?: number[]) => CompanyProps[] | undefined = (
						arr,
						list
					) => {
						return arr?.map(e => {
							const { id, name, children } = e
							return {
								id,
								name,
								disableCheckbox: list?.some(n => n === id),
								children: listHandle(children, list)
							}
						})
					}
					const selectChannel: { value: number }[] | undefined =
						formRef.current?.getValueByPath('selectChannel')
					const list = data.filter(e => !selectChannel?.some(obj => obj.value === e))
					formRef.current?.setSchemaByPath('selectChannel', {
						props: { treeData: listHandle(companyList, list) }
					})
				} else if (useConditions === 4) {
					const selectCustomer: number[] = formRef.current?.getValueByPath('selectCustomer')
					const list = data.filter(e => !selectCustomer?.some(n => n === e))
					formRef.current?.setSchemaByPath('selectCustomer', {
						props: {
							options: customerList.map(e => {
								const { id, name } = e
								return { id, name, disabled: list.some(n => n === id) }
							})
						}
					})
				}
			})
		}
	}

	const watch: WatchProperties = {
		useConditions: useConditions => {
			const orderType = formRef.current?.getValueByPath('orderType')
			const productLine = formRef.current?.getValueByPath('productLine')
			getConfigUserInfo({ useConditions, orderType, productLine })
		},
		productLine: productLine => {
			const useConditions = formRef.current?.getValueByPath('useConditions')
			const orderType = formRef.current?.getValueByPath('orderType')
			getConfigUserInfo({ useConditions, orderType, productLine })
		},
		orderType: orderType => {
			const useConditions = formRef.current?.getValueByPath('useConditions')
			const productLine = formRef.current?.getValueByPath('productLine')
			getConfigUserInfo({ useConditions, productLine, orderType })
		}
	}

	// 取消
	const onExit = () => {
		ReactBus.$emit('closeCurrentPage', { to: '/system/link-config' })
	}

	// 提交表单信息
	const onSubmit = () => {
		formRef.current
			?.validateFields()
			.then(data => {
				// sortRef.current?.getValues().then(nodeList => {})
				bpmnRef.current
					?.submit()
					.then(bpmnInfo => {
						const { name, type, useConditions, ...obj } = data
						const conditionList: Condition[] = Object.keys(obj)
							.filter(e => obj[e])
							.map(e => {
								let nodeInfo: string | Object = obj[e]
								if (nodeInfo instanceof Array) {
									if (e === 'selectChannel') {
										nodeInfo = nodeInfo.map((e: { value: number }) => e.value).join(',')
									} else {
										nodeInfo = nodeInfo.join(',')
									}
								}
								return { fieldCode: e, fieldValue: nodeInfo.toString() }
							})
						const params = {
							name,
							type,
							linkVersionId: linkInfo?.linkVersionId,
							conditionList,
							...bpmnInfo
						}
						setState({ submit: true })
						getCreateUpdateLinkNode(params)
							.then(({ data }) => {
								console.log(data)
								message.success(
									`成功${HistoryState?.type === 'create' ? '新增' : '编辑'}业务链路：${name}`
								)
								onExit()
							})
							.catch(() => {
								setState({ submit: false })
							})
					})
					.catch((err: string) => {
						message.error(err)
					})
			})
			.catch(() => {})
	}

	useEffect(() => {
		if (HistoryState?.type === 'update') {
			const { useConditions, productLine, orderType } = linkInfo ?? {}
			formRef.current?.setSchemaByPath('name', { readOnly: true })
			formRef.current?.setValues(linkInfo)
			if (useConditions && productLine && orderType) {
				getConfigUserInfo({ useConditions, productLine, orderType })
			}
		}
	}, [linkInfo])

	return (
		<div className={modules.link_confog}>
			<ScrollBar autoHide style={{ height: 'calc(100vh - 212px)' }}>
				<FormRender ref={formRef} schema={schema(formRef, HistoryState?.type)} watch={watch} />
				<Bpmn ref={bpmnRef} />
			</ScrollBar>
			<div className="submit-btn">
				<Button type="primary" ghost onClick={onExit}>
					取消
				</Button>
				<Button type="primary" loading={state.submit} onClick={onSubmit}>
					确定
				</Button>
			</div>
		</div>
	)
}

export { CreateLinkContext }

export default Index
