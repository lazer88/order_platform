import { Button, Checkbox, Col, Descriptions, Empty, Form, FormInstance, Input, InputNumber, Modal, PaginationProps, Row, Select, Space, Table, message } from '@shared/deps/antd';
import Icon, { HomeOutlined, PlusOutlined, DeleteOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { memo, useEffect, useRef, useState } from '@shared/deps/react';
import modules from './index.module.scss'
import { cx } from '@shared/deps'
import TitleBar from "@/components/title-bar";
import { useBoolean } from "@/hooks";
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks';
import ProductType from "@/views/consult/consult-technology/other/components/product-type"
import ProductSelect from "@/views/consult/consult-order/delivery/create/components/product-select";
// import InlineUpload from "../../components/inline-upload";
import useCategoryOptions from "@/views/consult/consult-order/delivery/order-delivery/hooks";
import lodash from '@shared/deps/lodash';
import { delByIdAndItemId, getConvertDeliveryData } from "@/api/consult/technical";
import reactBus from "@/utils/react-bus";
import { useNavigate } from "react-router-dom";
import { ICategoryListItem } from "@/interface/consult-order";
import { CONSULT_SECOND_SPECIAL_NAME } from "@/views/consult/consult-order/delivery/order-delivery/config";
import InlineUpload from "@/components/form-render/components/inline-upload";
import { numberToZhDict } from "@/views/consult/consult-order/delivery/create/util";
import { ITechnologyItemDTOS } from "../interface";

interface IProps {
    projectForm: FormInstance<any>
    projectId?: number
    onSubmitData: (e: any) => void
    technologyItemDTOS?: ITechnologyItemDTOS[]
    consultTechnologyId?: number | string
    isReConsult?: boolean
    isRejected?: boolean
}

export default function Index(props: IProps) {
    const navigate = useNavigate()
    const { onSubmitData, technologyItemDTOS, consultTechnologyId, projectId, projectForm, isReConsult, isRejected } = props
    const [form] = Form.useForm();
    const [cateOptions] = useCategoryOptions<ICategoryListItem>({
        filterCategory: (item) => {
            return item.name !== CONSULT_SECOND_SPECIAL_NAME
        }
    })
    const [open, modal] = useBoolean(false)
    // const [catOption, setCatOption] = useState<any>()
    // 弹窗要赋值窗口的key
    const [modalKey, setModalKey] = useState(0)
    const [isShow, setIsShow] = useState(false)

    const onFinish = (values: any) => {
        console.log('Received values of form:', values);
    };

    const getTechnologyList = useMemoizedFn(() => {
        // console.log('technologyItemDTOSsssssssssss', technologyItemDTOS);

        if (technologyItemDTOS && technologyItemDTOS?.length > 0) {
            // consultTechnologyId 技术咨询id
            let consultInfo = []
            for (let item of technologyItemDTOS) {
                let file = null
                if (item.file) {
                    file = JSON.parse(item.file)
                    for (let i of file) {
                        i.name = i.fileName,
                            i.src = i.fileUrl
                    }
                }

                // if(cateOptions){
                let productRange = {
                    // label: searchTreeById({id: 1, children: cateOptions}, item.categoryId)?.name,
                    // value: searchTreeById({id: 1, children: cateOptions}, item.categoryId)?.id,
                    value: item?.categoryId,
                    label: item?.categoryName
                }
                let card = {
                    technologyItemId: item?.id,
                    productRange: productRange,
                    category: {
                        label: item.categoryId,
                        value: item.categoryId
                    },
                    productType: {
                        label: item?.model ? item?.model : item.commodityId,
                        value: item.commodityId
                    },
                    selfPickupFile: file,
                    stylingRequirements: item.selectionRequirement,
                    // 核价传参字段
                    consultPricingInfo: item?.consultPricingInfo === true ? [2] : []
                }
                consultInfo.push(card)

            }
            form.setFieldsValue({
                consultInfo: consultInfo
            })
        }
    })

    // 跳转货期咨询
    const linkOrder = async () => {
        let params = form.getFieldValue('consultInfo')?.[modalKey]
        // console.log(params);

        const ToOrder = async () => {
            let engineeringDescription = await projectForm?.getFieldValue('detailedEngineeringDescription')
            reactBus.$emit('closeCurrentPage')
            navigate('/consult/consult-order/delivery/create', {
                state: {
                    // 货期3，货期+价格4
                    consultType: 3,
                    //技术咨询单id
                    // sourceId: detailValue?.id,
                    // 产品分类id
                    categoryId: params?.productRange?.value,
                    // 产品分类名称
                    categoryName: params?.productRange?.label,
                    // 产品机型
                    model: params?.productType?.label ? params?.productType?.label : params?.productType?.value,
                    // 产品机型id
                    commodityId: params?.productType?.label ? params?.productType?.value : undefined,
                    // 项目id 
                    projectId: projectId,
                    // 工程详细说明
                    engineeringDescription: engineeringDescription,
                    // 附件
                    file: params?.selfPickupFile
                }
            })
        }
        if (consultTechnologyId && params?.technologyItemId && !isReConsult) {
            delByIdAndItemId({ consultTechnologyId: consultTechnologyId, consultTechnologyItemId: params?.technologyItemId }).then(({ data }) => {
                ToOrder()
            })
        } else {
            ToOrder()
        }
    }

    useEffect(() => {
        onSubmitData(form)
    }, [onSubmitData])

    useEffect(() => {
        technologyItemDTOS && getTechnologyList()
    }, [technologyItemDTOS])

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
                <div style={{ color: '#9d9d9d', fontSize: '12px', whiteSpace: 'nowrap', marginTop: '6px' }}>可上传参数表或者技术相关资料，文件格式为.pdf .doc .docx .jpg .jpeg .png .xls .xlsx .zip .cdr .ahus .rvt .rfa</div>
            </div>

        )
    }
    return (
        <div >
            <Form
                colon={false}
                form={form}
                name="dynamic_form_nest_item"
                onFinish={onFinish}
                autoComplete="off"
                initialValues={{ consultInfo: [{}] }}
            >
                <Form.List name="consultInfo">
                    {(fields, { add, remove }) => (
                        <>
                            {fields.map(({ key, name, ...restField }, index) => (
                                <div className={modules['card']} key={key}>
                                    <div
                                        className={cx(modules['form-list-item-title'], {
                                            [modules['form-list-item-title-even']]: index % 2 === 1
                                        })}
                                    >
                                        咨询卡片{numberToZhDict(index + 1)}
                                    </div>
                                    <div style={{ padding: '16px' }}>
                                        <TitleBar label={'产品信息'}></TitleBar>
                                        <Row>
                                            <Col span={8}>
                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'productRange']}
                                                    label={'产品系列'}
                                                    // style={{ width: '220px' }}
                                                    labelCol={{ className: 'custom-label-width' }}
                                                    rules={[
                                                        {
                                                            required: true,
                                                        }
                                                    ]}>
                                                    <ProductSelect
                                                        treeData={cateOptions as ICategoryListItem[] ?? []}
                                                        onChange={(e: any) => {
                                                            form.setFieldValue(['consultInfo', name, 'category'], e)
                                                            // 重新选产品系列重新选产品机型
                                                            form.setFieldValue(['consultInfo', name, 'productType'], undefined)
                                                            setIsShow(true)
                                                        }}></ProductSelect>
                                                </Form.Item>
                                            </Col>
                                            <Col span={8}>
                                                <Form.Item
                                                    name={[name, 'productType']}
                                                    labelCol={{ className: 'custom-label-width' }}
                                                    // style={{ width: '220px' }}  
                                                    label="产品机型">
                                                    <ProductType path={['consultInfo', name]} />
                                                    {/* <ProductModal restField={{...restField}} name={[name, 'productType']} style={{ width: '220px' }} form={form} valueName={['consultInfo', name, 'productType']}></ProductModal> */}
                                                </Form.Item>
                                            </Col>
                                        </Row>

                                        <TitleBar label={'咨询内容'}></TitleBar>
                                        {

                                            form.getFieldValue(['consultInfo', name, 'category']) || isShow === true ?
                                                <>
                                                    <Descriptions column={1} colon={false}>
                                                        <Descriptions.Item
                                                            styles={{
                                                                label: {
                                                                    justifyContent: 'right',
                                                                    width: 130
                                                                }
                                                            }}
                                                            label={<span ><span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>选型需求</span>}
                                                        >
                                                            <Form.Item
                                                                style={{ width: '100%' }}
                                                                // label='选型需求'     
                                                                name={[name, 'stylingRequirements']}
                                                                rules={[
                                                                    {
                                                                        required: true,
                                                                        max: 1000,
                                                                        message: '请输入选型需求'
                                                                    }
                                                                ]}
                                                            >
                                                                <Input.TextArea rows={4} maxLength={1000}></Input.TextArea>
                                                            </Form.Item>
                                                        </Descriptions.Item>
                                                        <Descriptions.Item
                                                            styles={{
                                                                label: {
                                                                    // color: '#9D9D9D',
                                                                    justifyContent: 'right',
                                                                    width: 130
                                                                }
                                                            }}
                                                            // label={<span ><span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>附件</span>}
                                                            label={<span >附件</span>}
                                                        >
                                                            <Form.Item
                                                                // label="附件"
                                                                style={{ width: '220px' }}
                                                                name={[name, 'selfPickupFile']}
                                                            // rules={[
                                                            //     { required: true, message: '请选择文件' }
                                                            // ]}
                                                            >
                                                                <FormInlineUploadAdapter
                                                                    accept={'.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg,.cdr,.ahus,.rvt,.rfa'}
                                                                    singleMaxSize={50}
                                                                    dataPath={['consultInfo', name, 'selfPickupFile']}
                                                                    maxNum={10}
                                                                    multiple={true}
                                                                    upName={'上传附件'}
                                                                    singleDocumentMaxSize={50}
                                                                    allMaxSize={500}
                                                                />
                                                            </Form.Item>
                                                        </Descriptions.Item>
                                                    </Descriptions>
                                                    <Form.Item
                                                        name={[name, 'consultPricingInfo']}
                                                        labelCol={{ className: 'custom-label-width' }}
                                                        // style={{ width: '220px' }}  
                                                        label="同时咨询">
                                                        <Checkbox.Group
                                                            key="value"
                                                            options={[
                                                                { label: '咨询货期', value: 1 },
                                                                { label: '核价信息', value: 2 },
                                                                // { label: '咨询价格', value: 2 },
                                                            ]}
                                                            onChange={(e) => {
                                                                if (e?.includes(1)) {
                                                                    modal.on()
                                                                    setModalKey(name)
                                                                    return []
                                                                }
                                                            }}
                                                        />
                                                        {/* <ProductModal restField={{...restField}} name={[name, 'productType']} style={{ width: '220px' }} form={form} valueName={['consultInfo', name, 'productType']}></ProductModal> */}
                                                    </Form.Item>

                                                </>
                                                :
                                                // <div style={{ display: 'flex', justifyContent: 'center'}}>请先选择需要咨询的产品系列</div>
                                                <div style={{ border: '1px solid #ecebf0 ', borderRadius: '8px' }}>
                                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description='请先选择需要咨询的产品系列'></Empty>
                                                </div>
                                        }
                                        {
                                            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
                                                {
                                                    !form.getFieldValue(['consultInfo', name, 'technologyItemId']) && <Button onClick={() => {
                                                        if (fields.length === 1) {
                                                            message.error('删除失败，至少需要一个咨询卡片')
                                                        } else {
                                                            remove(name)
                                                        }
                                                    }} danger style={{ marginRight: 16 }}>删除</Button>
                                                    }
                                                
                                                {/* <Button onClick={() => {
                                        let defaultValue = lodash.cloneDeep(form.getFieldValue(['consultInfo', name]))
                                        if(defaultValue?.technologyItemId){
                                            delete defaultValue?.technologyItemId
                                        }
                                        console.log(defaultValue);
                                        
                                        add(
                                            defaultValue
                                        )
                                    }} type="primary" style={{ marginRight: 16}}>复制</Button> */}
                                                <Button onClick={() => {
                                                    add()
                                                }} type="primary">新增</Button>
                                            </div>
                                        }

                                    </div>
                                </div>
                            ))}
                        </>
                    )
                    }
                </Form.List>
            </Form>

            <Modal
                // width={1200}
                title='货期咨询提示'
                open={open}
                onCancel={() => {
                    let defaultValue: number[] = []
                    if (form.getFieldValue(['consultInfo', modalKey, 'consultPricingInfo'])?.includes(2)) {
                        defaultValue = [2]
                    }
                    form.setFieldValue(['consultInfo', modalKey, 'consultPricingInfo'], defaultValue)
                    modal.off()
                }}
                onOk={() => linkOrder()}
            >
                <div style={{ color: 'red' }}>同步咨询产品选型 + 货期，答复时间较长</div>
                <div>你还要继续吗</div>
            </Modal>
        </div>
    )
}