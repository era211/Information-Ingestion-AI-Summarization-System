import React, { useEffect, useState } from 'react';
import { Layout, Card, List, Button, Tag, Empty, Spin, message, Modal, Select, DatePicker, Divider, Descriptions, Row, Col, Statistic, Space } from 'antd';
import { 
  FileTextOutlined, 
  CalendarOutlined,
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  RobotOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import { Summary, SummaryType } from '../types';
import api from '../api';
import dayjs from 'dayjs';

const { Content: LayoutContent } = Layout;
const { Option } = Select;
const { RangePicker } = DatePicker;

const summaryTypeColors: Record<string, string> = {
  weekly: 'blue',
  monthly: 'purple',
  auto: 'green',
  manual: 'orange'
};

const summaryTypeLabels: Record<string, string> = {
  weekly: '周总结',
  monthly: '月总结',
  auto: '自定义',
  manual: '手动'
};

const SummariesPage: React.FC = () => {
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedSummary, setSelectedSummary] = useState<Summary | null>(null);
  const [filterType, setFilterType] = useState<string | undefined>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [summaryForm, setSummaryForm] = useState({
    type: 'weekly' as SummaryType,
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

  const handleSummaryClick = (summary: Summary) => {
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
    const color = summaryTypeColors[type] || 'default';
    const label = summaryTypeLabels[type] || type;
    return (
      <Tag 
        color={color}
        icon={<CalendarOutlined />}
        style={{
          background: color === 'blue' ? '#dbeafe' : 
                     color === 'purple' ? '#ede9fe' :
                     color === 'green' ? '#d1fae5' : '#fed7aa',
          color: color === 'blue' ? '#1d4ed8' :
                 color === 'purple' ? '#6b21a8' :
                 color === 'green' ? '#065f46' : '#9a3412',
          border: 'none'
        }}
      >
        {label}
      </Tag>
    );
  };

  const getTypeCount = (type: string) => {
    return summaries.filter(s => s.summary_type === type).length;
  };

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="总总结数"
              value={summaries.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#667eea' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="周总结"
              value={getTypeCount('weekly')}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="月总结"
              value={getTypeCount('monthly')}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <div style={{ textAlign: 'center' }}>
              <Button 
                type="primary" 
                size="large"
                icon={<PlusOutlined />}
                onClick={() => setCreateModalVisible(true)}
              >
                生成总结
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <div style={{ display: 'flex', gap: '24px' }}>
        <Card 
          title={
            <Space>
              <FileTextOutlined style={{ color: '#667eea' }} />
              <span>总结列表</span>
              {filterType && (
                <Tag color="blue">已筛选</Tag>
              )}
            </Space>
          }
          extra={
            <Select
              placeholder="筛选类型"
              allowClear
              style={{ width: 120 }}
              value={filterType}
              onChange={setFilterType}
            >
              <Option value="weekly">周总结</Option>
              <Option value="monthly">月总结</Option>
              <Option value="auto">自定义</Option>
              <Option value="manual">手动</Option>
            </Select>
          }
          style={{ width: '350px', flexShrink: 0 }}
          bodyStyle={{ padding: 0 }}
        >
          <Spin spinning={loading}>
            {summaries.length === 0 ? (
              <Empty 
                description={
                  <div>
                    <p>暂无总结</p>
                    <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '8px' }}>
                      点击"生成总结"创建您的第一个周期性总结
                    </p>
                  </div>
                }
                style={{ padding: '60px 20px' }}
              />
            ) : (
              <List
                dataSource={summaries}
                renderItem={(summary) => (
                  <List.Item
                    onClick={() => handleSummaryClick(summary)}
                    className="fade-in"
                    style={{ 
                      cursor: 'pointer',
                      padding: '16px 20px',
                      background: selectedSummary?.id === summary.id 
                        ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)' 
                        : 'transparent',
                      borderBottom: '1px solid #f0f0f0',
                      borderLeft: selectedSummary?.id === summary.id ? '3px solid #667eea' : '3px solid transparent'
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
                      avatar={
                        <div style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '12px',
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <FileTextOutlined style={{ fontSize: '24px', color: 'white' }} />
                        </div>
                      }
                      title={
                        <span 
                          style={{ 
                            fontWeight: 600, 
                            color: '#1f2937',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: 'block'
                          }}
                        >
                          {summary.title}
                        </span>
                      }
                      description={
                        <div>
                          {getSummaryTypeTag(summary.summary_type)}
                          <div style={{ marginTop: '4px', fontSize: '12px', color: '#9ca3af' }}>
                            {new Date(summary.created_at).toLocaleString('zh-CN')}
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
          title={
            <Space>
              {selectedSummary && (
                <Button 
                  type="text" 
                  icon={<ArrowLeftOutlined />}
                  onClick={() => setSelectedSummary(null)}
                  style={{ marginRight: '8px' }}
                />
              )}
              <EyeOutlined style={{ color: '#667eea' }} />
              <span>{selectedSummary ? selectedSummary.title : '总结详情'}</span>
            </Space>
          }
          extra={selectedSummary ? getSummaryTypeTag(selectedSummary.summary_type) : undefined}
          style={{ flex: 1 }}
        >
          <Spin spinning={loading}>
            {!selectedSummary ? (
              <Empty 
                description={
                  <div>
                    <p>请从左侧选择一个总结查看详情</p>
                    <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '8px' }}>
                      系统将自动收集指定时间范围内的内容，使用AI生成综合总结
                    </p>
                  </div>
                }
                style={{ padding: '60px 20px' }}
              />
            ) : (
              <div className="fade-in">
                <Descriptions 
                  bordered 
                  size="small" 
                  style={{ marginBottom: '24px' }}
                  column={2}
                >
                  <Descriptions.Item 
                    label="创建时间"
                    labelStyle={{ fontWeight: 600, background: '#fafafa' }}
                  >
                    {new Date(selectedSummary.created_at).toLocaleString('zh-CN')}
                  </Descriptions.Item>
                  {selectedSummary.start_date && (
                    <Descriptions.Item 
                      label="时间范围"
                      labelStyle={{ fontWeight: 600, background: '#fafafa' }}
                    >
                      {selectedSummary.start_date} 至 {selectedSummary.end_date}
                    </Descriptions.Item>
                  )}
                </Descriptions>

                <Divider />

                <div>
                  <h4 style={{ 
                    marginBottom: '16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#1f2937'
                  }}>
                    <RobotOutlined style={{ color: '#8b5cf6', fontSize: '20px' }} />
                    AI 智能总结
                  </h4>
                  <Card 
                    style={{ 
                      background: 'linear-gradient(135deg, #fdf4ff 0%, #faf5ff 100%)',
                      border: '1px solid #e9d5ff'
                    }}
                    bodyStyle={{ padding: '24px' }}
                  >
                    <div 
                      className="summary-text"
                      style={{ 
                        whiteSpace: 'pre-wrap', 
                        lineHeight: '2',
                        fontSize: '15px',
                        color: '#374151'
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
        title={
          <Space>
            <PlusOutlined style={{ color: '#667eea' }} />
            <span>生成周期性总结</span>
          </Space>
        }
        open={createModalVisible}
        onOk={handleGeneratePeriodic}
        onCancel={() => setCreateModalVisible(false)}
        confirmLoading={actionLoading}
        okText="生成"
        cancelText="取消"
      >
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151' }}>
            总结类型 <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <Select
            value={summaryForm.type}
            onChange={(type) => setSummaryForm({ ...summaryForm, type })}
            style={{ width: '100%' }}
            size="large"
          >
            <Option value="weekly">本周总结</Option>
            <Option value="monthly">本月总结</Option>
            <Option value="auto">自定义日期范围</Option>
          </Select>
        </div>
        
        {summaryForm.type === 'auto' && (
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151' }}>
              日期范围 <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <RangePicker
              value={summaryForm.dateRange}
              onChange={(dates) => setSummaryForm({ ...summaryForm, dateRange: dates as [dayjs.Dayjs, dayjs.Dayjs] | undefined })}
              style={{ width: '100%' }}
              size="large"
            />
          </div>
        )}

        <div style={{ 
          padding: '16px', 
          background: '#f5f5f5', 
          borderRadius: '12px',
          color: '#6b7280',
          fontSize: '13px',
          lineHeight: '1.8'
        }}>
          <p style={{ margin: 0 }}>
            💡 系统将自动收集指定时间范围内的所有内容，并使用 AI 生成综合总结。
          </p>
          <p style={{ margin: '8px 0 0 0' }}>
            请确保所选时间范围内有已保存的内容。
          </p>
        </div>
      </Modal>
    </LayoutContent>
  );
};

export default SummariesPage;
