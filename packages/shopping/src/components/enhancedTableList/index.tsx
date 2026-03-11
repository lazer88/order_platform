// OpenTableList.tsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Table, Button, Space, Modal, Input, Select, Typography, Form,InputNumber } from '@shared/deps/antd';
import { DeleteOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import type { TableColumnsType } from 'antd';
import { TableRowSelection } from 'antd/lib/table/interface'
import HeaderForm from '../header-form';
import useConfirmModal from '@/hooks/use-confirm-modal'
import { useResetState } from '@shared/deps/ahooks';
import TermSelect from '@/views/finance/pre-apply/create/components/term-select';

interface OpenTableListProps {
    value?: any[];
    onChange?: (value: any[]) => void;
    schema: any;
    disabled?: boolean;
    readOnly?: boolean;
    id: string
    addBtnName?: string
    deleteConfirm?: boolean;
    // 功能开关配置
    showBatchDelete?: boolean;
    showAdd?: boolean;
    showImport?: boolean;
    showSummary?: boolean;
    querySchema?: object
    // 统计配置
    summaryColumns?: string[];
    summaryRenderer?: (data: any[], summaryData: any) => React.ReactNode;

    // 自定义渲染器
    importRenderer?: (props: {
        openImport: (callback: (data: any[]) => void) => void;
        disabled: boolean;
        readOnly: boolean;
    }) => React.ReactNode;

    // 表格自定义配置
    tableProps?: any;
    rowKey?: string
    // 行操作自定义渲染
    actionRenderer?: (record: any, index: number, handleDelete: (key: React.Key, index: number) => void) => React.ReactNode;

    // 单元格自定义渲染
    cellRenderer?: (field: string, value: any, record: any, handleChange: (key: React.Key, field: string, value: any) => void) => React.ReactNode;

    // 顶部工具栏自定义渲染
    toolbarRenderer?: (props: {
        handleAdd: () => void;
        handleBatchDelete: () => void;
        selectedCount: number;
        dataSource: any;
        openImport: (callback: (data: any[]) => void) => void;
        // handleImportData: (callback: (data: any[]) => void) => void;
    }) => React.ReactNode;
}

// 默认导入弹窗组件（使用者可以不用，自己实现）
export const DefaultImportModal: React.FC<{
    visible: boolean;
    onClose: () => void;
    onImport: (data: any[]) => void;
    columns: { title: string; dataIndex: string }[];
}> = ({ visible, onClose, onImport, columns }) => {
    const [importData, setImportData] = useState<any[]>([]);
    const [inputText, setInputText] = useState('');

    const handleParseText = () => {
        try {
            // 简单解析：每行一个对象，逗号分隔
            const lines = inputText.trim().split('\n');
            const data = lines.map((line, index) => {
                const values = line.split(',').map(v => v.trim());
                const obj: any = { key: `import-${index}` };
                columns.forEach((col, colIndex) => {
                    if (col.dataIndex !== 'operation' && col.dataIndex !== 'selection') {
                        obj[col.dataIndex] = values[colIndex] || '';
                    }
                });
                return obj;
            });
            setImportData(data.filter(item => Object.values(item).some(v => v)));
        } catch (error) {
            console.error('解析失败:', error);
        }
    };

    const handleConfirm = () => {
        if (importData.length > 0) {
            onImport(importData);
            setImportData([]);
            setInputText('');
            onClose();
        }
    };

    return (
        <Modal
            title="导入数据"
            open={visible}
            width={800}
            onCancel={onClose}
            footer={[
                <Button key="cancel" onClick={onClose}>取消</Button>,
                <Button key="import" type="primary" onClick={handleConfirm} disabled={importData.length === 0}>
                    导入 ({importData.length} 条)
                </Button>,
            ]}
        >
            <div style={{ marginBottom: 16 }}>
                <p>请输入或粘贴数据（每行一个记录，用逗号分隔字段）：</p>
                <Input.TextArea
                    rows={6}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`例如：\n产品A,10,100.00\n产品B,5,50.00`}
                    style={{ marginBottom: 8 }}
                />
                <Button onClick={handleParseText} type="primary">解析数据</Button>
            </div>

            {importData.length > 0 && (
                <div>
                    <p>解析结果预览：</p>
                    <Table
                        columns={columns.filter(col => col.dataIndex !== 'operation' && col.dataIndex !== 'selection')}
                        dataSource={importData}
                        rowKey="key"
                        pagination={false}
                        size="small"
                        scroll={{ y: 200 }}
                    />
                </div>
            )}
        </Modal>
    );
};

const OpenTableList: React.FC<OpenTableListProps> = (props) => {
    const {
        value = [],
        id,
        onChange,
        schema,
        disabled,
        readOnly,
        querySchema,
        rowKey='key',
        showBatchDelete = false,
        showAdd = true,
        addBtnName,
        showImport = false,
        deleteConfirm = true,
        showSummary = false,
        summaryColumns = [],
        summaryRenderer,
        importRenderer,
        tableProps = {},
        actionRenderer,
        cellRenderer,
        toolbarRenderer,
    } = props;
    const [param, setParam, resetParam] = useResetState<object|undefined>({})
    const [dataSource, setDataSource] = useState<any[]>([]);
    const [filteredDataSource, setFilteredDataSource] = useState<any[]>([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [importModalVisible, setImportModalVisible] = useState(false);
    const importCallbackRef = useRef<((data: any[]) => void) | null>(null);
    const [modal, ModalDOM] = useConfirmModal()
    // 初始化数据，添加唯一key
    useEffect(() => {
        if (value && value.length > 0) {
            setDataSource(value);
            setFilteredDataSource(value)
        }
        console.log(value)
    }, [value]);

    // 计算统计信息
    const summaryData = useMemo(() => {
        if (!showSummary || !summaryColumns.length) return {};

        const sums: Record<string, number> = {};
        const counts: Record<string, number> = {};
        const averages: Record<string, number> = {};

        summaryColumns.forEach(col => {
            sums[col] = 0;
            counts[col] = 0;

            filteredDataSource.forEach(item => {
                const value = parseFloat(item[col]);
                if (!isNaN(value)) {
                    sums[col] += value;
                    counts[col]++;
                }
            });

            averages[col] = counts[col] > 0 ? sums[col] / counts[col] : 0;
        });

        return { sums, counts, averages };
    }, [dataSource, filteredDataSource, summaryColumns, showSummary]);

    // 数据源更新函数
    const updateDataSource = useCallback((newDataSource: any[]) => {
        setDataSource(newDataSource);
        setFilteredDataSource(newDataSource)
        // 传出时移除内部使用的key
        onChange?.(newDataSource.map(({ key, ...rest }) => rest));
    }, [onChange]);

    // 新增行
    const handleAdd = useCallback(() => {
        const newData = {
            key: '',
        };
        const newDataSource = [...dataSource, newData];
        updateDataSource(newDataSource);
    }, [dataSource, schema, updateDataSource]);

    // 删除单行
    const handleDelete = useCallback((key: React.Key, index:number) => {
        console.log(key, dataSource)
        const newDataSource = key? dataSource.filter(item => item[rowKey] != key): dataSource.filter((item, idx) => idx!= index);
        updateDataSource(newDataSource);
        setSelectedRowKeys(key? selectedRowKeys.filter(k => k !== key):selectedRowKeys.filter((k, i) => i !== index));
    }, [dataSource, selectedRowKeys, updateDataSource]);

    // 批量删除
    const handleBatchDelete = useCallback(() => {
        if (selectedRowKeys.length === 0) return;

        const newDataSource = dataSource.filter(item => !selectedRowKeys.includes(item[rowKey]));
        updateDataSource(newDataSource);
        setSelectedRowKeys([]);
    }, [dataSource, selectedRowKeys, updateDataSource]);

    // 字段值变化
    const handleFieldChange = useCallback((key: React.Key, field: string, newValue: any) => {
        console.log(key, field, newValue)
        // const newDataSource = dataSource.map(item => {
        //     if (item.key === key) {
        //         return { ...item, [field]: newValue };
        //     }
        //     return item;
        // });
        // updateDataSource(newDataSource);
    }, [dataSource, updateDataSource]);

    // 打开导入窗口
    const openImport = useCallback((callback: (data: any[]) => void) => {
        importCallbackRef.current = callback;
        setImportModalVisible(true);
    }, []);

    // 处理导入数据
    const handleImportData = useCallback((importedData: any[]) => {
        if (!importedData || importedData.length === 0) return;

        // 确保导入数据有key
        const dataWithKeys = importedData.map((item, index) => ({
            ...item,
            key: item.key || `import-${Date.now()}-${index}`
        }));

        const newDataSource = [...dataSource, ...dataWithKeys];
        updateDataSource(newDataSource);
        setImportModalVisible(false);
    }, [dataSource, updateDataSource]);

    // 默认单元格渲染器
    const defaultCellRenderer = useCallback((field: string, value: any, record: any,index: number) => {
        const fieldSchema = schema.items.properties[field];
        if (!fieldSchema) return <span>{value}</span>;

        if (readOnly || disabled) {
            return <span>{value}</span>;
        }
        if (fieldSchema.widget === 'select') {
            return (
                <Form.Item required={fieldSchema.required} name={id.split('_').concat([index.toString(),field])} rules={[{required:fieldSchema.required,message: '请输入' }]}>
                    <Select
                    value={value || ''}
                    // onChange={(e) => handleFieldChange(record.key, field, e)}
                        disabled={disabled}
                        allowClear
                        options={fieldSchema.options}
                        placeholder='请选择'
                >
                    </Select>
                    </Form.Item>
            );
        }

        if (fieldSchema.type === 'number' || fieldSchema.type === 'integer') {
            return (
                <Form.Item required={fieldSchema.required} name={id.split('_').concat([index.toString(),field])} rules={[{required:fieldSchema.required,message: '请输入' }]}>
                <InputNumber
                        type="number"
                        width={200}
                    value={value || ''}
                    // onChange={(e) => handleFieldChange(record.key, field, e)}
                    disabled={disabled}
                        step={fieldSchema.type === 'integer' ? '1' : '0.01'}
                        min={fieldSchema.min}
                        max={fieldSchema.max}
                        precision={fieldSchema.precision}
                    />
                    </Form.Item>
            );
        }
        if (fieldSchema.widget === 'html') {
            return value
        }
        if (fieldSchema.widget === 'termSelect') {
            return <Form.Item shouldUpdate>
                {({ getFieldValue, setFieldValue }) => {
                return <Form.Item required={fieldSchema.required} name={id.split('_').concat([index.toString(), field])} rules={[{ required: fieldSchema.required, message: '请输入' }]}>
                        <TermSelect
                            tableData={getFieldValue('projectInfo').paymentTermList}
                            rowIndex={index}
                            {...fieldSchema}
                        />
                    </Form.Item>
                    }}
                </Form.Item>
        }
        return (
            <Form.Item required={fieldSchema.required} name={[index,field]} rules={[{required:fieldSchema.required,message: '请输入' }]}>
            <Input
                type="text"
                    value={value || ''}
                    placeholder='请输入'
                onChange={(e) => handleFieldChange(record.key, field, e.target.value)}
                disabled={disabled}
                />
                </Form.Item>
        );
    }, [schema, disabled, readOnly, handleFieldChange]);

    // 生成表格列
    const columns = useMemo(() => {
        const cols: TableColumnsType<any> = [];

        // 数据列
        Object.entries(schema.items.properties).forEach(([field, fieldSchema]: [string, any]) => {
            const col: any = {
                title: fieldSchema.required ? <div><span style={{ color: '#ff4d4f' }}>* </span>{fieldSchema.title}</div> : fieldSchema.title,
                dataIndex: field,
                key: field,
                render: (text: any, record: any, index: number) => {
                    if (cellRenderer) {
                        return cellRenderer(field, text, record, handleFieldChange);
                    }
                    return defaultCellRenderer(field, text, record, index);
                },
            };

            cols.push(col);
        });

        // 操作列
        if (!readOnly && !disabled) {
            cols.unshift({
                title: '操作',
                dataIndex: 'operation',
                width: 80,
                fixed: 'right' as const,
                render: (_, record, index) => {
                    if (actionRenderer) {
                        return actionRenderer(record, index, handleDelete);
                    }
                    return (
                        <Typography.Link
                            type='danger'
                            onClick={() =>
                            deleteConfirm ? modal.open({
                                    title: '删除确认',
                                    description: '删除客户',
                                    content: '删除后，数据不可恢复，',
                                    warningMsg: '请确认，是否继续？',
                                    footer: [
                                        {
                                            key: 'cancel',
                                            type: 'default',
                                            onClick: () => {
                                                modal.close()
                                            },
                                            btnText: '取消'
                                        },
                                        {
                                            key: 'submit',
                                            type: 'default',
                                            danger: true,
                                            onClick: () => { handleDelete(record[rowKey], index);modal.close() },
                                            btnText: '删除'
                                        }]
                                }):handleDelete(record[rowKey], index) }
                            disabled={disabled || readOnly}
                        >删除</Typography.Link>
                    );
                },
            });
        }
        if (showBatchDelete) {
            cols.unshift({
                title: '序号',
                dataIndex: 'index',
                render: (_, record, index) => index + 1
            })

        }

        return cols;
    }, [
        schema, showBatchDelete, readOnly, disabled, selectedRowKeys,
        summaryColumns, cellRenderer, actionRenderer, handleDelete, handleFieldChange,
        defaultCellRenderer
    ]);

    // 行选择配置
    const rowSelection: TableRowSelection<any> | undefined =
        showBatchDelete && !readOnly && !disabled ? {
            selectedRowKeys,
            onChange: setSelectedRowKeys,
        } : undefined;

    // 表格底部统计行
    const SummaryRow = useCallback(() => {
        if (!showSummary || !summaryColumns.length) return null;

        // 使用自定义渲染器
        if (summaryRenderer) {
            return (
                <Table.Summary fixed>
                    <Table.Summary.Row>
                        {summaryRenderer(filteredDataSource, summaryData)}
                    </Table.Summary.Row>
                </Table.Summary>
            );
        }

        // 默认统计渲染
        return (
            <Table.Summary fixed>
                <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 'bold' }}>
                    {showBatchDelete && <Table.Summary.Cell index={1} colSpan={3} >合计</Table.Summary.Cell>}
                    {Object.keys(schema.items.properties).map((field, index) => {
                        if (summaryColumns.includes(field)) {
                            const sum = summaryData.sums?.[field] || 0;
                            const count = summaryData.counts?.[field] || 0;
                            const avg = summaryData.averages?.[field] || 0;
                            return (
                                <Table.Summary.Cell key={field} index={index + (showBatchDelete ? 2 : 1)}>
                                    <div>
                                        {sum.toFixed(2)}
                                    </div>
                                </Table.Summary.Cell>
                            );
                        }
                        return <Table.Summary.Cell key={field} index={index + (showBatchDelete ? 2 : 1)} />;
                    })}


                </Table.Summary.Row>
            </Table.Summary>
        );
    }, [showSummary, summaryColumns, summaryRenderer, dataSource,filteredDataSource, summaryData, schema, showBatchDelete, selectedRowKeys]);
    
    const multiFilter = (filters: any, array?: any) => {
		const filterKeys = Object.keys(filters)
		// filters all elements passing the criteria
		return array?.filter((item: any) => {
			// dynamically validate all filter criteria
			return filterKeys.every(key => {
				//ignore when the filter is empty Anne
				if (!filters[key as any]) return true
				return item[key]?.toLowerCase().indexOf(filters[key]?.trim().toLowerCase()) > -1
			})
		})
    }
    useEffect(() => {
        if (param && Object.values(param).filter(Boolean).length > 0) {
            setFilteredDataSource(
				multiFilter(param,dataSource)
			)
		} else {
			setFilteredDataSource(dataSource)
		}
	}, [param])
    // 顶部工具栏渲染
    const renderToolbar = () => {
        return (
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <Space>
                    {
                    toolbarRenderer? toolbarRenderer({
                        handleAdd,
                        handleBatchDelete,
                        selectedCount: selectedRowKeys.length,
                        dataSource: dataSource,
                        openImport,
                    }):
                    showAdd && !readOnly && !disabled && (
                        <Button
                            type="primary"
                            onClick={handleAdd}
                        >
                    {addBtnName || '新增'}
                        </Button>
                            )}
                </Space>
                    
                    {showBatchDelete && !readOnly && !disabled && selectedRowKeys.length > 0&& (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexGrow: 1 }}>
                        <Button
                            danger
                            onClick={
                                () => {deleteConfirm ? modal.open({
                                    title: '批量-删除确认',
                                    description: '删除客户',
                                    num: selectedRowKeys.length,
                                    content: '删除后，数据不可恢复，',
                                    warningMsg: '请确认，是否继续？',
                                    footer: [
                                        {
                                            key: 'cancel',
                                            type: 'default',
                                            onClick: () => {
                                                modal.close()
                                            },
                                            btnText: '取消'
                                        },
                                        {
                                            key: 'submit',
                                            type: 'default',
                                            danger: true,
                                            onClick: () => { handleBatchDelete();modal.close() },
                                            btnText: '批量删除'
                                        }]
                                }): handleBatchDelete()}}
                        >
                            批量删除
                        </Button>
                        <div>已选择{selectedRowKeys.length}项</div>
                        </div>
                    )}

                {/* {showImport && !readOnly && !disabled && (
                    <div>
                        {importRenderer ? (
                            importRenderer({ openImport, disabled: false, readOnly: false })
                        ) : (
                            <Button
                                icon={<UploadOutlined />}
                                onClick={() => openImport(handleImportData)}
                            >
                                导入数据
                            </Button>
                        )}
                    </div>
                )} */}
            </div>
        );
    };

    return (
        <div className="open-table-list">
            {querySchema && <HeaderForm
                schema={querySchema}
                hasDivider={false}
                submit={(e: any) =>
                    setParam(prev => ({
                        ...prev,
                        ...e
                    }))
                }
                reset={() => resetParam()}
            />}
            {renderToolbar()}
             <Table
                        columns={columns}
                        dataSource={filteredDataSource}
                rowKey={rowKey || "key"}
                
                        pagination={false}
                        scroll={{ x: 'max-content' }}
                        size="small"
                bordered={false}
                        rowSelection={showBatchDelete ? rowSelection : null}
                        summary={SummaryRow}
                        {...tableProps}
                    />


            {/* 如果提供了importRenderer，可能需要显示其他模态框 */}
            {importRenderer && importModalVisible && importCallbackRef.current && (
                <DefaultImportModal
                    visible={true}
                    onClose={() => setImportModalVisible(false)}
                    onImport={importCallbackRef.current}
                    columns={columns.filter((col: any) => col.dataIndex !== 'operation' && col.dataIndex !== 'selection') as any}
                />
            )}
            {ModalDOM}
        </div>
    );
};

export default OpenTableList;
