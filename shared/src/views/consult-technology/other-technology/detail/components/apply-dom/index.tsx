import TitleBar from "@/components/title-bar"
// import { FormDetail } from "@/views/auth-management/common-components/form-detail"
import FormRender, { FormInstance } from "@/components/form-render"
import { answerColumns, consultColumns, replySchema } from "../../config"
import { IOpptyPermissionKeyRes, isReplySchema, remarkReplyText, remarkText, techReplySchema } from "@shared/src/views/consult-technology/product-selection/config"
import { useEffect, useMemo, useState } from "@shared/deps/react"
import { message } from "@shared/deps/antd"
import { FormDetail } from "@shared/src/views/consult-technology/product-selection/components/form-detail"
import modules from '../../index.module.scss'

interface IProps {
    showType?: string //showType =see 是查看，receive是接单， approval 是审批
    replyForm: React.RefObject<FormInstance>
    permissionKey: IOpptyPermissionKeyRes
    technologyReply?: {
        technologyReply?: string
        file?: string
        needTechReply?: number
        replyContent?: string
    }
    // 答复类型 1是商经部 2是商技部
    replyType: 1 | 2 | 3
    isAllDisabled?: boolean
    isReplyForm: React.RefObject<FormInstance>
    techReplyForm: React.RefObject<FormInstance>
    checkEditPermission: Record<string, Record<string, {
        check: boolean;
        edit?: boolean;
        name?: string;
    }>>
    setSJBOpen?: React.Dispatch<React.SetStateAction<boolean>>
    needTechReplyCanChange?: boolean
}

export default function Index(props: IProps) {
    const {
        showType,
        replyForm,
        permissionKey,
        technologyReply,
        replyType,
        isReplyForm,
        techReplyForm,
        isAllDisabled,
        checkEditPermission,
        setSJBOpen,
        needTechReplyCanChange = true
    } = props
    const titleNameList = {
        1: '商经部处理',
        2: '商技部答复',
        3: '商经部最终答复销售公司'
    }
    // const titleName = replyType === 1 ? '商经部答复' : '商技部答复'
    const titleName = titleNameList[replyType]
    const [isShowReply, setIsShowReply] = useState(true)

    const isReplywatch = {
        needTechReply: async (e: number) => {
            replyForm?.current?.setErrorFields([
                { name: 'replyContent', error: [] },
                { name: 'file', error: [] }
            ])
            if (e === 1) {
                setIsShowReply(true)
                setSJBOpen && setSJBOpen(true)
            } else {
                
                // let hasValue = false
                // const value = await techReplyForm?.current?.getValues()
                // for (let i in value) {
                //     if (value?.[i]) {
                //         hasValue = true
                //     }
                // }
                // 有商技部数据不可切换
                if (needTechReplyCanChange) {
                    setSJBOpen && setSJBOpen(false)
                    setIsShowReply(false)
                } else {
                    message.error('商技部已录入答复内容')
                    isReplyForm.current?.setValueByPath('needTechReply', 1)
                }

            }
        }
    }

    useEffect(() => {
        // 不需要商技部答复是否才隐藏，为空和1都要展示
        if(technologyReply?.needTechReply === 0){
            setIsShowReply(false)
        }else{
            setIsShowReply(true)
        }
    }, [technologyReply?.needTechReply])

     // 第三个节点且有最终答复 或 不是第三个节点
    const isThird = (replyType === 3 && !technologyReply?.replyContent) || (replyType !== 3)

    return <>
        {showType == 'approve' && 
            <>
                <TitleBar label={titleName}></TitleBar>
                {
                    replyType === 1 && <div style={{ position: 'relative', padding: '0 20px' }}>
                        <FormRender
                            ref={isReplyForm}
                            schema={isReplySchema(checkEditPermission, 'deliveryReply')}
                            watch={isReplywatch}
                        ></FormRender>
                        {
                            checkEditPermission?.deliveryReply?.needTechReply.check && <div style={{ position: 'absolute', top: '8px', left: '250px' }}>需要商技部回复则答复内容为非必填信息，商经部说明为必填信息</div>
                        }
                    </div>
                }
                {
                    replyType === 1 && isShowReply && <div className={modules['card']}>
                        <FormRender
                            widgets={{ remarkText }}
                            ref={techReplyForm}
                            schema={techReplySchema(checkEditPermission, 'deliveryReply', isAllDisabled, true)}
                        ></FormRender>
                    </div>
                }
                {
                    replyType !== 1 && <div className={modules['card']}>
                        <FormRender
                            ref={replyForm}
                            schema={replySchema(permissionKey, replyType, isAllDisabled, )}
                        ></FormRender>
                    </div>
                }
                
                
            </>
        }
        {showType !== 'approve' && technologyReply &&
            <>
                <TitleBar label={titleName}></TitleBar>
                <FormDetail columns={answerColumns(permissionKey, replyType)} datas={technologyReply} />
            </>
        }
    </>
}