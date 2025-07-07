import React from 'react'
import Drawer from '@/components/drawer'
import { useBoolean } from '@/hooks'
import { SetState } from 'ahooks/lib/useSetState'
import Technology from '../../detail/technology'
type Props = {
    openData: { id: number, open: boolean }
    setOpenData: SetState<{
        open: boolean;
        id: number;
    }>
}
export default function index(props: Props) {
    let { openData, setOpenData } = props
    // const [loading, setLoading] = useBoolean(false)

    return (
        <div>
            <Drawer title="技术要求" okButtonProps={{ show: false }} open={openData.open} onClose={e => setOpenData({ open: false })}>
                {openData.open ? <Technology id={openData?.id} /> : <></>}
            </Drawer>
        </div>
    )
}
