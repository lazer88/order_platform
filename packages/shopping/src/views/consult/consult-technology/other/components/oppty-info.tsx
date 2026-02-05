import { useEffect, useState } from '@shared/deps/react'
import ChooseModal from '@/components/choose-modal'
import { FormInstance, } from '@shared/deps/form-render'
import { useBoolean } from '@/hooks'
import { getDictDetails } from '@/utils/common'
import { Button, Descriptions, Form, Input, Typography } from '@shared/deps/antd'
// import { FormDatas } from '@/views/order-center/order/detail/components/common'
import { FormDetail } from "@shared/src/views/consult-technology/product-selection/components/form-detail"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { chooseOppColumns, chooseOppList, getOpptyData, getOpptyProjectData, opptyColumns } from '../const'
import { getProjectAndOpptyPageByUserId } from '@/api/consult/other-consult'
import { useMemoizedFn } from '@shared/deps/ahooks'
import noData from '@/assets/images/nodata.png'
import modules from '../consult-order.module.scss'
const dict = await getDictDetails(
    'oppty_project_type,oppty_project_status,oppty_participation_mode',
    false,
    ObjectMapStructure
)
console.log(dict, 'dict')

interface Props {
    addons: {
        dataPath: string
    } & FormInstance
    value?: number
}

export default function index(props: Props) {
    const form = Form.useFormInstance()
    const [showOpp, setShowOpp] = useBoolean(false)
    const [ischooseOpp, setIschooseOpp] = useBoolean(true)
    const [isOpp, setIsOpp] = useBoolean(true)
    const [opptyData, setOpptyData] = useState<any>({})
    const opptyProjectId = Form.useWatch('opptyProjectId', form)
    const opptyId = Form.useWatch('opptyId', form)
    const isFirstOpen = Form.useWatch('isFirstOpen', form)

    useEffect(() => {
        form.setFieldValue(props.addons.dataPath, props.value ?? [{ engineeringDescription: '' }]);
    }, [])

    useEffect(() => {
        if (opptyProjectId || opptyId) { setIschooseOpp.off() }
        if (opptyProjectId) {
            setIsOpp.off()
            getOpptyProjectData(opptyProjectId, setOpptyData)
            return
        } 
        if (opptyId) {
            // 获取商机的详细信息
            getOpptyData(opptyId, setOpptyData)
            setIsOpp.on()
        }
        
    }, [opptyProjectId, opptyId])

    useEffect(() => {
        if(isFirstOpen === true){
            setShowOpp.on()
        }
    }, [isFirstOpen])

    useEffect(() => {
        form.setFieldValue('participationMode', opptyData?.participationMode)
    }, [opptyData])

    const oppSubmit = useMemoizedFn(data => {
        setIschooseOpp.off()
        // 区分商机 / 项目
        if (data?.projectId) {
            setIsOpp.off()
            form.setFieldValue('opptyProjectId', data?.projectId)
            form.setFieldValue('opptyId', data?.opptyInfoId)
        } else if (!data?.projectId && data?.opptyInfoId) {
            setIsOpp.on()
            form.setFieldValue('opptyId', data?.opptyInfoId)
            form.setFieldValue('opptyProjectId', null)
        }
        form.setFieldValue('correspondingBusinessDept', data?.correspondingBusinessDept)
    })

    const chooseBtn: JSX.Element = (<Typography.Link onClick={() => { setShowOpp.on() }}>请选择</Typography.Link>)
    return (
        <div>
            {ischooseOpp ?
                <>
                    {/* <Descriptions style={{ marginLeft: '24px' }}>
                        <Descriptions.Item label={<span><span style={{ color: '#ff4d4f', marginRight: 4}}>*</span>商机/项目编号</span>} span={3}>
                            {chooseBtn}
                        </Descriptions.Item>
                    </Descriptions> */}
                    <div className={modules.noData}>
                        <div>
                            <img src={noData} style={{ height: '144px' }} />
                        </div>
                        <div style={{ fontSize: 14, color: '#666666', margin: '16px 0' }}>请先选择对应的商机/项目进行编辑</div>
                        <Button type="primary" onClick={() => setShowOpp.on()}>选择商机/项目</Button>
                    </div>
                </>
                :
                <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '40px' }}>
                    <FormDetail columns={opptyColumns(dict, isOpp, chooseBtn)} datas={opptyData} labelStyle={{ fontWeight: 'bold' }}/>
                    {!isOpp &&
                        <Form.List name={props.addons.dataPath}>
                            {(fields, { }) => (
                                <div style={{ marginLeft: '20px' }}>
                                    {fields.map(({ key, name }) => {
                                        return <div key={key}>
                                            <Form.Item name={[name, 'engineeringDescription']} label="工程详细说明" rules={[{ required: true }]} wrapperCol={{ span: 20 }}>
                                                <Input.TextArea rows={4}></Input.TextArea>
                                            </Form.Item>
                                        </div>
                                    })}
                               </div>
                            )}
                        </Form.List>
                    }
                </div>
            }
            <ChooseModal
                visible={showOpp}
                title="选择商机或者项目"
                type="radio"
                schemaList={chooseOppList}
                columns={chooseOppColumns(dict)}
                getList={getProjectAndOpptyPageByUserId}
                onClose={() => setShowOpp.off()}
                onSubmit={oppSubmit}
            ></ChooseModal>
        </div>
    )
}
