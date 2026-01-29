import {
  Button,
  Form,
  Input,
  InputNumber,
  message,
  Select,
  Table,
  Typography,
  type TableColumnsType,
} from "@shared/deps/antd";
import { PlusCircleOutlined } from "@ant-design/icons";
import { getDictInfo } from "@/utils/common";
// import SearchCode from './search-code'
import { useEffect, useState } from "@shared/deps/react";
import SearchCode from "./components/search-code";
import ImportModal from "@/components/import-modal";
import {
  getMaterialFailData,
  getMaterialImportFileTemplate,
  getMaterialImportSuccessData,
  uploadMaterialImportFile,
} from "@/api/consult/price";
import { InfoCircleOutlined } from "@ant-design/icons";
// import SearchCode from '@/views/consult/consult-order/price/approval/components/search-code'
interface ExpandedDataType {
  commodityCode?: string;
  code?: string;
  consultOrderPriceId?: number;
  consultOrderPriceItemId?: number;
  id?: number;
  modelOrName?: string;
  qty?: number;
  type?: number;
  key?: number;
}

interface IProps {
  // record: any
  form: any;
  // index: number
  // channelId?: number
  fieldName?: string;
  type: string; //view edit
  dict: any;
  onSetImport?: Function;
}
// const dict = await getDictInfo('consult_adjustment_type', undefined, undefined, true)

export type IMaterialItem = {
  commodityCode: string;
  model: string;
  productionCode: string;
  qty: number;
  skuName: string;
  type: number;
  unit: string;
};

export default ({ form, type, fieldName, dict, onSetImport }: IProps) => {
  // useEffect(() => {
  // 	console.log(dict);

  // }, [])
  const TYPE = fieldName || "materialDetailList";
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [errObj, setErrObj] = useState<{ [key: string]: string }>({});
  const onSetModel = (idx: number, item: any) => {
    const obj = form.getFieldValue([TYPE, idx]);
    // 删除会导致index改变，没删除的情况下，orginIndex相同，或者刚进来的时候，obj有数据，才赋值
    if (obj?.orginIndex === item?.orginIndex || (obj && !obj?.orginIndex)) {
      form.setFieldValue([TYPE, idx], {
        ...obj,
        commodityCode: item.commodityCode,
        code: item.productionCode,
        // 增减设备、参考机型，取modal，增减物料，取skuName
        // 增加删减物料： 1 2 ；参考机型： 3 ；增加删减设备： 4 5
        modelOrName: obj?.type < 3 ? item.skuName : item.model,
        unit: item.unit,
        tipMsg: item.tipMsg,
        warningMsg: item.warningMsg,
        signalCode: item.signalCode,
        orginIndex: item?.orginIndex,
      });
      setTimeout(() => {
        item.tipMsg &&
          form.setFields([
            { name: [TYPE, idx, "code"], errors: [item.tipMsg] },
          ]);
      }, 100);
    } else if (obj) {
      // obj有数据，把orginIndex赋值进去，后续即可进行赋值
      form.setFieldValue([TYPE, idx], {
        ...obj,
        orginIndex: item?.orginIndex,
      });
    }
    // setErrObj({
    // 	...errObj,
    // 	[item.productionCode + obj.key]: item.tipMsg
    // })
  };

  const [isImport, setIsImport] = useState<boolean>(false);

  useEffect(() => {
    // 初始化，一开始不要请求数据
    setIsImport(true);
    setTimeout(() => {
      setIsImport(false);
    }, 1000);
  }, []);

  const handleImportItems = (data: IMaterialItem[]) => {
    // 导入的数据不要请求，isImport防止初始请求
    setIsImport(true);
    onSetImport?.(data);
    setShowImportModal(false);
    setTimeout(() => {
      setIsImport(false);
    }, 1000);
  };

  const columns = ({ remove }: any): TableColumnsType<ExpandedDataType> => {
    return type == "edit"
      ? [
          {
            title: "操作",
            render: (_, record, index) => {
              return (
                <>
                  {record.type == 3 ? (
                    "--"
                  ) : (
                    <Typography.Link
                      type="danger"
                      onClick={() => remove?.(index)}
                    >
                      删除
                    </Typography.Link>
                  )}
                </>
              );
            },
          },
          {
            title: "类型",
            dataIndex: "type",
            width: 120,
            render: (_, record, index) => (
              <Form.Item
                name={[index, "type"]}
                initialValue={_}
                rules={[{ required: true, message: "请选择类型" }]}
              >
                <Select
                  placeholder="请选择"
                  options={
                    _ != "3"
                      ? dict?.map?.consult_adjustment_type?.filter(
                          (i: { value: number | string; name: string }) =>
                            i.value != "3"
                        )
                      : dict?.map?.consult_adjustment_type
                  }
                  disabled={_ == 3}
                ></Select>
              </Form.Item>
            ),
          },
          {
            title: "生产用编码",
            width: 260,
            dataIndex: "code",
            render: (_, record, index) => (
              <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                  const isCustomize = getFieldValue(TYPE);
                  return (
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Form.Item
                        name={[index, "code"]}
                        initialValue={isCustomize[index]?.code}
                        style={{ width: "150px" }}
                        validateStatus={
                          errObj[
                            isCustomize[index]?.code + isCustomize[index]?.key
                          ]
                            ? "error"
                            : undefined
                        }
                        help={
                          errObj[
                            isCustomize[index]?.code + isCustomize[index]?.key
                          ] || undefined
                        }
                        rules={[
                          { required: true, message: "请输入生产用编码" },
                          {
                            validator: async (_: any, value: string) => {
                              const reg = /[^a-zA-Z0-9]/g;
                              if (value && reg.test(value)) {
                                throw new Error("请输入英文或数字");
                              }
                              return true;
                            },
                          },
                          {
                            validator: async (_: any, value: string) => {
                              const oneList = [1, 2];
                              const twoList = [4, 5];
                              if (
                                value &&
                                isCustomize[index]?.type &&
                                oneList.includes(
                                  Number(isCustomize[index]?.type)
                                )
                              ) {
                                if (!/^[\d]/.test(value?.charAt(0))) {
                                  throw new Error("请输入物料");
                                }
                              }
                              if (
                                value &&
                                isCustomize[index]?.type &&
                                twoList.includes(
                                  Number(isCustomize[index]?.type)
                                )
                              ) {
                                if (!/^[A-Za-z]/.test(value?.charAt(0))) {
                                  throw new Error("请输入设备");
                                }
                              }
                              if (isCustomize[index]?.tipMsg) {
                                throw new Error(isCustomize[index]?.tipMsg);
                              }
                              return true;
                            },
                          },
                          {
                            validator: async (_: any, value: string) => {
                              const itemList = form
                                .getFieldValue(TYPE)
                                .filter((i: any, idx: number) => {
                                  return i.code == value && idx != index;
                                });
                              const isRemplicate = itemList.length > 0;
                              if (value && isRemplicate) {
                                throw new Error("生产用编码存在重复");
                              }
                            },
                          },
                        ]}
                      >
                        <SearchCode
                          isImport={isImport}
                          index={index}
                          typeee={isCustomize[index]?.type}
                          nowCode={isCustomize[index]?.code}
                          onSetModel={(res: object) => onSetModel(index, res)}
                        />
                      </Form.Item>
                      {isCustomize[index]?.warningMsg && (
                        <>
                          <InfoCircleOutlined
                            style={{ color: "#F1761C", margin: "0 8px" }}
                          />
                          <span style={{ color: "#F1761C" }}>
                            {isCustomize[index]?.warningMsg}
                          </span>
                        </>
                      )}
                    </div>
                  );
                }}
              </Form.Item>
            ),
          },
          {
            title: "型号/名称",
            dataIndex: "modelOrName",
            render: (_, red, index) => (
              <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                  const list = getFieldValue(TYPE);
                  return list[index]?.modelOrName || "--";
                }}
              </Form.Item>
            ),
          },
          {
            title: "商品编码(顶层码)",
            width: 150,
            dataIndex: "commodityCode",
            render: (_, record, index) => (
              <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                  const list = getFieldValue(TYPE);
                  return list[index]?.commodityCode || "--";
                }}
              </Form.Item>
            ),
          },
          {
            title: "单位",
            dataIndex: "unit",
            render: (_, record, index) => (
              <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                  const isCustomize = getFieldValue(TYPE);
                  return (
                    <Form.Item shouldUpdate>
                      {({ getFieldValue }) => {
                        const list = getFieldValue(TYPE);
                        return list[index]?.unit || "--";
                      }}
                    </Form.Item>
                  );
                }}
              </Form.Item>
            ),
          },
          {
            title: "数量",
            dataIndex: "qty",
            render: (_, record, index) => (
              <Form.Item
                name={[index, "qty"]}
                rules={[{ required: true, message: "请输入数量" }]}
                initialValue={_}
              >
                <InputNumber
                  // disabled={record.type == 3}
                  // min={1}
                  // max={99999}
                  // controls={false}
                  // precision={0}
                  // placeholder="请输入"
                  min={0.01}
                  max={99999.99}
                  controls={false}
                  precision={2}
                  placeholder="请输入"
                />
              </Form.Item>
            ),
          },
        ]
      : [
          {
            title: "操作",
            render: (_, record, index) => "--",
          },
          {
            title: "类型",
            dataIndex: "type",
            width: 120,
            render: (_, record, index) =>
              dict.find((i: any) => i.value == _)?.label,
          },
          {
            title: "生产用编码",
            width: 150,
            dataIndex: "code",
            render: (_, record, index) => _ || "--",
          },

          {
            title: "型号/名称",
            dataIndex: "modelOrName",
          },
          {
            title: "商品编码(顶层码)",
            width: 150,
            dataIndex: "commodityCode",
            render: (_, record, index) => _ || "--",
          },
          {
            title: "单位",
            dataIndex: "unit",
            render: (_, record, index) => _ || "--",
          },
          {
            title: "数量",
            dataIndex: "qty",
          },
        ];
  };

  return (
    <Form.List name={TYPE}>
      {(fields, { add, remove }) => {
        const fieldsData: ExpandedDataType[] | undefined =
          form.getFieldValue(TYPE);
        return (
          <>
            <div>
              <Table
                rowKey={(record: ExpandedDataType) =>
                  `${record.key}+${record.modelOrName}+${record.type}+${record.qty}`
                }
                columns={columns({ remove: remove })}
                dataSource={fieldsData}
                pagination={false}
              />
              {type == "edit" && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "0.5px dashed #d9d7e4",
                    color: "#ecebf0",
                    borderRadius: '0 0 8px 8px'
                  }}
                >
                  <Button
                    type="link"
                    icon={<PlusCircleOutlined />}
                    // block
                    onClick={() =>
                      fieldsData && fieldsData?.length > 99
                        ? message.error("加减物料明细最多100行，新增失败")
                        : add({ key: Math.random() })
                    }
                  >
                    添加
                  </Button>
                  <Button type="link" onClick={() => setShowImportModal(true)}>
                    导入
                  </Button>
                </div>
              )}
              {showImportModal && (
                <ImportModal
                  visible={showImportModal}
                  title={"核价物料明细"}
                  hasTip={true}
                  template={{
                    api: getMaterialImportFileTemplate,
                    name: "技术咨询-核价物料明细-导入模板",
                  }}
                  columns={[]}
                  uploadConfig={{
                    accept: ".xlsx",
                    postName: "file",
                    max: 1,
                    importFile: uploadMaterialImportFile,
                  }}
                  handleFile={getMaterialImportSuccessData}
                  getSuccessData={(data) => handleImportItems(data)}
                  downloadFailedFile={getMaterialFailData}
                  onClose={() => setShowImportModal(false)}
                  maxSize={100}
                  downloadFailedFileName={
                    "技术咨询-核价物料明细-导入失败原因说明"
                  }
                />
              )}
            </div>
          </>
        );
      }}
    </Form.List>
  );
};
