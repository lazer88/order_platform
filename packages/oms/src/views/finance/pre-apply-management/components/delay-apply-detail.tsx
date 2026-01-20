import { getDelayDetail } from "@/api/finance/forecast/delay-apply"
import DrawerView from "@/components/drawer-view"
import FormRender from "@/components/form-render"
import { useEffect } from "@shared/deps/react"
import { optionView } from "@shared/src/views/consult-hvac/config"
import { delayApplySchema } from "@shared/src/views/pre-apply/config"
type Props = {
    id: number;
    onClose: () => void;
    open: boolean
}
export default (({ id, onClose, open }: Props) => {

    const schema = 
    useEffect(() => {
        getDelayDetail(id).then(res => {

        })
    }, [id])
    return (
        <DrawerView width={1200} open={open} title='延期申请单' onClose={onClose}>

            <FormRender
                schema={delayApplySchema}
                widgets={{optionView}}
            />
        </DrawerView>
    )
})