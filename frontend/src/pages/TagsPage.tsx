import React, { useEffect, useState } from 'react';
import { Layout, Card, List, Button, Modal, Input, message, Empty, Spin, Row, Col, Statistic, Tag, Popconfirm, Space, Popover, Form, ColorPicker } from 'antd';
import { 
  TagsOutlined, 
  PlusOutlined, 
  DeleteOutlined, 
  EditOutlined,
  UnorderedListOutlined,
  FireOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { Tag as TagType } from '../types';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { TextArea } = Input;
const { Option } = ColorPicker;

const defaultColors = [
  { name: '蓝色', color: '#3b82f6' },
  { name: '绿色', color: '#10b981' },
  { name: '橙色', color: '#f59e0b' },
  { name: '红色', color: '#ef4444' },
  { name: '紫色', color: '#8b5cf6' },
  { name: '粉色', color: '#ec4899' },
  { name: '青色', color: '#06b6d4' },
  { name: '靛蓝', color: '#6366f1' },
];

const TagsPage: React.FC = () => {
  const [tags, setTags] = useState<TagType[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedTag, setSelectedTag] = useState<TagType | null>(null);
  const [form] = Form.useForm();

  const fetchTags = async () => {
    try {
      setLoading(true);
      const response = await api.tags.getAll();
      setTags(response.data);
    } catch (error) {
      message.error('获取标签列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const filteredTags = tags.filter(tag => 
    tag.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleCreateTag = async (values: any) => {
    try {
      const color = typeof values.color === 'string' ? values.color : values.color?.toHexString() || '#3b82f6';
      await api.tags.create({
        name: values.name,
        color: color,
        description: values.description || undefined
      });
      message.success('标签创建成功');
      setCreateModalVisible(false);
      form.resetFields();
      fetchTags();
    } catch (error) {
      message.error('创建失败');
    }
  };

  const handleEditTag = async (values: any) => {
    if (!selectedTag) return;
    
    try {
      const color = typeof values.color === 'string' ? values.color : values.color?.toHexString() || selectedTag.color;
      await api.tags.update(selectedTag.id, {
        name: values.name,
        color: color,
        description: values.description || undefined
      });
      message.success('标签更新成功');
      setEditModalVisible(false);
      setSelectedTag(null);
      form.resetFields();
      fetchTags();
    } catch (error) {
      message.error('更新失败');
    }
  };

  const handleDeleteTag = async (tagId: number) => {
    try {
      await api.tags.delete(tagId);
      message.success('删除成功');
      fetchTags();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const openEditModal = (tag: TagType) => {
    setSelectedTag(tag);
    form.setFieldsValue({
      name: tag.name,
      color: tag.color,
      description: tag.description || ''
    });
    setEditModalVisible(true);
  };

  const getTotalUsage = () => {
    return tags.reduce((sum, tag) => sum + (tag.usage_count || 0), 0);
  };

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="标签总数"
              value={tags.length}
              prefix={<TagsOutlined />}
              valueStyle={{ color: '#667eea' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="使用次数"
              value={getTotalUsage()}
              prefix={<UnorderedListOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="热门标签"
              value={tags.filter(t => (t.usage_count || 0) > 0).length}
              prefix={<FireOutlined />}
              valueStyle={{ color: '#f59e0b' }}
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
                onClick={() => {
                  form.resetFields();
                  form.setFieldsValue({ color: '#3b82f6' });
                  setCreateModalVisible(true);
                }}
              >
                新建标签
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <TagsOutlined style={{ color: '#667eea' }} />
            <span>标签管理</span>
          </Space>
        }
        extra={
          <Input.Search
            placeholder="搜索标签..."
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }}
            prefix={<SearchOutlined />}
          />
        }
      >
        <Spin spinning={loading}>
          {filteredTags.length === 0 ? (
            <Empty 
              description={
                <div>
                  <p>{searchText ? '未找到匹配的标签' : '暂无标签'}</p>
                  {!searchText && (
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />}
                      onClick={() => setCreateModalVisible(true)}
                    >
                      创建第一个标签
                    </Button>
                  )}
                </div>
              }
              style={{ padding: '60px 20px' }}
            />
          ) : (
            <List
              grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 4 }}
              dataSource={filteredTags}
              renderItem={(tag) => (
                <List.Item className="bounce-in">
                  <Card
                    hoverable
                    style={{
                      borderTop: `4px solid ${tag.color}`,
                      position: 'relative'
                    }}
                    actions={[
                      <EditOutlined 
                        key="edit" 
                        onClick={() => openEditModal(tag)}
                      />,
                      <Popconfirm
                        title="确定删除此标签？"
                        description={tag.usage_count && tag.usage_count > 0 
                          ? `此标签正被 ${tag.usage_count} 个内容使用，删除后将移除所有关联。确定继续吗？`
                          : '此操作将永久删除该标签。'
                        }
                        onConfirm={() => handleDeleteTag(tag.id)}
                        okText="确定删除"
                        okType="danger"
                        cancelText="取消"
                      >
                        <DeleteOutlined key="delete" style={{ color: '#ff4d4f' }} />
                      </Popconfirm>
                    ]}
                  >
                    <Card.Meta
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div 
                            style={{ 
                              width: '12px', 
                              height: '12px', 
                              borderRadius: '50%', 
                              background: tag.color 
                            }} 
                          />
                          <span style={{ fontWeight: 600 }}>{tag.name}</span>
                        </div>
                      }
                      description={
                        <div>
                          {tag.description && (
                            <div style={{ 
                              marginBottom: '8px', 
                              color: '#6b7280',
                              fontSize: '13px'
                            }}>
                              {tag.description}
                            </div>
                          )}
                          <Tag 
                            color={tag.color ? `${tag.color}20` : undefined}
                            style={{ 
                              color: tag.color || undefined,
                              border: `1px solid ${tag.color}40`
                            }}
                          >
                            使用 {tag.usage_count || 0} 次
                          </Tag>
                          <div style={{ 
                            marginTop: '8px', 
                            fontSize: '12px', 
                            color: '#9ca3af' 
                          }}>
                            创建于 {new Date(tag.created_at).toLocaleDateString('zh-CN')}
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </List.Item>
              )}
            />
          )}
        </Spin>
      </Card>

      <Modal
        title="新建标签"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        onOk={() => form.submit()}
        okText="创建"
        cancelText="取消"
        confirmLoading={loading}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateTag}
          initialValues={{ color: '#3b82f6' }}
        >
          <Form.Item
            name="name"
            label="标签名称"
            rules={[{ required: true, message: '请输入标签名称' }]}
          >
            <Input placeholder="请输入标签名称" />
          </Form.Item>

          <Form.Item
            name="color"
            label="标签颜色"
          >
            <ColorPicker
              showText
              style={{ width: '100%' }}
              presets={[
                {
                  label: '推荐颜色',
                  colors: defaultColors.map(c => c.color)
                }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述（可选）"
          >
            <TextArea
              rows={3}
              placeholder="请输入标签描述"
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="编辑标签"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setSelectedTag(null);
        }}
        onOk={() => form.submit()}
        okText="保存"
        cancelText="取消"
        confirmLoading={loading}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditTag}
        >
          <Form.Item
            name="name"
            label="标签名称"
            rules={[{ required: true, message: '请输入标签名称' }]}
          >
            <Input placeholder="请输入标签名称" />
          </Form.Item>

          <Form.Item
            name="color"
            label="标签颜色"
          >
            <ColorPicker
              showText
              style={{ width: '100%' }}
              presets={[
                {
                  label: '推荐颜色',
                  colors: defaultColors.map(c => c.color)
                }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述（可选）"
          >
            <TextArea
              rows={3}
              placeholder="请输入标签描述"
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </LayoutContent>
  );
};

export default TagsPage;
