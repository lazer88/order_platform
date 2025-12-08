import { useEffect } from '@shared/deps/react'
import { Button, Checkbox, Col, Empty, Form, Input, Row, message } from '@shared/deps/antd'
import modules from '../consult-order.module.scss'
import { cx } from '@shared/deps'
import TitleBar from '@/components/title-bar'
import ProductType from './product-type'
import ProductSelect from '@/views/consult/consult-order/delivery/create/components/product-select'
import InlineUpload from '@/components/form-render/components/inline-upload'
import useCategoryOptions from '@/views/consult/consult-order/delivery/order-delivery/hooks'
import { ICategoryListItem } from '@/interface/consult-order'
import { CONSULT_SECOND_SPECIAL_NAME } from '@/views/consult/consult-order/delivery/order-delivery/config'
import { numberToZhDict } from '@/views/consult/consult-order/delivery/create/util'
import { fileAccept, fileAcceptWord } from '../../config'

interface Props {
    value?: any[]
    addons: {
        dataPath: string
    }
    schema: {
        props: {
            isRejected?: boolean
        }
    }
}

export default function index(props: Props) {
    const form = Form.useFormInstance()
    const consultInfo = Form.useWatch('consultInfo', form)
    const [cateOptions] = useCategoryOptions<ICategoryListItem>({
        filterCategory: (item) => {
            return item.name !== CONSULT_SECOND_SPECIAL_NAME
        }
    })
    useEffect(() => {
        form.setFieldValue(props.addons.dataPath, props.value ?? [{ technologyRequirement: '' }]);
    }, [])

    useEffect(() => {
        console.log(consultInfo, 'consultInfo')
    }, [consultInfo])

    const NewInlineUpload = (props: any) => {
        const form = Form.useFormInstance()
        const setValueByPath = (path: string | string[], value: any) => {
            form.setFieldValue(props.path, value)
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
                />
                <div style={{
                    color: '#9d9d9d',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                    marginTop: '6px',
                    position: 'absolute',
                    bottom: '-24px'
                }}>可上传参数表或者技术相关资料，文件格式为${fileAcceptWord}</div>
            </div>

        )
    }
    const formItemLayout = { labelCol: { span: 6 }, wrapperCol: { span: 15 } }
    return (
        <>
            <div className={modules.consult}>
                <Form.List name={props.addons.dataPath}>
                    {(fields, { add, remove }) => (
                        <>
                            {fields.map(({ key, name, ...restField }, index) => {
                                return <div className={modules.item} key={key}>
                                    <div
                                        className={cx(modules['form-list-item-title'], {
                                            [modules['form-list-item-title-even']]: index % 2 === 1
                                        })}
                                    >
                                        咨询卡片{numberToZhDict(index + 1)}
                                    </div>
                                    <div style={{ padding: '16px' }}>
                                        <TitleBar label={'产品信息'} />
                                        <Row gutter={4}>
                                            <Col span={8} >
                                                <Form.Item name={[name, 'category']} label="产品系列" rules={[{ required: true }]} labelCol={{ className: 'custom-label-width' }} >
                                                    <ProductSelect treeData={cateOptions as ICategoryListItem[]} />
                                                </Form.Item>
                                            </Col>
                                            <Col span={8} >
                                                <Form.Item name={[name, 'model']} label="产品机型" labelCol={{ className: 'custom-label-width' }}>
                                                    <ProductType path={['consultInfo', name]} />
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        <TitleBar label="咨询内容" style={{ marginTop: '48px' }}/>

                                        <Form.Item noStyle shouldUpdate >
                                            {() => {
                                                return (
                                                    <>
                                                        {form.getFieldValue(['consultInfo', name, 'category']) ?
                                                            <>
                                                                <Form.Item style={{ marginBottom: '28px' }} name={[name, 'technologyFile']} label="技术文件" labelCol={{ className: 'custom-label-width' }} wrapperCol={{ span: 5 }}>
                                                                    <NewInlineUpload
                                                                        accept={fileAccept}
                                                                        singleMaxSize={50}
                                                                        path={['consultInfo', name, 'technologyFile']}
                                                                        maxNum={10}
                                                                        multiple={true}
                                                                        upName={'上传附件'}
                                                                        singleDocumentMaxSize={50}
                                                                        allMaxSize={500} />
                                                                </Form.Item>
                                                                <Form.Item name={[name, 'technologyRequirement']} label="技术要求" rules={[{ required: true }]} labelCol={{ className: 'custom-label-width' }} wrapperCol={{ span: 20 }} >
                                                                    <Input.TextArea rows={4} maxLength={500} ></Input.TextArea>
                                                                </Form.Item>
                                                                {/* <Form.Item name={[name, 'type']} label="同时咨询" labelCol={{ span: 2 }} >
                                                                <Checkbox.Group
                                                                    key="value"
                                                                    options={[
                                                                        { label: '咨询货期', value: 1 },
                                                                        { label: '咨询价格', value: 2 },
                                                                    ]}
                                                                />
                                                            </Form.Item> */}
                                                            </>
                                                            :
                                                            <Empty
                                                                className={modules['empty']}
                                                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                                                description="请先选择需要咨询的产品系列"
                                                            />
                                                        }
                                                        {
                                                            // !props?.schema?.props?.isRejected && 
                                                            <Form.Item>
                                                                <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: '50px' }}>
                                                                    {
                                                                        !form.getFieldValue(['consultInfo', name, 'technologyItemId']) && <Button danger
                                                                            onClick={() => {
                                                                                if (fields?.length == 1) {
                                                                                    message.warning('删除失败，至少需要一个咨询卡片')
                                                                                    return
                                                                                }
                                                                                remove(name)
                                                                            }}   >
                                                                            删除
                                                                        </Button>
                                                                    }

                                                                    {/* <Button style={{ marginLeft: 16 }} type="primary" onClick={() => add(consultInfo[key])}>
                                                                    复制
                                                                </Button> */}
                                                                    <Button style={{ marginLeft: 16 }} type="primary" onClick={() => add({ technologyRequirement: '' })}>
                                                                        新增
                                                                    </Button>
                                                                </div>
                                                            </Form.Item>
                                                        }

                                                    </>
                                                )
                                            }}
                                        </Form.Item>
                                        {/* <Form.Item shouldUpdate>
                                        {() => {
                                            return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>;
                                        }}
                                    </Form.Item> */}
                                    </div>
                                </div>
                            })}
                        </>
                    )}
                </Form.List>
            </div>
        </>
    )
}
