import { Button, Col, Descriptions, Form, FormInstance, Input, message, Radio, Row } from "@shared/deps/antd"
import modules from './index.module.scss'
import { cx } from '@shared/deps'
import { numberToZhDict } from "@/views/consult/consult-order/delivery/create/util"
import TitleBar from "@/components/title-bar"
import InlineUpload from "@/components/form-render/components/inline-upload"
import { fileAccept, fileAcceptWord } from "@shared/src/views/consult-technology/product-selection/config"
import { TechnologyItemDTO } from "../../../interface"
import { useEffect, useState } from "@shared/deps/react"
import { useMemoizedFn } from "@shared/deps/ahooks"
import ProductSelect from "@/views/consult/consult-order/delivery/create/components/product-select"
import useCategoryOptions from "@/views/consult/consult-order/delivery/order-delivery/hooks"
import { ICategoryListItem } from "@shared/src/views/consult/consult-order/futures/interface"

interface IProps {
    // projectForm: FormInstance<any>
    // projectId?: number
    // onSubmitData: (e: any) => void
    technologyItemDTOS?: TechnologyItemDTO[]
    cardForm: FormInstance<any>
    consultTechnologyId?: number | string
    isReConsult?: boolean
    isRejected?: boolean
    type?: string
}

export default function Index(props: IProps) {
    const { cardForm, technologyItemDTOS } = props
    const [cateOptions] = useCategoryOptions<ICategoryListItem>({
        filterCategory: (item) => {
            return props?.type && String(props?.type) === '9' ?  item.name === '专用工具' : item.name === '工程辅材'
        }
    })
    const [seriesName, setSeriesName] = useState<{
        label: string
        value: string | number
    }>()

    const findLastNodeAndBuildResult = (data: ICategoryListItem[]) => {
        // 递归查找最后一层节点并构建路径
        function findDeepestNode(node: ICategoryListItem, path: string[] = []) {
            // 添加当前节点name到路径
            const currentPath = [...path, node?.name];
            
            // 如果没有子节点，返回当前节点和路径
            if (!node?.children || node?.children?.length === 0) {
                return {
                    node: node,
                    path: currentPath
                };
            }
            
            // 递归查找第一个子节点的最深节点
            return findDeepestNode(node?.children[0], currentPath);
        }
        
        // 从根节点开始
        const root = data[0];
        const { node: lastNode, path } = findDeepestNode(root);
        
        return {
            label: path.join('/'),
            value: lastNode?.id
        };
    }

    useEffect(() => {
        const category = cateOptions && findLastNodeAndBuildResult(cateOptions as ICategoryListItem[] ?? [])
        
        setSeriesName(category)
    }, [cateOptions])

    const labelStyle = {
        label: {
            justifyContent: 'right',
            width: 130
        }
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
                <div style={{ color: '#9d9d9d', fontSize: '12px', whiteSpace: 'nowrap', marginTop: '6px' }}>可上传参数表或者技术相关资料，文件格式为{fileAcceptWord}</div>
            </div>

        )
    }

    const getTechnologyList = useMemoizedFn(() => {
        if (technologyItemDTOS && technologyItemDTOS?.length > 0) {
            // consultTechnologyId 技术咨询id
            let consultInfo = []
            for (let item of technologyItemDTOS) {
                let file = null
                if (item?.file) {
                    file = JSON.parse(item.file)
                    for (let i of file) {
                        i.name = i.fileName,
                            i.src = i.fileUrl
                    }
                }
                let card = {
                    technologyItemId: item?.id,
                    selfPickupFile: file,
                    technologyRequirement: item?.technologyRequirement,
                    isSpecifiedManufacturer: item?.isSpecifiedManufacturer,
                    specifiedManufacturer: item?.specifiedManufacturer,
                    category: {
                        value: item?.categoryId,
                        label: item?.categoryName
                    }
                }
                consultInfo.push(card)

            }
            cardForm.setFieldsValue({
                consultInfo: consultInfo
            })
        }
    })

    useEffect(() => {
        technologyItemDTOS && getTechnologyList()
    }, [technologyItemDTOS])

    return (
        <div>
            <Form
                autoComplete="off"
                form={cardForm}
                colon={false}
                initialValues={{ consultInfo: [{}] }}>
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
                                        {
                                            cardForm.setFieldValue(['consultInfo', name, 'category'], seriesName)
                                        }
                                        <Row>
                                            <Col span={8}>
                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'productRange']}
                                                    label={<div style={{ color: '#9d9d9d'}}>产品系列:</div>}
                                                    labelCol={{ className: 'custom-label-width' }}
                                                    // rules={[
                                                    //     {
                                                    //         required: true,
                                                    //     }
                                                    // ]}
                                                    >
                                                    {/* <ProductSelect
                                                        treeData={cateOptions as ICategoryListItem[] ?? []}
                                                        onChange={(e: any) => {
                                                            console.log(e, 'eeee');
                                                            
                                                            cardForm.setFieldValue(['consultInfo', name, 'category'], e)
                                                        }}></ProductSelect> */}
                                                    <div>{seriesName?.label}</div>
                                                    
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        
                                        <TitleBar label={'咨询内容'} style={{ marginTop: '32px' }}></TitleBar>
                                        <Descriptions column={1} colon={false}>
                                            <Descriptions.Item
                                                styles={labelStyle}
                                                label={<span style={{ color: '#333333' }}><span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>技术要求</span>}
                                            >
                                                <Form.Item
                                                    style={{ width: '100%' }}
                                                    // label='技术要求'     
                                                    name={[name, 'technologyRequirement']}
                                                    rules={[
                                                        {
                                                            required: true,
                                                            max: 1000,
                                                            message: '请输入技术要求'
                                                        }
                                                    ]}
                                                >
                                                    <Input.TextArea rows={4} maxLength={1000}></Input.TextArea>
                                                </Form.Item>
                                            </Descriptions.Item>
                                            <Descriptions.Item
                                                styles={labelStyle}
                                                label={<span style={{ color: '#333333' }}>附件</span>}
                                            >
                                                <Form.Item
                                                    // label="附件"
                                                    style={{ width: '220px' }}
                                                    name={[name, 'selfPickupFile']}
                                                >
                                                    <FormInlineUploadAdapter
                                                        accept={fileAccept}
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
                                            <Descriptions.Item
                                                styles={{
                                                    label: {
                                                        justifyContent: 'right',
                                                        width: 130,
                                                        marginTop: 4
                                                    }
                                                }}
                                                label={<span style={{ color: '#333333' }}><span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>指定厂家</span>}
                                            >
                                                <Form.Item
                                                    style={{ width: '260px' }}
                                                    name={[name, 'isSpecifiedManufacturer']}
                                                    rules={[
                                                        {
                                                            required: true,
                                                            message: '请选择'
                                                        }
                                                    ]}
                                                >
                                                    <Radio.Group
                                                        options={[
                                                            { value: 0, label: '不指定厂家' },
                                                            { value: 1, label: '指定厂家' },
                                                        ]}
                                                        onChange={(e) => {
                                                            cardForm.setFieldValue(['consultInfo', name, 'isSpecifiedManufacturer'], e.target.value)
                                                        }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    noStyle
                                                    dependencies={[['consultInfo', name, 'isSpecifiedManufacturer']]}>
                                                    {() => {
                                                        const hiddenInput = cardForm.getFieldValue(['consultInfo', name, 'isSpecifiedManufacturer'])
                                                        console.log(hiddenInput, 'hiddenInputhiddenInput');

                                                        if (hiddenInput === 1) {
                                                            return <Form.Item
                                                                        name={[name, 'specifiedManufacturer']}
                                                                        style={{ width: '100%' }}
                                                                        rules={[
                                                                            {
                                                                                required: true,
                                                                                message: '请输入'
                                                                            }
                                                                        ]}>
                                                                        <Input/>
                                                                    </Form.Item>
                                                        }
                                                        return null
                                                    }}
                                                </Form.Item>
                                            </Descriptions.Item>
                                        </Descriptions>
                                        {
                                            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
                                                {
                                                    !cardForm.getFieldValue(['consultInfo', name, 'commercialToolItemId']) && <Button onClick={() => {
                                                        if (fields.length === 1) {
                                                            message.error('删除失败，至少需要一个咨询卡片')
                                                        } else {
                                                            remove(name)
                                                        }
                                                    }} danger style={{ marginRight: 16 }}>删除</Button>
                                                }

                                                <Button onClick={() => {
                                                    add()
                                                }} type="primary">新增</Button>
                                            </div>
                                        }
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </Form.List>
            </Form>
        </div>
    )
}