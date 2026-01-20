// XRenderTableListWrapper.tsx
import React from 'react';
import OpenTableList from '../../enhancedTableList';

/**
 * xrender 适配器组件
 * 将 xrender 的 schema 转换为 OpenTableList 需要的 props
 */
const XRenderTableListWrapper: React.FC<any> = (props) => {
  const {
    schema,      // xrender 传入的 schema
    value,       // 当前值
    onChange,    // 值变化回调
    disabled,    // 禁用状态
    readOnly,    // 只读状态
    ...restProps // 其他 props
  } = props;

  // 从 schema 中提取配置
  const {
    title,
    description,
    widget,
    props: schemaProps = {}, // schema 中的 props 配置
    items,
    ...restSchema
  } = schema;

  // 合并配置：优先级 schema.props > 直接传入的 props
  const mergedProps = {
    ...restProps,
    ...schemaProps,
  };

  // 处理 xrender 的特殊字段
  const handleChange = (newValue: any[]) => {
    onChange?.(newValue);
  };

  return (
    <div className="xrender-table-list-wrapper">
      <OpenTableList
        value={value}
        onChange={handleChange}
        schema={{
          type: 'array',
          items: items,
        }}
        disabled={disabled}
        readOnly={readOnly}
        {...mergedProps}
      />
    </div>
  );
};

export default XRenderTableListWrapper;