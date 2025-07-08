import TitleBar from '@/components/title-bar'
import { Button, Descriptions, Form, Input, InputNumber, Select, Space, Tabs, Typography, message } from '@shared/deps/antd'
import ItemTable from './components/item-table'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import ReactBus from '@/utils/react-bus'
import ChooseModal from '@/components/choose-modal'
import { useNavigate, useLocation } from 'react-router-dom'
import { omit } from '@shared/deps/lodash'
import {
	getChannelName,
	getOpptyList,
	getAcquireChannel,
	getProjectIsRequired
} from '@/api/consult/price'
import { chooseOpptyList, nonMaterialCreate, opptyListColumns } from './config'
import { useEffect, useState } from '@shared/deps/react'
import OpptyInfo from './components/oppty-info'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import modules from './index.module.scss'
import ResultModal, { IProps } from '@/components/result-modal'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { getProjectInfoByParam } from '@/api/consult/other-consult'
import OperationFactory, { TabType } from '../../operationFactory'
import CodeTable from './components/code-table'
import InlineUpload from '@/components/form-render/components/inline-upload'
interface IData {
	opptyProjectId?: number //关联项目
	opptyProjectName?: string //项目名称
	acquireName: string //受理方
	acquirerId: number //受理方
	channelId?: number
	status?: number
	code?: string
	priceItemCode?: string
	projectRequired: boolean
}

interface TechItem {
	seriesId: number //产品系列id
	commodityId: number //商品id
	model: string //型号
	commodityCode: string //商品编码
	commodityProductionId?: number //生产编码Id
	commodityProductionCode?: string //生产编码
	productType: number
	consultId: number
	consultCode: string
	referenceModelCommodityId: number
	referenceModel: string
	referenceModelMaterialCode: string
}
const dict = await getDictDetails(
	'consult_order_price_status,consult_adjustment_type,oppty_project_type,oppty_project_status,oppty_cross_regional_approval_result',
	false,
	ObjectMapStructure
)
const dictList = await getDictDetails(
	'consult_price_wbm_inquiry_type,',
	false
)
export default ({ type = 'create', consultId, tabName = 'device' }: { type: string; consultId?: number; tabName: TabType; status?:number}) => {
	const { user } = useSelector((store: StoreState) => store.counter)
    const navigate: any = useNavigate()
    const { state }: any = useLocation()
	const { useForm } = Form
	const [form] = useForm()
	const opptyProjectId = Form.useWatch('opptyProjectId', form)
    const [stateModal, setStateModal] = useSetState<ConfirmProps>({ visible: false, title: '' })
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const inquiryCommodityList = Form.useWatch('inquiryCommodityDTOList', form)
	const [showModal, setShowModal] = useState<boolean>(false)
	const [data, setData] = useState<IData>({ opptyProjectName: '', acquireName: '', acquirerId: 0, projectRequired: false })

    const typeApis = OperationFactory.getApis(tabName);

    const onChange = (key: string) => { }
    
    const getData = useMemoizedFn(async () => {
        const prjt = await getProjectIsRequired()
		const res = await getChannelName({ rootOrgId: user.rootOrgId })
		const resp = await getAcquireChannel(res.data.rootOrgId)
        setData((data)=> ({
			...data,
			acquireName: res.data.name,
			acquirerId: res.data.rootOrgId,
            channelId: resp.data.id,
            projectRequired: prjt.data
		}))
	})
    const getOppoInfo = (id: number) => {
        getProjectInfoByParam({ id: id }).then(res => {
            onSetOppty({...res.data, id: id})
        })
    }
	const onSetOppty = (e: any) => {
		const { id, name, projectCode } = e
		form.setFieldsValue({ opptyProjectId: id, opptyProjectName: name, opptyProjectCode: projectCode })
		setData((data)=> ({ ...data, opptyProjectId: id, opptyProjectName: name }))
	}

	const { run: handleSubmit } = useDebounceFn(
		async type => {
            const values = await form.validateFields()
			try {
				let res: any = {}
                if (type == 'edit') {
					res = await typeApis.updatePriceConsult({
						...omit(values, ['opptyProjectName', 'opptyProjectCode']),
						applyId: user.rootOrgId,
						acquirerId: data.acquirerId,
                        id: consultId,
                        status: data.status,
                        attachmentFile: JSON.stringify(values.attachmentFile.map((o: any) => ({fileName: o.name, fileUrl: o.src})))
					})
				} else {
                    res = await typeApis.submitCreatePriceConsult({
                        ...omit(values, ['opptyProjectName', 'opptyProjectCode']),
                        applyId: user.rootOrgId,
                        acquirerId: data.acquirerId,
                        sourceType: state?.item ? 3 : 1,
                        sourceId: state?.item ? state?.item?.consultId : null,
                        attachmentFile: JSON.stringify(values.attachmentFile.map((o: any) => ({fileName: o.name, fileUrl: o.src})))
					})
				}
				if (res?.data) {
					if (res?.data?.resultFlag) {
						message.success(type == 'edit'?'保存价格咨询单成功':'新增价格咨询单成功')
						ReactBus.$emit('closeCurrentPage')
					} else {
						setResultData({
							tableColumns: [
								...(tabName == 'device'
									? [
											{
												title: '商品类目',
												dataIndex: 'category'
											},
											{
												title: '商品型号',
												dataIndex: 'model'
											},
											{
												title: '商品编码',
												dataIndex: 'code'
											}
									  ]
									: [
										{
											title: '序号',
											width: 70,
											dataIndex: 'id',
											render: (text: string, record: object, index: number) =>  <>{index + 1}</>
										},
										{
											title: '商品型号',
											dataIndex: 'model'
										}
									  ]),
								{
									title: '生产用编码',
									dataIndex: 'commodityProductionCode',
									render: (_: string) => _ || '--'
								},
								{
									title: '失败原因',
									dataIndex: 'failReason'
								}
							],
							title: '操作失败',
							single: true,
							description: '以下商品无法咨询价格，',
							warnMsg: '操作失败，请检查',
							failList: res.data.failCommodityList
						})
					}
				} 
			} catch (e: any) {
				const err = e?.response?.data || e
				if (err.popupType == 2) {
					setStateModal({
						visible: true,
						title: '操作失败',
						description: '编辑价格咨询单',
						content: <div style={{ marginBottom: 8, fontSize: 12, color: '#333' }}>{err.msg}</div>,
						warningMsg: '操作失败，请检查!',
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () => setStateModal({ visible: false }),
								btnText: '确定'
							}
						]
					})
				} 
			} finally {
			}
		},
		{
			trailing: true,
			wait: 300
		}
	)
	const getConsultInfo = async (id: number) => {
        const res = await typeApis.getOrderConsultDetail({ id ,status: state.status
        })
        const commodityList = await getCommodityList()
		setData((data) => ({ ...data, ...res.data }))
		form.setFieldsValue({
			...res.data,
			inquiryCommodityDTOList: commodityList.map((i: any) => ({
				...i,
				key: i.id,
				opptyProjectId: res.data.opptyProjectId
            })),
            attachmentFile:res.data.attachmentFile? JSON.parse(res.data.attachmentFile).map((o: any) =>({name: o.fileName, src: o.fileUrl})): [{}],
			opptyProjectName: res.data.projectInfo?.name,
			opptyProjectCode: res.data.projectInfo?.projectCode
		})
	}
	const getCommodityList = async () => {
        let res = await typeApis.getCommodityListByInquiryId({ id: consultId ,status: state.status})
		return Promise.resolve(res.data)
	}

	const handleCancel = () => {
		ReactBus.$emit('closeCurrentPage')
	}

    const handleItem = (i:any) => {
        return {
			...i,
			isCustomize: 1,
			isCustomizable: false,
			sourceType: 3,
			qty: 1,
            materialDetailList: i.materialDetailList?.map((o: any) => ({ ...o, commodityProductionCode: o.code })),
            key: Math.random()
		}
    }
	useEffect(() => {
		getData()
		if (type == 'edit') {
			consultId && getConsultInfo(consultId)
			form.setFieldsValue({ opptyProjectName: data.opptyProjectName })
        }
        if (state?.item) {
			setData((data) => ({ ...data, opptyProjectId: state.opptyProjectId, opptyProjectName: state.opptyProjectName }))
			form.setFieldsValue({
				...state,
				inquiryCommodityDTOList: [handleItem(state.item)]
			})
        }
        if (state?.importItem) {
			setData((data) => ({ ...data, ...state }))
			form.setFieldsValue({
				...state,
				inquiryCommodityDTOList:state.importItem.map((item: any) => ({ ...item, commodityProductionCode:item.productionCode, model: item.skuName }))
			})
		}
	}, [])
    const clearOppo = () => {
        form.setFieldValue('opptyProjectId', undefined)
        form.setFieldValue('opptyProjectCode', undefined)
        form.setFieldValue('opptyProjectName', undefined)
    }
    const FormInlineUploadAdapter = (props: any) => {
            const form = Form.useFormInstance()
            const setValueByPath = (path: string | string[], value: any) => {
                form.setFieldValue(path, value)
                if (value) {
                    form.setFields([{ name: path, errors: [] }])
                }
            }
            const getFieldError = (path: string | string[]) => {
                return form.getFieldError(path)
            }
            return (
                <div>
                    <InlineUpload
                        addons={{
                            dataPath: props.dataPath,
                            setValueByPath: setValueByPath,
                            getFieldError: getFieldError
                        }}
                        isTiled={true}
                        {...props}
                        // disable={true}
                    />
                </div>
    
            )
        }
	return (
		<div className={modules['consult-create']}>
			<Typography.Title level={5} style={{ marginBottom: '32px' }}>
				{/* 待提交 */}
				{type == 'edit'
					? data?.status == 23
						? `询价单号：${data?.priceItemCode}`
						: `申请单号：${data?.code}`
					: ''}
			</Typography.Title>
            <Form form={form} validateTrigger="onChange">
                <div style={{marginBottom: 64}}>
                    <TitleBar label="基本信息" />
                    <Descriptions
                        column={3}
                        colon
                        labelStyle={{ width: 130, textAlign: 'right', display: 'block', color: '#9D9D9D',fontWeight: 500 }}
                    >
                        <Descriptions.Item label="创建人">{showStringByLength(user.nickname, 12)}</Descriptions.Item>
                        <Descriptions.Item label="咨询单位">{showStringByLength(user.outletsName, 12)}</Descriptions.Item>
                        <Descriptions.Item label="受理方">{showStringByLength(data.acquireName, 12)}</Descriptions.Item>
                    </Descriptions>
                </div>
                <div style={{marginBottom: 24}}>
				<TitleBar label="咨询信息" />
				<Descriptions column={3} colon >
                        {
                            nonMaterialCreate(user.rootOrgId == 1,dictList).map((i) => {
                                return <Descriptions.Item label="">
                                    {i.name == 'opptyProjectName' ? <Form.Item
                                        label="关联项目"
                                        name={'opptyProjectName'}
                                        rules={[
                                            {
                                                required: data.projectRequired
                                            }
                                        ]}
                                    >
                                        <Input
                                            disabled={type == 'edit'}
                                            style={{ width: '200px' }}
                                            addonAfter={
                                                <Typography.Link disabled={type == 'edit'} onClick={() => setShowModal(true)}>
                                                    选择
                                                </Typography.Link>
                                            }
                                            onChange={e =>
                                                !e.target.value && clearOppo()
                                            }
                                            allowClear
                                        />
                                    </Form.Item> :
                                        <Form.Item label={i.label} name={i.name} required={i.required}>
                                            {
                                                i.widget == 'select' ?
                                                    <Select style={{ width: '200px' }} options={i.options} placeholder={`请选择${i.label}`} /> :
                                                    i.widget == 'inputNumber' ?
                                                        <InputNumber style={{ width: '200px' }} placeholder={`请输入${i.label}`} max={9999} min={1} precision={0} /> :
                                                    
                                                        <Input style={{ width: '200px' }} placeholder={`请输入${i.label}`} maxLength={i.maxLength} />
                                            }
                                        </Form.Item>}
                                </Descriptions.Item>
                            })
                        }
                        <Descriptions.Item label="">
						<Form.Item label="附件" name={'attachmentFile'}>
                        <FormInlineUploadAdapter
                            accept={'.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.cdr,.ahus'}
                            singleMaxSize={10}
                            dataPath={'attachmentFile'}
                            maxNum={1}
                            multiple={false}
                            upName={'上传附件'}
                            singleDocumentMaxSize={50}
                            allMaxSize={500}
                        />
						</Form.Item>
                        </Descriptions.Item>
                        <Descriptions.Item label="">
						
						<Form.Item label="关联项目" name={'opptyProjectId'} hidden>
							<Input style={{ visibility: 'hidden' }} />
						</Form.Item>
					</Descriptions.Item>
                    </Descriptions>
                    </div>
				<div style={{ minHeight: 600 }}>
                    <Tabs
                        defaultActiveKey="1"
                        onChange={onChange}
                        items={[
                            {
                                label: `询价商品`,
                                key: '1',
                                children: (
                                    
                                        tabName== 'device' ?
                                        <ItemTable
                                            setOppo={(e: number) => getOppoInfo(e)}
                                            form={form}
                                            channelId={data.channelId || 1}
                                            consultType={data?.status}
                                            oppoId={opptyProjectId}
                                        />
                                        : <CodeTable form={form} channelId={data.channelId || 1}
                                        tabName={tabName}
                                    consultType={data?.status}
                                    oppoId={opptyProjectId}/>
								)
							},
							...(data.opptyProjectId
								? [
										{
											label: `项目信息`,
											key: '2',
											children: <OpptyInfo id={opptyProjectId} dict={dict} />
										}
								  ]
								: [])
						]}
					/>
				</div>
				<ChooseModal
					visible={showModal}
					schemaList={chooseOpptyList}
					title="选择项目"
					searchObj={{
						userId: user.id,
						listTypeList: [1, 2],
						projectStatusList: [4, 90, 93] //跟进中、已中标、已完结
					}}
					disabledIds={[form.getFieldValue('opptyProjectId')?.toString()]}
					columns={opptyListColumns(dict)}
					onSubmit={(e: any) => onSetOppty(e)}
					getList={getOpptyList}
					onClose={() => setShowModal(false)}
					type="radio"
                />
                    {/* <Form.Item shouldUpdate>
                                {() => {
                                    return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
                                }}
                            </Form.Item> */}
			</Form>
			<div className={modules['consult-create-footer']}>
				<Space>
					<Button onClick={handleCancel}>取消</Button>
					<Button
						type="primary"
						disabled={!inquiryCommodityList || inquiryCommodityList.length == 0}
						onClick={() => handleSubmit(type)}
					>
						{type == 'edit' ? (data.status == 23 ? '提交' : '保存') : '新增'}
					</Button>
				</Space>
			</div>
			{stateModal.visible && <ConfirmModal {...stateModal} onCancel={() => setStateModal({ visible: false })} />}
			{!!resultData && <ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />}
		</div>
	)
}
