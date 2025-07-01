import { SelectProps } from 'antd/lib/select'

export type ADDRESSPROPS = {
    whole: Record<string, string>;
    options: SelectProps['options']
}