import { Select,Form } from "@shared/deps/antd";
import { useForm } from "@shared/deps/form-render";
import { useMemo } from "@shared/deps/react";
 interface ClauseSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  rowIndex: number;
     options: {label:string, value: string}[];
     disabled?: boolean;
     tableData?: {termType: string}[]
}
const ClauseSelect: React.FC<ClauseSelectProps> = (props) => {
  const { value, onChange, rowIndex, options, disabled, tableData } = props;
  // 获取表格所有数据
  
  // 计算已被选中的值（排除当前行）
  const selectedValues = useMemo(() => {
    return tableData?.filter((_, index) => index !== rowIndex) // 排除当前行
      .map(item => item.termType)
      .filter(Boolean); // 过滤掉空值
  }, [tableData, rowIndex]);
  
  // 过滤可用选项：未被其他行选中 + 当前行已选的（为了显示当前值）
  const availableOptions = useMemo(() => {
      return options.map(option => ({
          ...option,
          disabled: selectedValues?.includes(option.value) &&
        option.value !== value // 当前行已选的要保留
    })
    );
  }, [options, selectedValues, value]);
  
  return (
    <Select
          value={value}
        //   style={{width: 180}}
      onChange={onChange}
      options={availableOptions}
          disabled={disabled}
          allowClear
      placeholder="请选择条款"
    />
  );
};
export default ClauseSelect