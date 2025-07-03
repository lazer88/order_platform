import { Switch } from '@shared/deps/antd'
import type { SwitchProps } from '@shared/deps/antd' 
export default (props: SwitchProps) => {
    return <Switch
        {...props}
        checkedChildren={props.checkedChildren || '已开启'}
        unCheckedChildren={props.unCheckedChildren || '已关闭'}
    />
}
