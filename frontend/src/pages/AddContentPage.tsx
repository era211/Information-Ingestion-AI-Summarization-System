import React, { useState, useEffect } from 'react';
import { Layout, Card, Form, Input, Select, Button, message, Tabs, Row, Col, Space, Tag, Tooltip } from 'antd';
import { 
  ArrowLeftOutlined, 
  GlobalOutlined, 
  FileTextOutlined, 
  LoadingOutlined,
  TagsOutlined,
  WarningOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Tag as TagType, Priority } from '../types';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const priorityOptions = [
  { value: 'low', label: '低优先级', color: 'blue' },
  { value: 'medium', label: '中优先级', color: 'gold' },
  { value: 'high', label: '高优先级', color: 'orange' },
  { value: 'urgent', label: '紧急', color: 'red' },
];

const AddContentPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('text');
  const [allTags, setAllTags] = useState<TagType[]>([]);
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [priority, setPriority] = useState<Priority>('medium');
  const [tagsLoading, setTagsLoading] = useState(false);

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      setTagsLoading(true);
      const response = await api.tags.getAll();
      setAllTags(response.data);
    } catch (error) {
      // Ignore error - tags are optional
    } finally {
      setTagsLoading(false);
    }
  };

  const handleTextSubmit = async (values: { title: string; content: string }) => {
    try {
      setLoading(true);
      await api.contents.create({
        title: values.title,
        content: values.content,
        source_type: 'text',
        priority: priority,
        tag_ids: selectedTags.length > 0 ? selectedTags : undefined
      });
      message.success('内容添加成功');
      navigate('/');
    } catch (error) {
      message.error('添加失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleURLSubmit = async (values: { url: string }) => {
    try {
      setLoading(true);
      const content = await api.contents.parseUrl(values.url);
      
      if (selectedTags.length > 0 || priority !== 'medium') {
        await api.contents.update(content.data.id, {
          priority: priority,
        });
        
        if (selectedTags.length > 0) {
          await api.tags.updateContentTags(content.data.id, selectedTags);
        }
      }
      
      message.success('URL解析并添加成功');
      navigate('/');
    } catch (error) {
      message.error('URL解析失败，请检查URL是否有效');
    } finally {
      setLoading(false);
    }
  };

  const handleTagChange = (tagIds: number[]) => {
    setSelectedTags(tagIds);
  };

  const getPriorityTag = (value: Priority) => {
    const option = priorityOptions.find(p => p.value === value);
    return (
      <Tag color={option?.color}>
        {option?.label}
      </Tag>
    );
  };

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
        <Col xs={24} sm={12}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/')}
            size="large"
          >
            返回列表
          </Button>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card 
            title={
              <Space>
                <PlusOutlined style={{ color: '#667eea' }} />
                <span>添加新内容</span>
              </Space>
            }
            className="fade-in"
          >
            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab}
              size="large"
            >
              <TabPane 
                tab={
                  <Space>
                    <FileTextOutlined />
                    <span>文本输入</span>
                  </Space>
                } 
                key="text"
              >
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleTextSubmit}
                  initialValues={{ source_type: 'text' }}
                >
                  <Form.Item
                    name="title"
                    label={
                      <Space>
                        <span>标题</span>
                        <Tag color="red">必填</Tag>
                      </Space>
                    }
                    rules={[{ required: true, message: '请输入标题' }]}
                  >
                    <Input 
                      placeholder="请输入内容标题"
                      size="large"
                      prefix={<FileTextOutlined style={{ color: '#9ca3af' }} />}
                    />
                  </Form.Item>

                  <Form.Item
                    name="content"
                    label={
                      <Space>
                        <span>内容</span>
                        <Tag color="red">必填</Tag>
                      </Space>
                    }
                    rules={[{ required: true, message: '请输入内容' }]}
                  >
                    <TextArea 
                      rows={15} 
                      placeholder="请输入文章、笔记或其他文本内容..."
                      showCount
                      maxLength={50000}
                      className="scrollbar-thin"
                      style={{ fontSize: '15px', lineHeight: '2' }}
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      size="large"
                      icon={loading ? <LoadingOutlined /> : <PlusOutlined />}
                      loading={loading}
                      block
                    >
                      保存内容
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>

              <TabPane 
                tab={
                  <Space>
                    <GlobalOutlined />
                    <span>URL链接</span>
                  </Space>
                } 
                key="url"
              >
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleURLSubmit}
                >
                  <Form.Item
                    name="url"
                    label={
                      <Space>
                        <span>网页链接</span>
                        <Tag color="red">必填</Tag>
                      </Space>
                    }
                    rules={[
                      { required: true, message: '请输入URL' },
                      { type: 'url', message: '请输入有效的URL地址' }
                    ]}
                    help={
                      <Space>
                        <GlobalOutlined style={{ color: '#9ca3af' }} />
                        <span>系统将自动解析网页标题和内容</span>
                      </Space>
                    }
                  >
                    <Input 
                      placeholder="请输入网页URL，例如：https://example.com/article"
                      prefix={<GlobalOutlined style={{ color: '#9ca3af' }} />}
                      size="large"
                    />
                  </Form.Item>

                  <Card 
                    type="inner" 
                    title={
                      <Space>
                        <WarningOutlined style={{ color: '#f59e0b' }} />
                        <span>使用说明</span>
                      </Space>
                    }
                    style={{ marginBottom: '24px', background: '#fffbeb', borderColor: '#fcd34d' }}
                  >
                    <ul style={{ margin: 0, paddingLeft: '20px', color: '#92400e' }}>
                      <li style={{ marginBottom: '8px' }}>支持解析大部分网页的标题和正文内容</li>
                      <li style={{ marginBottom: '8px' }}>自动过滤广告、导航栏等无关内容</li>
                      <li style={{ marginBottom: '8px' }}>解析后的内容可以进行AI摘要和主题聚类</li>
                      <li>部分网站可能因反爬机制无法正常解析</li>
                    </ul>
                  </Card>

                  <Form.Item>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      size="large"
                      icon={loading ? <LoadingOutlined /> : <GlobalOutlined />}
                      loading={loading}
                      block
                    >
                      解析并保存
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>
            </Tabs>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card 
            title={
              <Space>
                <TagsOutlined style={{ color: '#667eea' }} />
                <span>附加选项</span>
              </Space>
            }
            className="fade-in"
            style={{ animationDelay: '100ms' }}
          >
            <div style={{ marginBottom: '24px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '12px', 
                fontWeight: 500, 
                color: '#374151' 
              }}>
                <Space>
                  <WarningOutlined style={{ color: priority === 'urgent' ? '#ef4444' : '#9ca3af' }} />
                  <span>优先级</span>
                </Space>
              </label>
              <Select
                value={priority}
                onChange={(value) => setPriority(value as Priority)}
                style={{ width: '100%' }}
                size="large"
                optionLabelProp="label"
              >
                {priorityOptions.map(option => (
                  <Option key={option.value} value={option.value} label={option.label}>
                    <Space>
                      {getPriorityTag(option.value as Priority)}
                      {option.value === 'urgent' && (
                        <Tag color="red" style={{ animation: 'pulse-urgent 2s infinite' }}>
                          ⚡ 紧急处理
                        </Tag>
                      )}
                    </Space>
                  </Option>
                ))}
              </Select>
              <div style={{ marginTop: '8px', fontSize: '12px', color: '#9ca3af' }}>
                选择内容的重要程度，紧急内容会有特殊提醒标识
              </div>
            </div>

            <Divider />

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '12px', 
                fontWeight: 500, 
                color: '#374151' 
              }}>
                <Space>
                  <TagsOutlined style={{ color: '#667eea' }} />
                  <span>标签分类</span>
                </Space>
              </label>
              
              {tagsLoading ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Spin />
                </div>
              ) : allTags.length === 0 ? (
                <div style={{ 
                  padding: '20px', 
                  background: '#fafafa', 
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <TagsOutlined style={{ fontSize: '24px', color: '#d1d5db' }} />
                  <div style={{ marginTop: '8px', color: '#9ca3af', fontSize: '13px' }}>
                    暂无标签，创建内容后可在内容详情页添加标签
                  </div>
                </div>
              ) : (
                <div>
                  <Select
                    mode="multiple"
                    allowClear
                    placeholder="选择标签（可多选）"
                    value={selectedTags}
                    onChange={handleTagChange}
                    style={{ width: '100%' }}
                    size="large"
                    tokenSeparators={[',']}
                    optionLabelProp="label"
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
                    {allTags.map(tag => (
                      <Option key={tag.id} value={tag.id} label={tag.name}>
                        <Space>
                          <div 
                            style={{ 
                              width: '12px', 
                              height: '12px', 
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
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#9ca3af' }}>
                    为内容添加标签，方便后续筛选和管理
                  </div>
                </div>
              )}
            </div>

            {selectedTags.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <Divider />
                <div>
                  <div style={{ marginBottom: '8px', color: '#6b7280', fontSize: '13px' }}>
                    已选择 {selectedTags.length} 个标签：
                  </div>
                  <Space wrap>
                    {selectedTags.map(tagId => {
                      const tag = allTags.find(t => t.id === tagId);
                      return tag ? (
                        <Tag 
                          key={tagId}
                          color={tag.color ? `${tag.color}20` : undefined}
                          style={{ 
                            color: tag.color || undefined,
                            border: tag.color ? `1px solid ${tag.color}40` : undefined
                          }}
                        >
                          {tag.name}
                        </Tag>
                      ) : null;
                    })}
                  </Space>
                </div>
              </div>
            )}
          </Card>

          <Card 
            style={{ marginTop: '24px' }}
            bodyStyle={{ padding: '16px' }}
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center' 
              }}>
                <span style={{ color: '#6b7280' }}>当前优先级</span>
                {getPriorityTag(priority)}
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center' 
              }}>
                <span style={{ color: '#6b7280' }}>已选标签</span>
                <Tag color={selectedTags.length > 0 ? 'blue' : 'default'}>
                  {selectedTags.length} 个
                </Tag>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </LayoutContent>
  );
};

export default AddContentPage;
