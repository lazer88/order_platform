
import { submitLongTermMaterial } from '@/api/produce-center/customized'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance, Schema } from "@/components/form-render"
import TitleBar from '@/components/title-bar'
import { useBoolean } from '@/hooks'
import { useMemoizedFn } from 'ahooks'
import { SetState } from 'ahooks/lib/useSetState'
import { message } from 'antd'
import React, { useEffect, useRef } from 'react'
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
    useEffect(() => {
        if (!openData.open) {
            form?.current?.resetFields()
        }
    }, [openData.open])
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
                    label: '长线物料'
                }
            },
            noticeFile: {
                title: '长线物料',
                widget: 'uploadBlock',
                props: {
                    maxNum: 1,
                    singleMaxSize: 300,
                    upName: '选择文件',
                    accept: '.xlsx,.xls,.doc,.docx,.ppt,.pptx,.pdf,.zip,.rar'
                }
            }
        }
    }
    const submit = useMemoizedFn(() => {
        console.log('提交');
        form?.current?.validateFields().then(async res => {
            console.log(res);
            try {
                setLoading.on()
                let result = await submitLongTermMaterial({
                    orderProductionTaskId: openData?.id,
                    longTermMaterialFile: {
                        name: res?.noticeFile?.[0]?.name,
                        ossUrl: res?.noticeFile?.[0]?.src,
                        size: res?.noticeFile?.[0]?.size,
                    }
                })
                setLoading.off()
                message.success('长线物料文件上传成功')
                setOpenData({ open: false })
                updataPage()
            } catch (error) {
                setLoading.off()

            }


        })

    })
    return (
        <div>
            <Drawer title="长线物料" okButtonProps={{ loading: loading }} onOk={submit} open={openData.open} onClose={e => setOpenData({ open: false })}>
                <FormRender ref={form} schema={schema}></FormRender>
            </Drawer>
        </div>
    )
}
