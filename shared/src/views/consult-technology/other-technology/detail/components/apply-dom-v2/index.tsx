import { IReplyType, ITechnologyReply } from "../../../../product-selection/interface"
import TitleBar from "@/components/title-bar"
import { FormDetail } from "../../../../product-selection/components/form-detail"
import { applyDomV2Columns, applyDomV2Schema, otherApplyDomV2Schema } from './config'
import FormRender, { FormInstance as FormRenderInstance } from "@/components/form-render"
import { checkTechReply } from "../../../../product-selection/config"
import { useEffect } from "@shared/deps/react"

interface IProps {
    // openType: "check" | "approve" | "receive"
    //see 是查看，receive 是接单， approve 是审批
    showType?: string
    technologyReply?: ITechnologyReply
    checkEditPermission: Record<string, Record<string, {
        check: boolean;
        edit?: boolean;
        name?: string;
    }>>
    // 答复类型 1是商经部 2是商技部 3是商经部最终答复销售公司
    // replyType: 1 | 2 | 3
    replyType: IReplyType
    handleReply: React.RefObject<FormRenderInstance>
    isAllDisabled?: boolean
    otherHandleReply?: React.RefObject<FormRenderInstance>
    setOtherSJBOpen: React.Dispatch<React.SetStateAction<boolean>>
    setSJBOpen?: React.Dispatch<React.SetStateAction<boolean>>
    onVariablesMapChange?: ((values: Record<string, any> | undefined) => void) | undefined
}

export default function Index(props: IProps) {
    const {
        showType,
        technologyReply,
        checkEditPermission,
        replyType,
        handleReply,
        isAllDisabled,
        otherHandleReply,
        setOtherSJBOpen,
        setSJBOpen,
        onVariablesMapChange
    } = props
    const titleNameList = {
        1: '商经部处理',
        2: '商技部答复',
        3: '商经部最终答复销售公司',
        4: '商经部其他科室答复'
    }
    // const titleName = replyType === 1 ? '商经部答复' : '商技部答复'
    const titleName = titleNameList[replyType]

    const handleReplywatch = {
        needTechReply: async (e: Array<number>) => {
            // 显示商经部其他科室答复
            if(e?.includes?.(2)){
                setOtherSJBOpen && setOtherSJBOpen?.(true)
            }else{
                setOtherSJBOpen && setOtherSJBOpen?.(false)
            }
            if(e?.includes?.(1)){
                setSJBOpen && setSJBOpen?.(true)
            }else{
                setSJBOpen && setSJBOpen?.(false)
            }
            
            onVariablesMapChange && onVariablesMapChange?.({
                replyOption: e?.map((v: number) => v + 1)?.join(',')
            })
        }
    }

    const otherHandleReplywatch = {

    }

    useEffect(() => {
        console.log(showType, 'showType');
        
    }, [showType])

    return <>
        <TitleBar label={titleName} ></TitleBar>
        {/* 查看 */}
        {
            showType !== 'approve' ?
                // 
                technologyReply?.id && <div>
                    <FormDetail
                        labelStyle={{
                            fontWeight: 'bold',
                            width: '160px'
                        }}
                        columns={applyDomV2Columns(checkEditPermission.deliveryReply, replyType)}
                        datas={technologyReply}></FormDetail>
                </div>
            : <>
                {
                    replyType === 1 && <FormRender
                        widgets={{ TitleBar }}
                        ref={handleReply}
                        schema={applyDomV2Schema(checkEditPermission, 'deliveryReply', isAllDisabled)}
                        watch={handleReplywatch}
                    ></FormRender>
                }
                {
                    replyType === 4 && <FormRender
                        widgets={{ TitleBar }}
                        ref={otherHandleReply}
                        schema={otherApplyDomV2Schema(checkEditPermission, 'deliveryReply', isAllDisabled)}
                        watch={otherHandleReplywatch}
                    ></FormRender>
                }
            </>
        }
    </>
}