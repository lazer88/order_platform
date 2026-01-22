import { getDelayDetail } from "@/api/finance/forecast/delay-apply"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance } from "@/components/form-render"
import dayjs from "@shared/deps/dayjs"
import { useEffect, useRef, useState } from "@shared/deps/react"
import { optionView } from "@shared/src/views/consult-hvac/config"
import { delayApplySchema } from "@shared/src/views/pre-apply/config"
type Props = {
    id: number;
    onClose: () => void;
    open: boolean
}
export default (({ id, onClose, open }: Props) => {
    const formRef = useRef<FormInstance>(null)
    useEffect(() => {
        getDelayDetail(id).then(res => {
            formRef.current?.setValues({
                ...res.data,
                endTimeBeforeExtension: res.data.endTimeBeforeExtension? dayjs(res.data.endTimeBeforeExtension).format('YYYY-MM-DD hh:mm:ss'): '--',
                applicationTime: res.data.applicationTime? dayjs(res.data.applicationTime).format('YYYY-MM-DD hh:mm:ss'): '--'
            })
        })
    }, [id])
    return (
        <DrawerView width={1200} open={open} title='延期申请单' onClose={onClose}>
            <FormRender
                ref={formRef}
                schema={delayApplySchema}
                widgets={{optionView}}
            />
        </DrawerView>
    )
})