import { Row, Col, Space, Steps, Button, message } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import modules from './index.module.scss'
import { useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { schema } from './const'
import TitleBar from '@/components/title-bar'
import ChooseRadio from './choose-radio'
import { DictHandler, getDictDetails } from '@/utils/common'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ChooseGoods from './choose-goods'
import dayjs from '@shared/deps/dayjs'
import ProjectList from './project-list'
import lodash from '@shared/deps/lodash'
import { adjustSplit, checkMonthPlanConfig4Adjust } from '@/api/monthly'
import { ObjectStructure } from '@/utils/dict.handler'

// const dict = await getDictDetails(
// 	'order_month_plan_adjust_range,order_month_plan_adjust_type,commodity_product_line_value,',
// 	false,
// 	'',
// 	false
// )

const dict = await DictHandler('order_month_plan_adjust_range,order_month_plan_adjust_type,commodity_product_line_value,',
	{
		defaults: false,
		valueToNumber: false,
	}
)
console.log(dict);

const dictObj = await getDictDetails('commodity_product_line_value', false, ObjectStructure)

export default function index() {
	const navigate: any = useNavigate()
	const [current, setCurrent] = useState<number>(0) //当前进度
	const [adjustObj, setAdjustObj] = useSetState<any | null>(null)
	const [checkObj, setCheckObj] = useState<{ productLine: string; planMonth: string }>({
		productLine: '',
		planMonth: ''
	})
	const form1Ref = useRef<FormInstance>(null)
	const form2Ref = useRef<any>()
	const [fields, setFields] = useState<{ [key: string]: string | number | null }>({}) // 第一步回显数据
	let wholeData = useRef<any>() //全部数据

	useEffect(() => {
		getConfigArr()
	}, [checkObj])
	const getConfigArr = () => {
		if (checkObj.productLine && checkObj.planMonth) {
			let obj = {
				productLine: checkObj.productLine,
				planMonth: dayjs(checkObj.planMonth).startOf('month').valueOf()
			}
			checkMonthPlanConfig4Adjust(obj).then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					console.log(data, 'data')
					setAdjustObj(data)
				}
			})
		}
	}
	const adjustTypeOptions = useMemo(() => {
		let option = dict?.order_month_plan_adjust_type
		if (option) {
			return option?.map((i) => ({
				...i,
				disabled: !(i.value && adjustObj?.adjustTypeList?.includes(+i.value) || false)
			}))
			// return option?.map((i: any) => ({
			// 	...i,
			// 	disabled: !(adjustObj?.adjustTypeList?.includes(+i.value) || false)
			// }))
		}
	}, [dict?.order_month_plan_adjust_type, adjustObj])
	const next = () => {
		setCurrent(current + 1)
	}
	const prev = (res?: any) => {
		console.log(res, 'prev')
		const data: any = { ...wholeData.current, ...res }
		wholeData.current = data
		current == 1 && setOneData()
		setCurrent(current - 1)
	}

	const setOneData = () => {
		let formData = {
			adjustRange: fields.adjustRange,
			adjustType: fields.adjustType,
			planMonth: fields.planMonth ? dayjs(fields.planMonth).format('YYYY-MM') : null,
			productLine: fields.productLine
		}
		setTimeout(function () {
			form1Ref.current?.setValues(formData)
		}, 100)
	}
	const submit = (arr?: any, relatInfo?: any) => {
		let obj: any = {
			planMonth: '',
			relationInfo: {
				contractFile: {}
			},
			commodityList: []
		}
		let datas = lodash.cloneDeep(wholeData.current)
		obj = datas
		obj.planMonth = datas?.planMonth ? dayjs(datas?.planMonth).startOf('month').valueOf() : ''
		if (arr?.length == 0) {
			message.error('请选择商品')
			return
		}
		obj.commodityList = arr?.map((item: any) => {
			return {
				commodityId: item.commodityId,
				adjustQty: item.adjustQty
			}
		})
		if (relatInfo) {
			obj.relationInfo = relatInfo
			if (relatInfo?.contractInfo == '2' || relatInfo?.contractInfo == '3') {
				let file: any = {}
				let fileInfo =
					relatInfo?.contractInfo == '2'
						? relatInfo?.contractFile[0]
						: relatInfo?.contractInfo == '3'
						? relatInfo?.fileInfo[0]
						: ''
				file.name = fileInfo.name
				file.size = fileInfo.size
				file.ossUrl = fileInfo.src
				obj.relationInfo.contractFile = file
			} else {
				obj.relationInfo.contractFile = null
			}
		}

		adjustSplit(obj)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					navigate(toPath('/monthly/submit-adjust'), { state: { key: data } })
				}
			})
			.catch(() => {})
	}
	const FormFooter: JSX.Element = (
		<Row justify="center">
			<Space>
				<Button
					type="primary"
					ghost
					onClick={() => {
						navigate(toPath('/monthly'), { state: { tab: 3 } })
					}}
				>
					取消
				</Button>
				<Button
					type="primary"
					ghost
					onClick={() => {
						form1Ref?.current?.validateFields().then((res: any) => {
							let datas = form1Ref.current?.getValues()
							// const newDatas = lodash.cloneDeep(datas)
							console.log(datas, 222)
							setFields(datas)
							const data: any = { ...wholeData.current, ...datas }
							wholeData.current = data
							next()
						})
					}}
				>
					下一步
				</Button>
			</Space>
		</Row>
	)

	const watch = {
		adjustType: (value: string) => {
			if (value == '2') {
				form1Ref.current?.setValues({ adjustRange: '2' })
			}
		},
		productLine: (value: string) => {
			setCheckObj((res: any) => ({ ...res, productLine: value }))
		},
		planMonth: (value: string) => {
			setCheckObj((res: any) => ({ ...res, planMonth: value }))
		}
	}
	const titleBar = (props: any) => <TitleBar {...props} />

	const steps = [
		{
			title: '选择范围',
			content: (
				<div>
					{!adjustObj?.adjustFlag && adjustObj && (
						<div className="top">
							<div className="left item">
								<div>
									<ExclamationCircleOutlined />
								</div>
								<div className="txt">
									<p>
										{dictObj[checkObj.productLine]}：
										{adjustObj.adjustFlag ? ' 在所选月份可调整' : ' 在所选月份不可调整'}
									</p>
								</div>
							</div>
						</div>
					)}
					<FormRender
						ref={form1Ref}
						colon={false}
						schema={adjustTypeOptions && schema(dict, adjustTypeOptions)}
						watch={watch}
						widgets={{
							titleBar,
							ChooseRadio
						}}
					/>
					<div style={{ marginTop: '10px' }}>{FormFooter}</div>
				</div>
			)
		},
		{
			title: '选择商品',
			content: (
				<>
					{/* 计划类 */}
					{fields.adjustType == '1' ? (
						<div>
							<ChooseGoods
								formRef={form2Ref}
								wholeData={wholeData}
								dictObj={dictObj}
								states={fields}
								rangeType={fields.adjustRange}
								prev={prev}
								submit={submit}
							/>
						</div>
					) : (
						<ProjectList wholeData={wholeData} prev={prev} submit={submit}></ProjectList>
					)}
				</>
			)
		}
	]

	return (
		<div className={modules['create-adjust']}>
			<Row>
				<Col span={12} offset={6}>
					<Steps current={current} labelPlacement="vertical" items={steps}></Steps>
				</Col>
			</Row>
			<div className={modules['steps-content']}>
				<div>{steps[current].content}</div>
			</div>
		</div>
	)
}
