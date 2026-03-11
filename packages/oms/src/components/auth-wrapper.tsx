import React from '@shared/deps/react';
import { getBtnJurisdiction } from '@/utils/common'

interface IProps {
    children: JSX.Element
    permissionId: string
    fillers?: JSX.Element
}
/**
 * 权限组件封装
 */

const AuthWrapper: React.FC<IProps> = (props) => {
    const {permissionId} = props
    return <>
        {
            getBtnJurisdiction(permissionId) ?  props.children : (props.fillers || '')
        }
    </>
}

export default AuthWrapper