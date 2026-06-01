import useLocation from '@/hooks/use-location'
import TitleBar from '@/components/title-bar'
import { Button, Descriptions, Form, Input, Space, Tabs, Typography, message } from '@shared/deps/antd'
import ItemTable from './components/item-table'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import ReactBus from '@/utils/react-bus'
import ChooseModal from '@/components/choose-modal'

import { omit } from '@shared/deps/lodash'
import {
	getChannelName,
	getOpptyList,
	getAcquireChannel,
    getOpptyDetail,
} from '@/api/consult/price'
import { chooseOpptyList, opptyListColumns } from './config'
import { useEffect, useRef, useState } from '@shared/deps/react'
import OpptyInfo from '@shared/src/views/consult-price/components/oppty-info'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import modules from './index.module.scss'
import ResultModal, { IProps } from '@/components/result-modal'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import OperationFactory, { TabType } from '../../operationFactory'
import CodeTable from './components/code-table'
import ConsultInfo from './components/consult-info'
import { FormInstance } from '@/components/form-render'
interface IData {
	opptyProjectId?: number //关联项目
    opptyProjectName?: string //项目名称
    opptyProjectCode?: string
    opptyProjectAddress?: string
	acquireName: string //受理方
	acquirerId: number //受理方
	channelId?: number
	status?: number
	code?: string
    priceItemCode?: string
    priceWbmItemCode?: string
    projectInfo: any
    ownName?: string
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
	'consult_order_price_status,consult_adjustment_type,oppty_project_type,oppty_project_status,oppty_cross_regional_approval_result,oppty_participation_mode',
	false,
	ObjectMapStructure
)
const dictList = await getDictDetails(
	'consult_price_wbm_inquiry_type,consult_price_material_type',
    false,
    undefined,
    true
)
export default ({ type = 'create', consultId, tabName = 'device' }: { type: string; consultId?: number; tabName: TabType; status?:number}) => {
	const { user } = useSelector((store: StoreState) => store.counter)
    const { state }: any = useLocation()
	const { useForm } = Form
    const [form] = useForm()
    const formConsult = useRef<FormInstance>(null)
    const [stateModal, setStateModal] = useSetState<ConfirmProps>({ visible: false, title: '' })
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const inquiryCommodityList = Form.useWatch('inquiryCommodityDTOList', form)
	const [showModal, setShowModal] = useState<boolean>(false)
	const [data, setData] = useState<IData>({ opptyProjectName: '', acquireName: '', acquirerId: 0, projectInfo: null})

    const typeApis = OperationFactory.getApis(tabName);

    const onChange = (key: string) => { }
    
    const getData = useMemoizedFn(async () => {
		const res = await getChannelName({ rootOrgId: user.rootOrgId })
		const resp = await getAcquireChannel(res.data.rootOrgId)
        setData((data)=> ({
			...data,
			acquireName: res.data.name,
			acquirerId: res.data.rootOrgId,
            channelId: resp.data.id,
		}))
	})

    const onSetOppty = async (id: number) => {
        const res = await getOpptyDetail({ id: id })
        
		const { name, projectCode } = res.data
		formConsult?.current?.setValues({ opptyProjectId: id, opptyProjectName: name, opptyProjectCode: projectCode })
        setData((data) => ({ ...data, opptyProjectId: id, opptyProjectName: name,opptyProjectCode: projectCode, opptyProjectAddress: res.data.opptyProjectAddressVOS?.map((name:any) => `${name?.provinceName ?? ''}${name?.cityName ?? ''}${name?.downtownName ?? ''}${name?.detailAdress ?? ''}`).join('、'), projectInfo: res.data }))
	}

	const { run: handleSubmit } = useDebounceFn(
		async type => {
            const values = await form.validateFields()
            const value = await formConsult?.current?.validateFields()
            const inquiryCommodityDTOList =
                values.inquiryCommodityDTOList.some((o:any) => o.selectionReportFile?.fileName) ?
                values.inquiryCommodityDTOList.map((o:any) => ({ ...o, selectionReportFile: o.selectionReportFile? JSON.stringify([{ fileName: o.selectionReportFile.fileName, fileUrl: o.selectionReportFile.ossUrl }]): null }))
                :
                values.inquiryCommodityDTOList
            try {
				let res: any = {}
                if (type == 'edit') {
					res = await typeApis.updatePriceConsult({
                        ...omit(value, ['opptyProjectName', 'opptyProjectCode']),
                        inquiryCommodityDTOList: inquiryCommodityDTOList,
						applyId: user.rootOrgId,
                        acquirerId: data.acquirerId,
                        opptyProjectId: data.opptyProjectId,
                        id: consultId,
                        status: data.status,
                        attachmentFile:value.attachmentFile? JSON.stringify(value.attachmentFile.map((o: any) => ({fileName: o.name, fileUrl: o.src}))):''
					})
				} else {
                    res = await typeApis.submitCreatePriceConsult({
                        ...omit(value, ['opptyProjectName', 'opptyProjectCode']),
                        inquiryCommodityDTOList: inquiryCommodityDTOList,
                        opptyProjectId: data.opptyProjectId,
                        applyId: user.rootOrgId,
                        acquirerId: data.acquirerId,
                        sourceType: state?.item ? 3 : 1,
                        sourceId: state?.item ? state?.item?.consultId : null,
                        attachmentFile: value.attachmentFile?JSON.stringify(value.attachmentFile.map((o: any) => ({fileName: o.name, fileUrl: o.src}))): ''
					})
				}
				if (res?.data) {
					if (res?.data?.resultFlag) {
						message.success(type == 'edit'? `${data.status == 23?'提交':'保存'}价格咨询单成功`:'新增价格咨询单成功')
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
											title: '物料名称',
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
						description: `${data.status == 23?'编辑':'新增'}价格咨询单`,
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
        const res = await typeApis.getOrderConsultDetail({
            id, status: state.status
        })
        const commodityList = await getCommodityList()
        setData((data) => ({
            ...data, ...res.data,
            opptyProjectId: res.data.opptyProjectId,
            attachmentFile: res.data.attachmentFileName && [{ name: res.data.attachmentFileName, id: consultId }],
            opptyProjectName: res.data.projectInfo?.name,
            opptyProjectCode: res.data.projectInfo?.projectCode,
            projectInfo: res.data.projectInfo,
            opptyProjectAddress: res.data.projectInfo?.opptyProjectAddressVOS?.map((name: any) => `${name?.provinceName ?? ''}${name?.cityName ?? ''}${name?.downtownName ?? ''}${name?.detailAdress ?? ''}`).join('、')
        }))
        // formConsult?.current?.setValues({
        //     ...res.data,
        //     attachmentFile:res.data.attachmentFile? JSON.parse(res.data.attachmentFile).map((o: any) =>({name: o.fileName, src: o.fileUrl})): [{}],
        //     opptyProjectName: res.data.projectInfo?.name,
        //     opptyProjectCode: res.data.projectInfo?.projectCode,
        // })
        form.setFieldsValue({
            inquiryCommodityDTOList: commodityList.map((i: any) => {
                return {
				...i,
                key: i.id,
                opptyProjectId: res.data.opptyProjectId,
				materialName: i.model || i.materialName,
                materialItemId: i.consultMaterialItemId,
                selectionReportFile: i.selectionReportFileName ? { fileName: i.selectionReportFileName, id: i.id } : null
            }}),
		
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
        }
        if (state?.item) {
			setData((data) => ({ ...data, opptyProjectId: state.opptyProjectId, opptyProjectName: state.opptyProjectName }))
            
			formConsult?.current?.setValues(state)
            form.setFieldsValue({
				...state,
				inquiryCommodityDTOList: [handleItem(state.item)]
			})
        }
        if (state?.importItem) {
			setData((data) => ({ ...data, ...state }))
			form.setFieldsValue({
				...state,
				inquiryCommodityDTOList:state.importItem.map((item: any) => ({ ...item, materialItemId: item.consultMaterialItemId, commodityProductionCode:item.productionCode, materialName: tabName == 'coded'? item.skuName: item.materialName }))
            })
            state.opptyProjectId&& onSetOppty(state.opptyProjectId)
		}
	}, [])
    const clearOppo = () => {
        formConsult.current?.setValues({
            'opptyProjectId': undefined,
            'opptyProjectCode': undefined,
            'opptyProjectName': undefined,
            'opptyProjectAddress': undefined
        })
        setData({
            ...data,
            'opptyProjectId': undefined,
            'opptyProjectName': undefined,
            'opptyProjectCode': undefined,
            'opptyProjectAddress': undefined
        })
    }

    const InputRender = ({value}:any)=> <Input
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
        placeholder='请选择'
        value={value}
        allowClear
    />
	return (
		<div className={modules['consult-create']}>
			<Typography.Title level={5} style={{ marginBottom: '32px' }}>
				{/* 待提交 */}
				{type == 'edit'
					? data?.status == 23
						? `询价单号：${data?.priceItemCode || data?.priceWbmItemCode}`
						: `申请单号：${data?.code}`
					: ''}
			</Typography.Title>
                <div style={{marginBottom: 64}}>
                    <TitleBar label="基本信息" />
                    <Descriptions
                        column={3}
                        colon
                        labelStyle={{ width: '200px',  textAlign: 'right', display: 'block', color: '#9D9D9D',fontWeight: 500 }}
                    >
                        <Descriptions.Item label="创建人">{showStringByLength(type == 'edit'? data.ownName: user.nickname , 12)}</Descriptions.Item>
                        <Descriptions.Item label="咨询单位">{showStringByLength(user.outletsName, 12)}</Descriptions.Item>
                        <Descriptions.Item label="受理方">{showStringByLength(data.acquireName, 12)}</Descriptions.Item>
                    </Descriptions>
                </div>
                <div style={{marginBottom: 24}}>
                    <TitleBar label="咨询信息" />
                    <ConsultInfo tabName={tabName} data={data} refForm={formConsult} dict={dictList} oppoInput={InputRender} readonly={false} />
                </div>
                <Form form={form} validateTrigger="onChange" preserve={false}>
				<div style={{ minHeight: 600 }}>
                    <Tabs
                        defaultActiveKey="1"
                        onChange={onChange}
                        items={[
                            {
                                label: `询价${tabName == 'uncoded'?'物料':'商品'}`,
                                key: '1',
                                children: (
                                    
                                        tabName== 'device' ?
                                        <ItemTable
                                            setOppo={(e: number) => onSetOppty(e)}
                                            form={form}
                                            channelId={data.channelId || 1}
                                            consultType={data?.status}
                                            oppoId={data.opptyProjectId}
                                        />
                                        : <CodeTable setOppo={(e: number) => onSetOppty(e)} form={form} dict={dictList} channelId={data.channelId || 1}
                                        tabName={tabName}
                                    consultType={data?.status}
                                    oppoId={data.opptyProjectId}/>
								)
							},
							...(data.opptyProjectId
								? [
										{
											label: `项目信息`,
											key: '2',
											children: <OpptyInfo data={data.projectInfo} dict={dict} />
										}
								  ]
								: [])
						]}
					/>
				</div>
                {showModal && <ChooseModal
                    visible={showModal}
                    schemaList={{
                        projectNameLike: {
                            type: 'string',
                            title: '项目名称',
                            max: 100,
                            placeholder: '请输入项目名称'
                        },
                        projectCodeLike: {
                            type: 'string',
                            title: '项目编号',
                            max: 100,
                            placeholder: '请输入项目编号'
                        }
                    }}
                    title="选择项目"
                    searchObj={{
                        userId: user.id,
                        listTypeList: [1, 2],
                        projectStatusList: [4, 90, 93, 193] //跟进中、已中标、已完结、已签单
                    }}
                    disabledIds={[formConsult?.current?.getValueByPath('opptyProjectId')?.toString()]}
                    columns={opptyListColumns(dict)}
                    onSubmit={(e: any) => onSetOppty(e.id)}
                    getList={getOpptyList}
                    onClose={() => setShowModal(false)}
                    type="radio"
                />}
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
