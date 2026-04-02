import { Modal, Button, Form } from "@shared/deps/antd";
import React, { MouseEventHandler } from "@shared/deps/react";
import { ExclamationCircleTwoTone } from "@ant-design/icons";
import type { ButtonProps } from "@shared/deps/antd";
import modules from "./confirm-modal.module.scss";

interface iButtonType extends ButtonProps {
  showLoading?: boolean;
  btnText: string;
  key?: string | number;
}

export type ConfirmProps = {
  title: string | JSX.Element;
  type?: "text" | "table" | "form";
  description?: string | JSX.Element;
  warningMsg?: string | JSX.Element; //警示性文字
  visible: boolean;
  num?: number;
  loading?: boolean;
  onCancel?: () => void;
  onConfirm?: Function;
  footer?: JSX.Element[] | iButtonType[];
  content?: JSX.Element | string;
  errList?: JSX.Element;
  width?: number;
  tableContent?: JSX.Element;
  extra?: string;
  formConfig?: any;
  centered?: boolean;
};
const ConfirmModal: React.FC<ConfirmProps> = (props) => {
  const {
		title,
		description,
		loading,
		visible,
		num,
		footer,
		warningMsg,
		onCancel,
		onConfirm,
		content,
		type,
		width,
		extra,
		tableContent,
		errList,
		formConfig,
		centered = false
  } = props
  const { useForm } = Form;
  const [form] = useForm();

  const formConfirm: any = (fn: MouseEventHandler<HTMLElement>) => {
    form.validateFields().then((values) => {
      fn?.(values);
    });
  };
  const defaultFooter = [
    <Button
      key="back"
      type="primary"
      ghost
      onClick={() => onCancel && onCancel()}
    >
      取消
    </Button>,
    <Button
      key="submit"
      type="primary"
      loading={loading}
      onClick={() => (type == "form" ? formConfirm(onConfirm) : onConfirm?.())}
    >
      确认
    </Button>,
  ];

  const formatFooter =
    footer && React.isValidElement(footer[0]) ? (
      footer
    ) : (
      <>
        {footer &&
          (footer as iButtonType[]).map((o) => (
            <Button
              {...o}
              loading={o.showLoading ? loading : undefined}
              onClick={type == "form" ? formConfirm(o.onClick) : o.onClick}
            >
              {o.btnText}
            </Button>
          ))}
      </>
    );

  return (
    <Modal
      centered={centered}
      destroyOnHidden
      closable
      title={title}
      open={visible}
      onCancel={onCancel}
      footer={footer ? formatFooter : defaultFooter}
      width={width}
    >
      <div className={modules["confirm-modal__box"]}>
        {num ? (
          <div
            style={{
              textAlign: "right",
              fontSize: 13,
            }}
          >
            已选择 <b style={{ color: "#503fa6" }}>{num} </b>项
          </div>
        ) : (
          ""
        )}
        <div className={modules["confirm-modal__description"]}>
          {description}
        </div>
        {content ? <div>{content}</div> : <></>}
        {warningMsg ? (
          <div className={modules["confirm-modal__msg"]}>
            <ExclamationCircleTwoTone
              className={modules["confirm-modal__icon"]}
              twoToneColor="#FF5F67"
            />
            {warningMsg}
            <span style={{ color: "#333" }}>{extra}</span>
          </div>
        ) : (
          ""
        )}
        {errList ? <div>{errList}</div> : <></>}
        {type == "table" && tableContent ? tableContent : null}
        {type == "form" && (
          <Form
            form={form}
            labelCol={{ span: formConfig.span || 10 }}
            initialValues={formConfig.initialValues}
            layout="horizontal"
          >
            {formConfig.content}
          </Form>
        )}
      </div>
    </Modal>
  );
};

export default ConfirmModal;
