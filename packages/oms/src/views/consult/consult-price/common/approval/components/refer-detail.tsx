import Detail3 from '@/views/consult/technical/product-selection'
// import Detail4 from '@/views/consult/consult-order/futures/approval'
import Detail4 from '@shared/src/views/consult/consult-order/futures/approval'
import { useSetState } from 'ahooks';
import { useEffect } from 'react';
import { getReferDetailPermission } from '@/api/consult/price';
import { message } from 'antd';
export default ({ type, id, open, onClose, process }: { type?: number; id?: number; open: boolean; onClose: any; process: string }) => {
    const [drawerConfig, setDrawerConfig] = useSetState<any>({
        type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
        state: { id: 0, showType: 'see', consultType: 0 },
        title: '查看咨询单',
        open: false,
        loading: false,
        width: 1200
    })
    useEffect(() => {
        getReferDetailPermission({ consultId: id, sourceType: type }).then(res => {
            if (res.data) {
                setDrawerConfig({
                    open: open,
                    width: 1200,
                    type: 2,
                    state: {
                        id: id,
                        showType: 'see',
                        consultType: type,
                        processInstanceId: process,
                    },
                    footer: void 0
                })
            } else {
                message.error('无查看该咨询单权限')
                onClose()
            }
        })
    }, [])

    return id && drawerConfig.open ? type == 3 ?
        <Detail3
            projectOpen={{ open: true, detailId: { id: id, consultType: 1, processInstanceId: process }, type: 'check' }}
            setProjectOpen={onClose}
            onReset={() => { }}
        /> :
        <Detail4
            drawerConfig={drawerConfig}
            setDrawerConfig={onClose}
            state={drawerConfig.state}
            getPageList={() => { }}
        /> :
        <></>
} 