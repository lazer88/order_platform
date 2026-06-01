import { useEffect, useRef, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Button, Modal, Space, Table, message } from '@shared/deps/antd'
import FormRender, { FormInstance } from '@/components/form-render'
import { baseColumns, schema } from './const'
import { FormDetail } from "@shared/src/views/consult-technology/product-selection/components/form-detail"
import TitleBar from '@/components/title-bar'
import opptyInfo from './components/oppty-info'
import consultInfo from './components/consult-info'
import { saveAndSubmitConsultTechnology, saveConsultTechnologyDraft } from '@/api/consult/other-consult'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { checkDispatchRuler, getConsult } from '@/api/consult/technical'
import { useNavigate } from 'react-router-dom'
import { useBoolean } from '@/hooks'
import useCategoryOptions from '../../consult-order/delivery/order-delivery/hooks'
import ScrollBar from '@/components/scroll-bar'
import modules from './consult-order.module.scss'
import { StoreState } from '@/store'
import { useSelector } from 'react-redux'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import ConfirmModal, { ConfirmProps } from '@shared/src/components/confirm-modal'
// import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'

type Iprops = {
	type: string
	id?: number
	isReConsult?: boolean
	isRejected?: boolean
}
export default function index(props: Iprops) {
	const { user } = useSelector((store: StoreState) => store.counter)
	const navigate = useNavigate()
	const formRef = useRef<FormInstance>(null)
	const [baseData, setBaseData] = useSetState<any>({ code: '', applicationPerson: user?.nickname, applicationPersonPhone: user?.mobile })
	const [stashLoading, setStashLoading] = useBoolean(false)
	const [submitLoading, setSubmitLoading] = useBoolean(false)
	const [cateOptions] = useCategoryOptions()

	const [copyDisabled, setCopyDisabled] = useState(false)
	const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })

	useEffect(() => {
		if (props?.id) {
			getDataById(props?.id)
		} else {
			formRef.current?.setValues({
				isFirstOpen: true
			})
		}
	}, [props])
	const getCategoryLabel = (id: number) => {
		let result = ''
		const findNameById = (cateOptions: any, id: number) => {
			if (cateOptions && cateOptions?.length > 0) {
				for (let item of cateOptions) {
					if (item.id === id) {
						result = item.name + result
						break
					}
					if (item.children) {
						findNameById(item.children, id)
						if (result) {
							result = item.name + '/' + result
							break
						}
					}
				}
			}
		}
		findNameById(cateOptions, id)
		return result
	}

	useEffect(() => {
		if (baseData && cateOptions) {
			const { opptyId, opptyProjectId, engineeringDescription, technologyItemDTOS } = baseData
			formRef.current?.setValues({
				opptyId: opptyId,
				opptyProjectId: opptyProjectId,
				opptyInfo: [{ engineeringDescription: engineeringDescription }],
				consultInfo: technologyItemDTOS?.map((i: any) => {
					return {
						technologyItemId: i?.id,
						category: {
							value: i.categoryId,
							label: getCategoryLabel(i.categoryId)
						},
						model: {
							value: i.commodityId,
							label: i.model ? i.model : i.commodityId
						},
						technologyFile:
							i.technologyFile &&
							JSON.parse(i.technologyFile).map((u: any) => ({
								name: u.fileName,
								src: u.fileUrl
							})),
						technologyRequirement: i.technologyRequirement ?? '',
						type: [i.consultDelivery ? 1 : 0, i.consultPrice ? 2 : 0].filter(Boolean)
					}
				}) || [{ technologyRequirement: '' }]
			})
		}
	}, [baseData, cateOptions])

	const getDataById = (id: number) => {
		getConsult(id).then((res: any) => {
			const { data } = res
			formRef.current?.setValues({
				isFirstOpen: data?.opptyId || data?.opptyProjectId ? false : true
			})
			if (data?.technologyItemDTOS) {
				setBaseData({ ...data, itemCode: data?.technologyItemDTOS?.[0]?.code })
			} else {
				let technologyItemDTOS = [
					{
						categoryId: data?.categoryId,
						commodityId: data?.commodityId,
						model: data?.model,
						technologyFile: data?.technologyFile,
						technologyRequirement: data?.technologyRequirement,
						consultDelivery: data?.consultDelivery,
						consultPrice: data?.consultPrice
					}
				]
				setBaseData({ ...data, technologyItemDTOS })
			}
			if (data.code && !props?.isReConsult) {
				setCopyDisabled(true)
			}
		})
	}

	const handleData = (values: any) => {
		let params: any = {
			id: props?.id && !props?.isReConsult ? props?.id : undefined, //咨询单id
			consultType: 2, //1-产品选型咨询，2-其他技术咨询
			...(baseData.code ? { code: baseData.code } : {}), //	咨询单号，驳回状态下传
			opptyId: values?.opptyId, //商机ID
			opptyProjectId: values?.opptyProjectId, //项目id
			engineeringDescription: values?.opptyInfo[0]?.engineeringDescription,
			correspondingBusinessDept: values?.correspondingBusinessDept,
			productChooseTypeItemDTOList: values?.consultInfo?.map((i: any) => {
				return {
					technologyItemId: i?.technologyItemId && !props?.isReConsult ? i?.technologyItemId : undefined,
					categoryId: i?.category?.value,
					commodityId: i?.model?.label ? i?.model?.value : undefined,
					model: i?.model?.label ? i?.model?.label : i?.model?.value,
					technologyFile: JSON.stringify(
						i?.technologyFile?.map((u: any) => ({
							fileUrl: u.src,
							fileName: u.name
						}))
					),
					technologyRequirement: i?.technologyRequirement,
					consultDelivery: i?.type?.includes(1) ? 1 : 0,
					consultPrice: i?.type?.includes(2) ? 1 : 0
				}
			}),
			categoryIdList: values?.consultInfo?.map((i: { category: { value: number | string}}) => {
				return i?.category?.value
			}),
			participationMode: values?.participationMode
		}
		return params
	}
	const onStash = useMemoizedFn(async () => {
		const values = await formRef?.current?.getValues()
		setStashLoading.on()
		try {
			const params = handleData(values)
			let isSave = true
			console.log(params?.productChooseTypeItemDTOList, 'params?.productChooseTypeItemDTOList');
			
			if (params?.productChooseTypeItemDTOList?.length > 0) {
				for (let i in params?.productChooseTypeItemDTOList) {
					if (!params?.productChooseTypeItemDTOList?.[i]?.categoryId) {
						isSave = false
					}
				}
			} else {
				isSave = false
			}
			if (isSave) {
				const res = await saveConsultTechnologyDraft(params)
				if (res?.code === '00000') {
					setStashLoading.off()
					message.success('存草稿成功')
					navigate(toPath('/consult/consult-technology'))
				} else {
					setStashLoading.off()
					message.error(res?.msg)
				}
			} else {
				message.error('保存草稿需要选择产品系列！')
				setStashLoading.off()
			}
		} catch (error) {
			setStashLoading.off()
		}
	})

	// 显示指派规则错误弹窗
    const showDispatchRuleError = (failMessage: string, failedCategoryPathNameList: string[]) => {
		const failList = failedCategoryPathNameList.map(series => ({
			series: series
		}))

		setModalData({
			visible: true,
			description: failMessage,
			title: '提交失败',
			warningMsg: '无法操作，请进行检查！',
			type: 'table',
			tableContent: <Table pagination={false} dataSource={failList} columns={[{
				width: 80,
				title: '序号',
				dataIndex: 'key',
				render: (_, record, index) => index + 1
			},{
				title: '产品系列',
				dataIndex: 'series'
			}]}></Table>,
			footer: [
				<Button type="primary" onClick={() => setModalData({ visible: false })}>
					确定
				</Button>
			]
		})
    };

	const onSubmit = useMemoizedFn(async () => {
		const values = await formRef?.current?.validateFields()
		setSubmitLoading.on()
		try {
			const params = handleData(values)
			// 检查指派规则
			const { data } = await checkDispatchRuler({
				categoryIdList: params.categoryIdList,
				consultType: 2,
				projectId: params?.opptyProjectId ? params?.opptyProjectId : undefined,
				projectParticipationMode: params?.opptyProjectId ? params.participationMode : undefined,
				opptyId: params?.opptyId,
			});

			if (!data) {
				message.error('指派规则校验服务异常，请稍后重试')
				setSubmitLoading.off()
				return
			}

			const { checkResult, failMessage, failedCategoryPathNameList } = data;

			if (!checkResult) {
                showDispatchRuleError(failMessage, failedCategoryPathNameList);
                setSubmitLoading.off()
                return;
            }
			
			if (params?.opptyId || params?.opptyProjectId) {
				const res = await saveAndSubmitConsultTechnology({ ...params, categoryIdList: undefined })
				if (res?.code === '00000') {
					setSubmitLoading.off()
					message.success(props?.id ? '编辑成功' : '提交成功')
					navigate(toPath('/consult/consult-technology'))
				} else {
					setSubmitLoading.off()
					message.error(res?.msg)
				}
			} else {
				message.error('请选择商机/项目')
				setSubmitLoading.off()
			}
		} catch (error) {
			setSubmitLoading.off()
		}
	})
	const content = () => (
		<div style={{ marginLeft: '40px' }}>
			<FormDetail columns={baseColumns} datas={baseData} labelStyle={{ fontWeight: 'bold' }}/>
		</div>
	)
	const isFirstOpenDom = () => <></>
	return (
		<div className={modules['other-create']}>
			<FormRender
				ref={formRef}
				colon={false}
				schema={schema(props?.isRejected)}
				widgets={{
					TitleBar,
					content,
					opptyInfo,
					consultInfo,
					isFirstOpenDom
				}}
			/>
			<div className={modules['other-create-footer']}>
				<Space size={16} direction="horizontal" align="center">
					<Button type="primary" ghost key="back" onClick={() => navigate(toPath('/consult/consult-technology'))}>
						取消
					</Button>
					{/* 有单号的时候不能存草稿 */}
					{!copyDisabled && (
						<Button type="primary" ghost loading={stashLoading} onClick={onStash}>
							存草稿
						</Button>
					)}
					<Button key="submit" type="primary" loading={submitLoading} onClick={onSubmit}>
						提交
					</Button>
				</Space>
			</div>
			<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
		</div>
	)
}
