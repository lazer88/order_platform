import { Switch } from '@shared/deps/antd'
import { SwitchProps } from 'antd/lib/switch'

export default (props: SwitchProps) => {
    return <Switch
        {...props}
        checkedChildren={props.checkedChildren || '已开启'}
        unCheckedChildren={props.unCheckedChildren || '已关闭'}
    />
}
