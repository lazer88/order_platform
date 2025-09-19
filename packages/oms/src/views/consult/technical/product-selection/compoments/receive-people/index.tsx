
import { useSetState } from '@shared/deps/ahooks';
import { Form, message, Modal, TreeSelect } from '@shared/deps/antd';
import { useEffect, useRef, useState } from '@shared/deps/react';
// import { ListProps } from "@/views/consult/consult-order/futures/detail/config";
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import store from "@/store";
import { ListProps } from '@shared/src/views/consult/consult-order/futures/detail/config';

interface IModalData {
    open: boolean
}

interface IProps {
    open: boolean
    onOkPeople: (value: any) => void
    // id: number | string
    orgList: ListProps[]
    onCancel: () => void
}



export default function Index(props: IProps) {
    const machineForm = useRef<FormInstance>(null)
    const { onOkPeople, open, onCancel } = props
    const { user } = store.getState().counter
    // const [modalData, setModalData] = useSetState<IModalData>({
    //     open: false,
    // })
    const schema: Schema = {
        type: 'object',
        labelCol: 5,
        fieldCol: 19,
        column: 1,
        displayType: 'row',
        properties: {
            assign: {
                width: '100%',
                type: 'number',
                allowClear: true,
                showSearch: true,
                title: '选择处理人',
                placeholder: '请选择接单人员',
                widget: 'treeSelect',
                rules: [{ required: true, message: '请选择接单人员' }],
                props: {
                    allowClear: true,
                    showSearch: true,
                    treeNodeFilterProp: 'name',
                    // treeCheckable: true,
                    fieldNames: {
                        label: 'name',
                        value: 'id',
                        children: 'children'
                    },
                    treeData: props?.orgList ?? [],
                    treeDefaultExpandedKeys: [user?.rootOrgId]
                }
            }
        }
    }
    useEffect(() => {
        if (!props.open) {
            machineForm.current?.resetFields()
        }
    }, [props.open])
    return (
        <>
            <Modal
                title="选择咨询单接单人"
                open={props.open}
                onOk={async () => {
                    machineForm.current?.validateFields().then(res => {
                        console.log('res', res)
                        onOkPeople?.(res)
                        // setModalData({ open: false })
                    })
                    // const params = await form.validateFields()
                    // onOkPeople(params)
                    // let endParams = {
                    //     assignTechnologyId: id,  // 指派接单时，技术咨询单id
                    //     assignUserId: 0,        // 指派接单时，被指派对象id
                    //     technologyIdList: []    // 批量接单id列表
                    // }
                    // assignReceiverOrder(endParams).then(({ data }) => {
                    //     message.success('指派成功')
                    //     setModalData({
                    //         open: false
                    //     })
                    // })
                    // 
                }}
                onCancel={() => onCancel()}
            >
                <FormRender ref={machineForm} schema={schema}></FormRender>
            </Modal>
        </>
    )
}