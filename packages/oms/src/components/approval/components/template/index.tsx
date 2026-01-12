import React, { useEffect, createRef, memo } from '@shared/deps/react'
import { getUserTree, schema } from './config'
import { Columns, FCP, ForwardedRef } from './interface'
import { getTemplateInfo } from '@/api/approval'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { REG_EXP } from '@/const'

const evaluateCondition = (expr: string = '', vars: Record<string, any>) => {
	// 1. 安全地提取变量名（使用正则匹配合法标识符）
	const keys = [...new Set(expr.match(/\b[a-zA-Z_$][\w$]*\b/g) ?? [])]
	// 2. 创建安全的求值环境
	const context = keys.reduce<Record<string, any>>((acc, key) => {
		acc[key] = vars[key]
		return acc
	}, {})
	// 3. 使用Function构造函数安全求值
	try {
		const evaluator = new Function(...keys, `return ${expr}`)
		return !!evaluator(...keys.map(name => context[name]))
	} catch (error) {
		return false
	}
}

const getNextNodeAssigneeListHide = (
	conditionExpressionMap: Record<string, string> = {},
	variablesMap: Record<string, any> = {}
) => {
	return !Object.values(conditionExpressionMap).some(item => {
		const condition = item.replace(/\${|}/g, '').replace(/contains/g, 'includes')
		return evaluateCondition(condition, variablesMap)
	})
}

const Index = React.forwardRef<FormInstance, FCP>((props, ref) => {
	const { formKey, needToAppointNextNodeAssignee, assignOrg, assignPost, onAsyncEffect, state } = props

	const init = () => {
		getTemplateInfo<Columns[] | null>(formKey).then(({ data }) => {
			const defaultRef = createRef<FormInstance>()
			const form = typeof ref !== 'function' ? ref?.current : defaultRef.current
			const { setSchemaByPath, setValueByPath, resetFields } = form ?? {}
			const options = data?.map(col => ({ ...col, label: col.name, value: col.type + Math.random() }))
			const onChange = (e?: any) => {
				const value = e?.target?.value
				const {
					name,
					isUploadFile,
					approvalCommentIsRequired,
					uploadFileIsRequired,
					defaultApprovalComments,
					type
				} = options?.find(col => col.value === value) ?? {}
				// 跨区项目-审批动作-同意外选项-需要选择登录项目
				if (formKey?.includes('cross_region_reply')) {
					setSchemaByPath?.('registeredProjectCode', {
						hidden: name === '同意'
					})
				}

				// 根据审批变量判断是否需要选择下一节点审批处理人
				const nextNodeAssigneeListHide = getNextNodeAssigneeListHide(props.conditionExpressionMap, {
					...props.variablesMap,
					actionName: name,
					actionType: Math.floor(value)
				})
				setSchemaByPath?.('nextNodeAssigneeList', {
					hidden: nextNodeAssigneeListHide
				})

				if (!nextNodeAssigneeListHide) {
					getUserTree(assignOrg, assignPost).then(list => {
						console.log('getUserTree', list)
						setSchemaByPath?.('nextNodeAssigneeList', {
							title: '审批处理人',
							props: { treeData: list }
						})
					})
				}

				setValueByPath?.('actionType', value)
				setSchemaByPath?.('fileList', {
					hidden: !isUploadFile,
					required: uploadFileIsRequired
				})
				setSchemaByPath?.('content', {
					title: '审批意见',
					rules: [
						{ required: approvalCommentIsRequired, message: '请输入审批意见' },
						{
							validator: (_: any, e?: string) => {
								if (e?.length && e?.trim()?.length == 0 && approvalCommentIsRequired) {
									throw new Error('请输入审批意见')
								}
								return true
							}
						}
					]
				})
				if (defaultApprovalComments) {
					setValueByPath?.('content', defaultApprovalComments)
				}
			}
			setSchemaByPath?.('actionType', {
				props: {
					options,
					onChange
				}
			})
			setSchemaByPath?.('fileList', { hidden: true })
			setSchemaByPath?.('content', { rules: void 0 })
			resetFields?.()
			onAsyncEffect?.({ options })
		})
	}

	useEffect(() => {
		init()
	}, [formKey, props?.variablesMap]) // 251112 增加流程变量更改也要重新渲染

	return <FormRender ref={ref} schema={schema({ needToAppointNextNodeAssignee })} />
})

export type { FCP, ForwardedRef }

export default memo(Index, (prevProps, nextProps) => {
	const {
		formKey: prevFormKey,
		needToAppointNextNodeAssignee: prevNeedToAppointNextNodeAssignee,
		variablesMap: preVariablesMap
	} = prevProps
	const { formKey, needToAppointNextNodeAssignee, variablesMap } = nextProps
	// 251112 增加流程变量更改也要重新渲染
	if (
		prevFormKey !== formKey ||
		prevNeedToAppointNextNodeAssignee !== needToAppointNextNodeAssignee ||
		preVariablesMap !== variablesMap
	) {
		return false
	}
	return true
})
