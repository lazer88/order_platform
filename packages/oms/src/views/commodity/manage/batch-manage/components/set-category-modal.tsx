import ConfirmModal, { ConfirmProps } from "@/components/confirm-modal"
import { Cascader, Form, Input, Tooltip, FormInstance } from '@shared/deps/antd'
import { QuestionCircleFilled, EditOutlined } from '@ant-design/icons'
import type { CascaderProps, GetProp } from '@shared/deps/antd';
import modules from '../index.module.scss'

interface Props {
    num: number,
    open: boolean,
    onClose: () => void,
    cateOptions?: any[],
    onOk?: (values: any) => void
}
type DefaultOptionType = GetProp<CascaderProps, 'options'>[number];

const SetCategoryModal = ({ num, open, onClose, cateOptions, onOk }: Props) => {
    const [form] = Form.useForm()
    const handleBatchItems = () => {
        form.validateFields().then(values => {
            onOk?.(values)
        }
        )
    }
    const handleSetCategoryType = (form: FormInstance, type: boolean) => {
        form.setFieldValue(['isInput'], type)
        type ? form.setFieldValue(['category'], undefined)
            : ''

    }
    const filter = (inputValue: string, path: DefaultOptionType[]) =>
        path.some(
          (option) => (option.name as string)?.indexOf(inputValue) > -1,
        );
    const data: Omit<ConfirmProps, 'visible'> = {
        title: '批量-设置类目',
        description: '设置类目',
        content: <>已勾选商品将填入以下【商品类目】</>,
        warningMsg: '请确认，是否继续？',
        num: num,
        errList: (
            <Form form={form} layout="vertical">
                <Form.Item
                    required
                    label="商品类目"
                    shouldUpdate
                >
                    {() => {
                        const isInput = form.getFieldValue('isInput')
                        return (
                            <div className={modules['drawer-category']}>
                                {isInput ? (
                                    <Form.Item
                                        className={modules['drawer-category-select']}
                                        name={'categoryPathName'}
                                        rules={[
                                            { required: true, message: '请选择商品类目' },
                                            {
                                                validator: (_, values: string) => {
                                                    if (!values) {
                                                        return Promise.reject('请输入商品类目')
                                                    }
                                                    const arr = values?.split('/')
                                                    if (
                                                        arr?.length !== 3 ||
                                                        (arr?.length === 3 && arr.some(i => i === ''))
                                                    ) {
                                                        return Promise.reject('未包含全部三级类目')
                                                    }
                                                    // if (REG_EXP[6].test(values)) {
                                                    //     return Promise.reject(
                                                    //         '请输入中文、大小写字母、数字、标点符号或特殊符号！'
                                                    //     )
                                                    // }
                                                    return Promise.resolve()
                                                }
                                            }
                                        ]}
                                    >
                                        <Input
                                            placeholder="请输入商品类目"
                                            maxLength={100}
                                            suffix={
                                                <div
                                                    className={modules['drawer-primary-color']}
                                                    onClick={() => handleSetCategoryType(form, false)}
                                                >
                                                    恢复选择
                                                </div>
                                            }
                                        />
                                    </Form.Item>
                                ) : (
                                    <>
                                        <Form.Item
                                            name={'category'}
                                            rules={[{ required: true, message: '请选择商品类目' }]}
                                            className={modules['drawer-category-category']}
                                        >
                                            <Cascader
                                                fieldNames={{
                                                    label: 'name',
                                                    value: 'key',
                                                    children: 'children'
                                                }}
                                                showSearch={{ filter }}
                                                onChange={(value, selectedOptions) => {
                                                    form.setFieldValue(
                                                        'categoryPathName',
                                                        selectedOptions?.map(p => p['name']).join('/')
                                                    )
                                                }}
                                                options={cateOptions}
                                                placeholder="请选择商品类目"
                                            />
                                        </Form.Item>
                                        <Form.Item
                                            hidden
                                            name={'categoryPathName'}
                                        >
                                            <Input />
                                        </Form.Item>
                                    </>
                                )}
                                <div className={modules['drawer-category-icon-wrapper']}>
                                    <Tooltip
                                        color="#ececec"
                                        getTooltipContainer={node => node?.parentNode as HTMLElement}
                                        className={modules['drawer-category-tooltip']}
                                        title={
                                            <div className={modules['drawer-category-tooltip']}>
                                                <span>找不到匹配的分类，请点击：</span>
                                                <span
                                                    className={modules['drawer-primary-color']}
                                                    onClick={() => handleSetCategoryType(form, true)}
                                                >
                                                    自定义
                                                    <EditOutlined />
                                                </span>
                                            </div>
                                        }
                                    >
                                        <QuestionCircleFilled className={modules['drawer-category-icon']} />
                                    </Tooltip>
                                </div>
                            </div>
                        )
                    }}
                </Form.Item>
            </Form>
        ),
        footer: [
            {
                key: 'back',
                onClick: onClose,
                ghost: true,
                type: 'primary',
                btnText: '取消'
            },
            {
                key: 'submit',
                type: 'primary',
                onClick: handleBatchItems,
                btnText: '批量填入'
            }
        ]
    }
    return <ConfirmModal
        visible={open}
        {...data}
    />

}

export default SetCategoryModal