import Detail2 from '@/views/consult/technical/other-technology/detail'
import Detail3 from '@/views/consult/consult-order/futures/detail'
export default ({ type, id, open, onClose, process }: { type?: number; id?: number; open: boolean; onClose: any; process?: string}) => {
    
    return type == 3 && id ? <Detail2
    otherDrawer={{
            open: open,
        width: 1000,
        type: 1,
        state: {
            id: id,
            showType: 'see',
            processInstanceId: process,
        },
        footer: void 0
        }}
        setOtherDrawer={onClose} state={{
            processInstanceId: process,
        id: id,
        showType: 'see',
    }} 
    /> : <Detail3
            drawerConfig={{
                open: open,
                width: 1000,
                type: 1,
                state: {
                    id: id || 0,
                    processInstanceId: process,
                    showType: 'see',
                },
                footer: void 0
            }}
            setDrawerConfig={onClose}
            state={{
                id: id || 0,
                processInstanceId: process,
                showType: 'see',
            }}
    />
} 