import { ACP, ParamsProps } from "@/components/approval/interface"
import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { FormInstance } from "@shared/deps/antd"
import { IResponseData } from '../../../login/interface'
import { SetState } from '@shared/deps/ahooks'
import { MyDrawerProps } from "./children"

export interface ITechnologySubmit {
    onParamsHandler: (() => Promise<ParamsProps>) | undefined
    baseData?: any
    checkEditPermission: Record<string, Record<string, {
		check: boolean;
		edit?: boolean;
		name?: string;
	}>>
    state?: {
		id: number | string
		processInstanceId?: string
	}
    replyForm: React.RefObject<FormRenderInstance>
    opptyData?: any
    commerceReplyForm: React.RefObject<FormRenderInstance>
    setSubmitLoading: {
        readonly on: () => void;
        readonly off: () => void;
        readonly toggle: () => void;
    }
    consultApprove(data: object): Promise<IResponseData<any>>
    setOtherDrawer?: SetState<MyDrawerProps>
    getPageList?: Function
    onSetApprovalState?: SetState<Partial<ACP>>
}