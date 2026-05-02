import React, { useEffect, useState } from 'react';
import { Layout, Card, List, Button, Tag, Empty, Spin, message, Modal, Select, DatePicker, Divider, Descriptions } from 'antd';
import { 
  FileTextOutlined, 
  CalendarOutlined,
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  RobotOutlined
} from '@ant-design/icons';
import { Summary, SummaryType } from '../types';
import api from '../api';
import dayjs from 'dayjs';

const { Content: LayoutContent } = Layout;
const { Option } = Select;
const { RangePicker } = DatePicker;

const SummariesPage: React.FC = () => {
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedSummary, setSelectedSummary] = useState<Summary | null>(null);
  const [filterType, setFilterType] = useState<string | undefined>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [summaryForm, setSummaryForm] = useState({
    type: 'weekly' as SummaryType,
    startDate: undefined as dayjs.Dayjs | undefined,
    endDate: undefined as dayjs.Dayjs | undefined,
    dateRange: undefined as [dayjs.Dayjs, dayjs.Dayjs] | undefined
  });

  const fetchSummaries = async () => {
    try {
      setLoading(true);
      const response = await api.summaries.getAll(0, 100, filterType);
      setSummaries(response.data);
    } catch (error) {
      message.error('获取总结列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummaries();
  }, [filterType]);

  const handleSummaryClick = async (summary: Summary) => {
    setSelectedSummary(summary);
  };

  const handleGeneratePeriodic = async () => {
    const { type, dateRange } = summaryForm;
    
    if (type === 'auto' && !dateRange) {
      message.warning('自定义类型需要选择日期范围');
      return;
    }

    try {
      setActionLoading(true);
      
      const requestData: any = {
        summary_type: type
      };
      
      if (dateRange) {
        requestData.start_date = dateRange[0].format('YYYY-MM-DD');
        requestData.end_date = dateRange[1].format('YYYY-MM-DD');
      }
      
      await api.summaries.generatePeriodic(requestData);
      message.success('总结生成成功');
      setCreateModalVisible(false);
      fetchSummaries();
    } catch (error) {
      message.error('生成失败，请确保指定时间范围内有内容');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSummary = async (summaryId: number) => {
    try {
      await api.summaries.delete(summaryId);
      message.success('删除成功');
      if (selectedSummary?.id === summaryId) {
        setSelectedSummary(null);
      }
      fetchSummaries();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const getSummaryTypeTag = (type: string) => {
    const colorMap: Record<string, string> = {
      weekly: 'blue',
      monthly: 'purple',
      auto: 'green',
      manual: 'orange'
    };
    const labelMap: Record<string, string> = {
      weekly: '周总结',
      monthly: '月总结',
      auto: '自定义',
      manual: '手动'
    };
    return <Tag color={colorMap[type] || 'default'} icon={<CalendarOutlined />}>{labelMap[type] || type}</Tag>;
  };

  return (
    <LayoutContent style={{ padding: '24px', background: '#f0f2f5' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ margin: 0 }}>总结列表</h2>
          <Select
            placeholder="筛选类型"
            allowClear
            style={{ width: 150 }}
            value={filterType}
            onChange={setFilterType}
          >
            <Option value="weekly">周总结</Option>
            <Option value="monthly">月总结</Option>
            <Option value="auto">自定义</Option>
            <Option value="manual">手动</Option>
          </Select>
        </div>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => setCreateModalVisible(true)}
        >
          生成总结
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        <Card 
          title="总结列表" 
          style={{ width: '350px', flexShrink: 0 }}
          bodyStyle={{ padding: 0 }}
        >
          <Spin spinning={loading}>
            {summaries.length === 0 ? (
              <Empty 
                description="暂无总结" 
                style={{ padding: '24px' }}
              />
            ) : (
              <List
                dataSource={summaries}
                renderItem={(summary) => (
                  <List.Item
                    onClick={() => handleSummaryClick(summary)}
                    style={{ 
                      cursor: 'pointer',
                      padding: '12px 16px',
                      background: selectedSummary?.id === summary.id ? '#e6f7ff' : 'transparent',
                      borderBottom: '1px solid #f0f0f0'
                    }}
                    actions={[
                      <DeleteOutlined 
                        key="delete" 
                        style={{ color: '#ff4d4f' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSummary(summary.id);
                        }}
                      />
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<FileTextOutlined style={{ fontSize: '24px', color: '#52c41a' }} />}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {summary.title}
                          </span>
                        </div>
                      }
                      description={
                        <div>
                          {getSummaryTypeTag(summary.summary_type)}
                          <div style={{ marginTop: '4px', fontSize: '12px', color: '#999' }}>
                            {new Date(summary.created_at).toLocaleDateString('zh-CN')}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Spin>
        </Card>

        <Card 
          title={selectedSummary ? selectedSummary.title : '总结详情'}
          style={{ flex: 1 }}
          extra={selectedSummary ? getSummaryTypeTag(selectedSummary.summary_type) : undefined}
        >
          <Spin spinning={loading}>
            {!selectedSummary ? (
              <Empty description="请从左侧选择一个总结查看详情" />
            ) : (
              <div>
                <Descriptions bordered size="small" style={{ marginBottom: '24px' }}>
                  <Descriptions.Item label="创建时间">
                    {new Date(selectedSummary.created_at).toLocaleString('zh-CN')}
                  </Descriptions.Item>
                  {selectedSummary.start_date && (
                    <Descriptions.Item label="时间范围">
                      {selectedSummary.start_date} 至 {selectedSummary.end_date}
                    </Descriptions.Item>
                  )}
                </Descriptions>

                <Divider />

                <div>
                  <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <RobotOutlined style={{ color: '#722ed1' }} />
                    总结内容
                  </h4>
                  <Card size="small" style={{ background: '#fafafa' }}>
                    <div 
                      className="summary-text"
                      style={{ 
                        whiteSpace: 'pre-wrap', 
                        lineHeight: '2',
                        fontSize: '15px',
                        color: '#333'
                      }}
                    >
                      {selectedSummary.content}
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </Spin>
        </Card>
      </div>

      <Modal
        title="生成周期性总结"
        open={createModalVisible}
        onOk={handleGeneratePeriodic}
        onCancel={() => setCreateModalVisible(false)}
        confirmLoading={actionLoading}
        okText="生成"
        cancelText="取消"
      >
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px' }}>总结类型</label>
          <Select
            value={summaryForm.type}
            onChange={(type) => setSummaryForm({ ...summaryForm, type })}
            style={{ width: '100%' }}
          >
            <Option value="weekly">本周总结</Option>
            <Option value="monthly">本月总结</Option>
            <Option value="auto">自定义日期范围</Option>
          </Select>
        </div>
        
        {summaryForm.type === 'auto' && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px' }}>日期范围</label>
            <RangePicker
              value={summaryForm.dateRange}
              onChange={(dates) => setSummaryForm({ ...summaryForm, dateRange: dates as [dayjs.Dayjs, dayjs.Dayjs] | undefined })}
              style={{ width: '100%' }}
            />
          </div>
        )}

        <div style={{ color: '#999', fontSize: '12px' }}>
          <p>系统将自动收集指定时间范围内的所有内容，并使用AI生成综合总结。</p>
          <p>请确保所选时间范围内有已保存的内容。</p>
        </div>
      </Modal>
    </LayoutContent>
  );
};

export default SummariesPage;
