
import { maintainUploadFile } from '@/api/produce-center/produce-plan'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance, Schema } from "@/components/form-render"
import TitleBar from '@/components/title-bar'
import { useBoolean } from '@/hooks'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import { message } from "@shared/deps/antd"
import React, { useEffect, useRef } from '@shared/deps/react'
type Props = {
    updataPage: () => void
    openData: { id: number, open: boolean }
    setOpenData: SetState<{
        open: boolean;
        id: number;
    }>
}
export default function index(props: Props) {
    let { openData, setOpenData, updataPage } = props
    const [loading, setLoading] = useBoolean(false)
    const form = useRef<FormInstance>(null)
    let schema: Schema = {
        type: 'object',
        column: 1,
        labelCol: 4,
        fieldCol: 20,
        displayType: 'row',
        properties: {
            title: {
                widget: 'titleBar',
                props: {
                    label: '返包通知单'
                }
            },
            noticeFile: {
                title: '返包通知',
                widget: 'uploadBlock',
                rules: [{ required: true, message: '请上传返包通知' }],
                props: {
                    maxNum: 1,
                    singleMaxSize: 300,
                    upName: '选择文件',
                    accept: '.xlsx,.xls,.doc,.docx,.ppt,.pptx,.pdf,.zip,.rar'
                }
            }
        }
    }
    useEffect(() => {
        if (!openData.open) {
            form?.current?.resetFields()
        }
    }, [openData.open])
    const submit = useMemoizedFn(() => {
        console.log('提交');
        form?.current?.validateFields().then(async res => {
            console.log(res);
            try {
                setLoading.on()
                let result = await maintainUploadFile({
                    id: openData?.id, noticeFile: {
                        name: res?.noticeFile?.[0]?.name,
                        ossUrl: res?.noticeFile?.[0]?.src,
                        size: res?.noticeFile?.[0]?.size,
                    }
                })
                setLoading.off()
                message.success('返包通知文件上传成功')
                setOpenData({ open: false })
                updataPage()
            } catch (error) {
                setLoading.off()

            }


        })

    })
    return (
        <div>
            <Drawer title="返包维护" open={openData.open} okButtonProps={{ loading: loading }} onOk={submit} onClose={e => setOpenData({ open: false })}>
                <FormRender ref={form} schema={schema}></FormRender>
            </Drawer>
        </div>
    )
}
