import Detail3 from '@/views/consult/technical/product-selection'
// import Detail4 from '@/views/consult/consult-order/futures/approval'
import Detail4 from '@shared/src/views/consult/consult-order/futures/approval'
import { useSetState } from 'ahooks';
import { useEffect } from 'react';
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
    }, [])

    return id && drawerConfig.open ? type == 3 ?
        <Detail3
            projectOpen={{ open: true, detailId: { id: id, consultType: 1, processInstanceId: process }, type: 'check' }}
            setProjectOpen={onClose}
            onReset={() => { }}
            source='price'
        /> :
        <Detail4
            drawerConfig={drawerConfig}
            setDrawerConfig={onClose}
            state={drawerConfig.state}
            getPageList={() => { }}
            source='price'
        /> :
        <></>
} 