import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { Button, Modal } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import ChooseModal from '../choose-modal';

interface ChooseModalAdapterProps {
  // 继承 ChooseModal 的 props
  title: string;
  schemaList?: any;
  searchObj?: any;
  disabledIds?: string[];
  columns: any[];
  getList: Function;
  type: 'radio' | 'checkbox';
  loading?: boolean;
  
  // 新增 props
  onImport?: (data: any[]) => void;
  buttonText?: string;
  buttonType?: 'default' | 'primary' | 'dashed' | 'link';
  buttonIcon?: React.ReactNode;
  transformData?: (selectedData: any) => any[]; // 数据转换函数
}

export interface ChooseModalAdapterRef {
  open: () => void;
  close: () => void;
}

const ChooseModalAdapter = forwardRef<ChooseModalAdapterRef, ChooseModalAdapterProps>(
  (props, ref) => {
    const {
      onImport,
      buttonText = '选择项目导入',
      buttonType = 'dashed',
      buttonIcon = <UploadOutlined />,
      transformData,
      ...chooseModalProps
    } = props;
    
    const [visible, setVisible] = useState(false);
    
    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      open: () => setVisible(true),
      close: () => setVisible(false),
    }));
    
    // 处理选择完成
    const handleSubmit = (selectedData: any) => {
      if (!onImport) return;
      
      let dataToImport = [];
      
      // 数据转换
      if (transformData) {
        dataToImport = transformData(selectedData);
      } else {
        // 默认转换逻辑
        if (Array.isArray(selectedData)) {
          dataToImport = selectedData;
        } else {
          dataToImport = [selectedData];
        }
      }
      
      onImport(dataToImport);
      setVisible(false);
    };
    
    return (
      <>
        <Button
          type={buttonType}
          icon={buttonIcon}
          onClick={() => setVisible(true)}
        >
          {buttonText}
        </Button>
        
        <ChooseModal
          visible={visible}
          {...chooseModalProps}
          onSubmit={handleSubmit}
          onClose={() => setVisible(false)}
        />
      </>
    );
  }
);

export default ChooseModalAdapter;