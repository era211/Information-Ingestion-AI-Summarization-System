import React, { useEffect, useState } from 'react';
import { Layout, Card, Tag, Button, message, Spin, Descriptions, Divider, Row, Col, Space, Select, Modal, Input, Tooltip, Popconfirm, Radio } from 'antd';
import { 
  ArrowLeftOutlined, 
  GlobalOutlined,
  RobotOutlined,
  DeleteOutlined,
  StarOutlined,
  StarFilled,
  TagsOutlined,
  EditOutlined,
  PlusOutlined,
  EyeOutlined,
  DeleteFilled
} from '@ant-design/icons';
import { Content, Tag as TagType, Priority } from '../types';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { Option } = Select;
const { TextArea } = Input;
const { Group: RadioGroup } = Radio;

const priorityColors: Record<Priority, string> = {
  low: 'blue',
  medium: 'gold',
  high: 'orange',
  urgent: 'red'
};

const priorityLabels: Record<Priority, string> = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急'
};

const ContentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [content, setContent] = useState<Content | null>(null);
  const [allTags, setAllTags] = useState<TagType[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showTagSelector, setShowTagSelector] = useState(false);
  const [showPrioritySelector, setShowPrioritySelector] = useState(false);
  const [showSummaryEdit, setShowSummaryEdit] = useState(false);
  const [editSummary, setEditSummary] = useState('');

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      
      const [contentRes, tagsRes] = await Promise.all([
        api.contents.getById(parseInt(id)),
        api.tags.getAll()
      ]);
      
      setContent(contentRes.data);
      setAllTags(tagsRes.data);
    } catch (error) {
      message.error('获取内容详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleGenerateSummary = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await api.contents.generateSummary(parseInt(id));
      message.success('摘要生成成功');
      fetchData();
    } catch (error) {
      message.error('摘要生成失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await api.contents.toggleFavorite(parseInt(id));
      message.success(content?.is_favorite ? '已取消收藏' : '已添加收藏');
      fetchData();
    } catch (error) {
      message.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await api.contents.delete(parseInt(id));
      message.success('删除成功');
      navigate('/');
    } catch (error) {
      message.error('删除失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdatePriority = async (priority: Priority) => {
    if (!id || !content) return;
    try {
      setActionLoading(true);
      await api.contents.update(parseInt(id), { priority });
      message.success('优先级更新成功');
      setShowPrioritySelector(false);
      fetchData();
    } catch (error) {
      message.error('更新失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTagChange = async (tagIds: number[]) => {
    if (!id) return;
    try {
      setActionLoading(true);
      await api.tags.updateContentTags(parseInt(id), tagIds);
      message.success('标签更新成功');
      fetchData();
    } catch (error) {
      message.error('更新失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateTag = async (name: string) => {
    try {
      const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      await api.tags.create({ name, color });
      message.success('标签创建成功');
      fetchData();
    } catch (error) {
      message.error('创建失败');
    }
  };

  const handleSaveSummary = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await api.contents.update(parseInt(id), { summary: editSummary });
      message.success('摘要保存成功');
      setShowSummaryEdit(false);
      fetchData();
    } catch (error) {
      message.error('保存失败');
    } finally {
      setActionLoading(false);
    }
  };

  const openSummaryEdit = () => {
    setEditSummary(content?.summary || '');
    setShowSummaryEdit(true);
  };

  const getSourceTypeTag = () => {
    if (!content) return null;
    if (content.source_type === 'url') {
      return <Tag icon={<GlobalOutlined />} color="blue">URL链接</Tag>;
    }
    return <Tag color="green">文本</Tag>;
  };

  const availableTags = allTags.filter(tag => 
    !content?.tags.find(t => t.id === tag.id)
  );

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate('/')}
        style={{ marginBottom: '16px' }}
      >
        返回列表
      </Button>

      <Spin spinning={loading}>
        {content && (
          <div className="fade-in">
            <Card 
              style={{ 
                marginBottom: '20px',
                background: content.is_favorite 
                  ? 'linear-gradient(135deg, #fff5f5 0%, #ffffff 100%)' 
                  : 'white',
                borderLeft: content.priority === 'urgent' ? '4px solid #ef4444' : undefined
              }}
            >
              <Row gutter={[16, 16]}>
                <Col flex={1}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <h1 style={{ 
                      fontSize: '28px', 
                      margin: 0,
                      fontWeight: 700,
                      color: '#1f2937'
                    }}>
                      {content.title}
                    </h1>
                    
                    <Tooltip title={content.is_favorite ? "取消收藏" : "添加收藏"}>
                      <Button 
                        type="text"
                        icon={content.is_favorite 
                          ? <StarFilled style={{ fontSize: '24px', color: '#fadb14' }} />
                          : <StarOutlined style={{ fontSize: '24px' }} />
                        }
                        onClick={handleToggleFavorite}
                        loading={actionLoading}
                        className="favorite-button"
                      />
                    </Tooltip>
                  </div>

                  <Space wrap size="middle" style={{ marginBottom: '20px' }}>
                    {getSourceTypeTag()}
                    <Tag color={priorityColors[content.priority]}>
                      {priorityLabels[content.priority]}优先级
                      <EditOutlined 
                        style={{ marginLeft: '4px', cursor: 'pointer' }}
                        onClick={() => setShowPrioritySelector(true)}
                      />
                    </Tag>
                    {content.summary && (
                      <Tag icon={<RobotOutlined />} color="purple">
                        已生成摘要
                      </Tag>
                    )}
                    {content.read_count > 0 && (
                      <Tag icon={<EyeOutlined />} color="cyan">
                        阅读 {content.read_count} 次
                      </Tag>
                    )}
                  </Space>

                  {content.tags && content.tags.length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                      <Space wrap>
                        <TagsOutlined style={{ color: '#9ca3af' }} />
                        {content.tags.map((tag: TagType) => (
                          <Tag 
                            key={tag.id}
                            color={tag.color ? `${tag.color}20` : undefined}
                            style={{ 
                              color: tag.color || undefined,
                              border: `1px solid ${tag.color}40`,
                              padding: '4px 12px'
                            }}
                            closable
                            onClose={() => {
                              const newTagIds = content.tags
                                .filter(t => t.id !== tag.id)
                                .map(t => t.id);
                              handleTagChange(newTagIds);
                            }}
                          >
                            {tag.name}
                          </Tag>
                        ))}
                        <Button 
                          type="text" 
                          icon={<PlusOutlined />}
                          onClick={() => setShowTagSelector(true)}
                        >
                          添加标签
                        </Button>
                      </Space>
                    </div>
                  )}

                  {(!content.tags || content.tags.length === 0) && (
                    <div style={{ marginBottom: '20px' }}>
                      <Button 
                        type="text" 
                        icon={<TagsOutlined />}
                        onClick={() => setShowTagSelector(true)}
                      >
                        添加标签
                      </Button>
                    </div>
                  )}
                </Col>

                <Col style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {!content.summary && (
                    <Button 
                      type="primary" 
                      icon={<RobotOutlined />}
                      loading={actionLoading}
                      onClick={handleGenerateSummary}
                      size="large"
                    >
                      生成摘要
                    </Button>
                  )}
                  {content.summary && (
                    <Button 
                      icon={<EditOutlined />}
                      onClick={openSummaryEdit}
                      size="large"
                    >
                      编辑摘要
                    </Button>
                  )}
                  <Popconfirm
                    title="确定删除此内容？"
                    description="删除后无法恢复，确定要删除吗？"
                    onConfirm={handleDelete}
                    okText="确定删除"
                    okType="danger"
                    cancelText="取消"
                  >
                    <Button 
                      danger
                      icon={<DeleteOutlined />}
                      loading={actionLoading}
                    >
                      删除内容
                    </Button>
                  </Popconfirm>
                </Col>
              </Row>
            </Card>

            <Descriptions 
              bordered 
              size="middle" 
              style={{ marginBottom: '20px', background: 'white' }}
              column={2}
            >
              <Descriptions.Item 
                label="创建时间"
                labelStyle={{ fontWeight: 600, background: '#fafafa' }}
              >
                {new Date(content.created_at).toLocaleString('zh-CN')}
              </Descriptions.Item>
              <Descriptions.Item 
                label="来源类型"
                labelStyle={{ fontWeight: 600, background: '#fafafa' }}
              >
                {content.source_type === 'url' ? 'URL链接' : '文本输入'}
              </Descriptions.Item>
              {content.source_url && (
                <Descriptions.Item 
                  label="来源URL" 
                  span={2}
                  labelStyle={{ fontWeight: 600, background: '#fafafa' }}
                >
                  <a 
                    href={content.source_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ color: '#667eea' }}
                  >
                    {content.source_url}
                  </a>
                </Descriptions.Item>
              )}
              {content.updated_at && (
                <Descriptions.Item 
                  label="更新时间"
                  labelStyle={{ fontWeight: 600, background: '#fafafa' }}
                >
                  {new Date(content.updated_at).toLocaleString('zh-CN')}
                </Descriptions.Item>
              )}
            </Descriptions>

            {content.summary && (
              <Card 
                title={
                  <Space>
                    <RobotOutlined style={{ color: '#8b5cf6' }} />
                    <span>AI 智能摘要</span>
                    <Button 
                      type="text" 
                      icon={<EditOutlined />}
                      onClick={openSummaryEdit}
                    />
                  </Space>
                }
                style={{ marginBottom: '20px' }}
                headStyle={{ 
                  background: 'linear-gradient(135deg, #fdf4ff 0%, #faf5ff 100%)',
                  borderBottom: '1px solid #e9d5ff'
                }}
              >
                <div 
                  style={{ 
                    whiteSpace: 'pre-wrap', 
                    lineHeight: '2',
                    fontSize: '15px',
                    color: '#374151',
                    padding: '12px'
                  }}
                >
                  {content.summary}
                </div>
              </Card>
            )}

            <Card 
              title="原始内容"
              headStyle={{ fontWeight: 600 }}
            >
              <div 
                style={{ 
                  whiteSpace: 'pre-wrap',
                  lineHeight: '2',
                  fontSize: '15px',
                  color: '#4b5563',
                  padding: '12px',
                  background: '#fafafa',
                  borderRadius: '8px'
                }}
              >
                {content.content}
              </div>
            </Card>
          </div>
        )}
      </Spin>

      <Modal
        title="添加标签"
        open={showTagSelector}
        onCancel={() => setShowTagSelector(false)}
        footer={null}
        width={500}
      >
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          placeholder="选择标签，或输入新标签名称创建"
          value={content?.tags.map(t => t.id)}
          onChange={handleTagChange}
          optionLabelProp="label"
          tokenSeparators={[',']}
          tagRender={(props) => {
            const { label, value, closable, onClose } = props;
            const tag = allTags.find(t => t.id === value);
            return (
              <Tag
                color={tag?.color ? `${tag.color}20` : undefined}
                style={{ 
                  color: tag?.color || undefined,
                  border: tag?.color ? `1px solid ${tag.color}40` : undefined
                }}
                closable={closable}
                onClose={onClose}
              >
                {label}
              </Tag>
            );
          }}
        >
          {availableTags.map(tag => (
            <Option key={tag.id} value={tag.id} label={tag.name}>
              <Space>
                <div 
                  style={{ 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    background: tag.color 
                  }} 
                />
                <span>{tag.name}</span>
                <span style={{ color: '#9ca3af', fontSize: '12px' }}>
                  ({tag.usage_count || 0}次)
                </span>
              </Space>
            </Option>
          ))}
        </Select>

        <Divider>或创建新标签</Divider>

        <Input.Search
          placeholder="输入新标签名称，按回车创建"
          enterButton="创建"
          onSearch={(value) => {
            if (value.trim()) {
              handleCreateTag(value.trim());
            }
          }}
        />
      </Modal>

      <Modal
        title="设置优先级"
        open={showPrioritySelector}
        onCancel={() => setShowPrioritySelector(false)}
        footer={null}
        width={400}
      >
        <RadioGroup
          value={content?.priority}
          onChange={(e) => handleUpdatePriority(e.target.value)}
        >
          <Radio value="low" style={{ display: 'block', marginBottom: '12px' }}>
            <Tag color="blue">低优先级</Tag>
            <p style={{ margin: '4px 0 0 28px', color: '#6b7280', fontSize: '13px' }}>
              普通内容，按正常节奏处理
            </p>
          </Radio>
          <Radio value="medium" style={{ display: 'block', marginBottom: '12px' }}>
            <Tag color="gold">中优先级</Tag>
            <p style={{ margin: '4px 0 0 28px', color: '#6b7280', fontSize: '13px' }}>
              重要内容，需要关注
            </p>
          </Radio>
          <Radio value="high" style={{ display: 'block', marginBottom: '12px' }}>
            <Tag color="orange">高优先级</Tag>
            <p style={{ margin: '4px 0 0 28px', color: '#6b7280', fontSize: '13px' }}>
              重要内容，优先处理
            </p>
          </Radio>
          <Radio value="urgent" style={{ display: 'block' }}>
            <Tag color="red" style={{ animation: 'pulse-urgent 2s infinite' }}>
              紧急
            </Tag>
            <p style={{ margin: '4px 0 0 28px', color: '#6b7280', fontSize: '13px' }}>
              紧急内容，立即处理
            </p>
          </Radio>
        </RadioGroup>
      </Modal>

      <Modal
        title="编辑摘要"
        open={showSummaryEdit}
        onCancel={() => setShowSummaryEdit(false)}
        onOk={handleSaveSummary}
        okText="保存"
        cancelText="取消"
        confirmLoading={actionLoading}
        width={700}
      >
        <TextArea
          value={editSummary}
          onChange={(e) => setEditSummary(e.target.value)}
          rows={10}
          placeholder="编辑摘要内容..."
          showCount
          maxLength={5000}
        />
      </Modal>
    </LayoutContent>
  );
};

export default ContentDetailPage;
