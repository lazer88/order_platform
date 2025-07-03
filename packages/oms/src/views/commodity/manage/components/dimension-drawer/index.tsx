import CompDrawer from '@/components/drawer'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getCommodityApplicationDimension } from '@/api/commodity'
import { ICommodityDimension } from '@/interface/commodity'
import { Col, Row, Space, Switch, Typography } from '@shared/deps/antd'
import Style from './index.module.scss'
import TitleBar from '@/components/title-bar'

interface FCP {
	options: any[]
	statusDict: any[]
	data: { id: number; categoryPathName: string; model: string; code: string; applicationDimension: number }
	onClose: () => void
	onSubmit: Function
	open?: boolean
}


const DimensionDrawer: React.FC<FCP> = ({ open, options, data, onClose, onSubmit, statusDict }) => {
	const { id, categoryPathName, model, code, applicationDimension } = data ?? {}
	const form = useRef<FormInstance>(null)
	const [dimensionData, setDimensionData] = useState<ICommodityDimension>()
	const [productCodeIds, setProductCodeIds] = useState<number[]>([])
    const schema: Schema = {
        type: 'object',
        displayType: 'row',
        labelCol: 5,
        fieldCol: 19,
        properties: {
            categoryPathName: {
                type: 'string',
                title: '商品类目',
                readOnly: true
            },
            model: {
                type: 'string',
                title: '商品型号',
                readOnly: true
            },
            code: {
                type: 'string',
                title: '商品编码',
                readOnly: true
            },
            applicationDimension: {
                type: 'number',
                title: '应用维度',
                widget: 'select',
                placeholder: '请选择应用维度',
                required: true,
                props: {
                    options
                }
            }
        }
    }
    
	const handleSubmit = () => {
		form.current?.validateFields().then(({ applicationDimension }) => {
			onSubmit({ id, applicationDimension, enableProductionCodeIds: productCodeIds })
		})
	}

	useEffect(() => {
		if (!open) {
			setProductCodeIds([])
			setDimensionData(undefined)
		}
	}, [open])

	const getDimensionData = useMemoizedFn(async () => {
		const res = await getCommodityApplicationDimension(id)
		if (res.data) {
			// 若商品【不存在子码】，则默认：不指定生产用编码，且不可修改；
			if (!res.data.hasSubCode) {
				if (form.current) {
					const { setSchemaByPath, setValues } = form.current
					setSchemaByPath('applicationDimension', {
						disabled: true,
						props: { options }
					})
					setValues({
						applicationDimension: options.find((i: any) => i.label === '不指定生产用编码')?.value
					})
				}
			}
			const activeStatus: number[] = []
			res.data?.productionCodeInfoList?.map(i => {
				const isChecked = statusDict?.find(item => item.value === i.status.toString())?.label === '启用'
				if (isChecked) {
					activeStatus.push(i.productionCodeId)
				}
			})

			setProductCodeIds(activeStatus)
			setDimensionData(res.data)
		}
	})

	useEffect(() => {
		if (data?.id && open) {
			getDimensionData()
		}
	}, [data, open])

	const init = () => {
		if (form.current) {
			const { setSchemaByPath, setValues } = form.current
			setSchemaByPath('applicationDimension', {
				props: { options }
			})
			setValues({
				id,
				categoryPathName: categoryPathName || '--',
				model: model || '--',
				code: code || '--',
				applicationDimension: applicationDimension?.toString()
			})
		} else {
			setTimeout(() => {
				init()
			})
		}
	}

	useEffect(() => {
		if (id && open) {
			init()
		}
	}, [id, open])

	// 切换生产编码
	const handleSwitchCode = useMemoizedFn((checked: boolean, productionCodeId: number) => {
		const newCodeIds = [...productCodeIds]
		if (checked) {
			newCodeIds.push(productionCodeId)
		} else {
			newCodeIds.splice(newCodeIds.indexOf(productionCodeId), 1)
		}
		setProductCodeIds(newCodeIds)
	})

	const renderDimensionData = useMemo(() => {
		return (
			<div className={Style['dimension-wrapper']}>
				{dimensionData?.productionCodeInfoList?.map(i => {
					const isChecked = productCodeIds.includes(i.productionCodeId)

					return (
						<div className={Style['dimension-item']} key={i.productionCodeId}>
							<TitleBar
								label={
									<div className={Style['dimension-item-title']}>
										生产用编码：<span className="mr-16">{i.productionCode}</span>
										<Switch
											defaultChecked={isChecked}
											className="ml-16"
											onChange={checked => handleSwitchCode(checked, i.productionCodeId)}
											disabled={!i.isConfig}
											checkedChildren="已启用"
											unCheckedChildren="已禁用"
										/>
									</div>
								}
							/>
							<div className={Style['dimension-item-content']}>
								<div className={Style['dimension-item-content-title']}>
									展示名称：
									<Typography.Text
										className={Style['dimension-item-content-text']}
										ellipsis={{ tooltip: i.displayName }}
									>
										{i.displayName || '--'}
									</Typography.Text>
								</div>
								{i?.propertyInfoList ? (
									<Row className={Style['dimension-item-content-list']}>
										{i?.propertyInfoList?.map((item, idx) => {
											return (
												<>
													<Col
														className={Style['dimension-item-content-item']}
														span={8}
														key={idx}
														style={{ justifyContent: 'end' }}
													>
														<Typography.Text
															ellipsis={{
																tooltip: item.propertyName
															}}
															className={Style['dimension-item-content-label']}
														>
															{item.propertyName}：
														</Typography.Text>
													</Col>
													<Col
														className={Style['dimension-item-content-item']}
														span={16}
														key={idx}
													>
														<Typography.Text
															className={Style['dimension-item-content-text']}
															ellipsis={{
																tooltip: item.propertyValue
															}}
														>
															{item.propertyValue}
														</Typography.Text>
													</Col>
												</>
											)
										})}
									</Row>
								) : (
									<div className={Style['dimension-item-content-empty']}>【属性信息】未配置</div>
								)}
							</div>
						</div>
					)
				})}
			</div>
		)
	}, [dimensionData, statusDict])

	return (
		<CompDrawer
			open={open}
			title={<div className={Style['dimension-title']}>应用维度设置</div>}
			onClose={onClose}
			onOk={handleSubmit}
		>
			<div className={Style['dimension']}>
				<FormRender ref={form} schema={schema} />
				{renderDimensionData}
			</div>
		</CompDrawer>
	)
}

export default DimensionDrawer
