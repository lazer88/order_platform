export type { TableColumnsType } from 'antd'
// 3. 导出 Ant Design 相关类型
export type { ColumnsType, ColumnType } from 'antd/lib/table'; // 直接导出类型
export type { TableProps } from 'antd/es/table';   // 建议使用 es 模块
export type { RangePickerProps } from 'antd/lib/date-picker'
export type { Rule } from 'antd/lib/form'
export type { TooltipPlacement } from 'antd/lib/tooltip'
export type { TreeSelectProps } from 'antd/lib/tree-select'

export type { SelectProps, BaseOptionType } from 'antd/lib/select'
export type { FormInstance } from 'antd/lib/form'
export type { BaseType } from 'antd/lib/typography/Base'

export * from 'antd';