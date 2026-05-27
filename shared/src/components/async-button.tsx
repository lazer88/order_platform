import React, { useState, useRef, useEffect } from 'react';
import { Button, ButtonProps } from 'antd';

export interface AsyncButtonProps extends Omit<ButtonProps, 'onClick' | 'loading'> {
  /**
   * 点击事件处理函数，需要返回 Promise
   * 当 Promise 状态变更后自动更新 loading 状态
   */
  onClick?: (event: React.MouseEvent<HTMLElement>) => Promise<void> | void;
}

/**
 * 自动处理 loading 状态的按钮组件
 *
 * 使用示例：
 * <AsyncButton
 *   type="primary"
 *   onClick={async () => {
 *     await fetchData();
 *   }}
 * >
 *   提交
 * </AsyncButton>
 */
const AsyncButton: React.FC<AsyncButtonProps> = (props) => {
  const { onClick, children, ...restProps } = props;
  const [innerLoading, setInnerLoading] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    // 组件卸载时标记为已卸载
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleClick = async (e: React.MouseEvent<HTMLElement>) => {
    if (!onClick) return;

    try {
      // 设置 loading 状态
      setInnerLoading(true);
      // 执行点击事件
      const result = onClick(e);

      // 如果是 Promise 则等待完成
      if (result && typeof result.then === 'function') {
        await result;
      }
    } catch {
      // 吞掉 onClick 的错误，防止 unhandled rejection
      // （onClick 的错误应该由调用方处理）
    } finally {
      // 安全地更新状态（避免组件卸载后更新）
      if (isMountedRef.current) {
        setInnerLoading(false);
      }
    }
  };

  return (
    <Button
      {...restProps}
      loading={innerLoading}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
};

export default AsyncButton;
