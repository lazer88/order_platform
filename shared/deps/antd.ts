export type { TableColumnsType } from 'antd'
import Column from 'antd/es/table/Column'
import ColumnGroup from 'antd/es/table/ColumnGroup'

// 3. 导出 Ant Design 相关类型
export type { ColumnsType, ColumnType, ColumnGroupType } from 'antd/lib/table'; // 直接导出类型
export type { TableProps } from 'antd/es/table';   // 建议使用 es 模块
export type { RangePickerProps } from 'antd/lib/date-picker'
export type { Rule } from 'antd/lib/form'
export type { TooltipPlacement } from 'antd/lib/tooltip'
export type { TreeSelectProps } from 'antd/lib/tree-select'
export type { TableRowSelection, SortOrder, ColumnTitle } from 'antd/lib/table/interface'
export type { SelectProps, BaseOptionType } from 'antd/lib/select'
export type { FormInstance } from 'antd/lib/form'
export type { BaseType } from 'antd/lib/typography/Base'
export type { DataNode, DirectoryTreeProps, TreeProps } from 'antd/lib/tree'
export type { MenuItemType } from 'antd/lib/menu/interface'
export type { SwitchProps } from 'antd/lib/switch' 
export type { NamePath } from "antd/lib/form/interface";
export type { ButtonProps } from 'antd/es/button'
export type { CheckboxOptionType } from 'antd/es/checkbox/Group'
export type { AnyObject } from 'antd/es/_util/type'
export type { ItemType } from 'antd/es/menu/interface'
export type { DefaultOptionType } from 'antd/es/select'
export type { TooltipRef } from 'antd/es/tooltip'

export * from 'antd';