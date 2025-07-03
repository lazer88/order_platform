import { SelectProps } from '@shared/deps/antd'

export type ADDRESSPROPS = {
    whole: Record<string, string>;
    options: SelectProps['options']
}