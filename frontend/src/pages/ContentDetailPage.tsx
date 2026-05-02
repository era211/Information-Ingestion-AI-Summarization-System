import React, { useEffect, useState } from 'react';
import { Layout, Card, Tag, Button, message, Spin, Descriptions, Divider } from 'antd';
import { 
  ArrowLeftOutlined, 
  GlobalOutlined,
  RobotOutlined,
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons';
import { Content } from '../types';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const { Content: LayoutContent } = Layout;

const ContentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchContent = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await api.contents.getById(parseInt(id));
      setContent(response.data);
    } catch (error) {
      message.error('获取内容详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [id]);

  const handleGenerateSummary = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await api.contents.generateSummary(parseInt(id));
      message.success('摘要生成成功');
      fetchContent();
    } catch (error) {
      message.error('摘要生成失败');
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

  const getSourceTypeTag = () => {
    if (!content) return null;
    if (content.source_type === 'url') {
      return <Tag icon={<GlobalOutlined />} color="blue">URL</Tag>;
    }
    return <Tag color="green">文本</Tag>;
  };

  return (
    <LayoutContent style={{ padding: '24px', background: '#f0f2f5' }}>
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate('/')}
        style={{ marginBottom: '16px' }}
      >
        返回列表
      </Button>

      <Spin spinning={loading}>
        {content && (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>
                  {content.title}
                  <span style={{ marginLeft: '12px' }}>
                    {getSourceTypeTag()}
                  </span>
                </h1>

                <Descriptions bordered column={2} size="small" style={{ marginBottom: '24px' }}>
                  <Descriptions.Item label="创建时间">
                    {new Date(content.created_at).toLocaleString('zh-CN')}
                  </Descriptions.Item>
                  <Descriptions.Item label="来源类型">
                    {content.source_type === 'url' ? 'URL链接' : '文本输入'}
                  </Descriptions.Item>
                  {content.source_url && (
                    <Descriptions.Item label="来源URL" span={2}>
                      <a href={content.source_url} target="_blank" rel="noopener noreferrer">
                        {content.source_url}
                      </a>
                    </Descriptions.Item>
                  )}
                  {content.updated_at && (
                    <Descriptions.Item label="更新时间">
                      {new Date(content.updated_at).toLocaleString('zh-CN')}
                    </Descriptions.Item>
                  )}
                </Descriptions>

                <Divider />

                {content.summary && (
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                      <Tag color="purple" icon={<RobotOutlined />} style={{ fontSize: '14px', padding: '4px 12px' }}>
                        AI 智能摘要
                      </Tag>
                    </div>
                    <Card size="small" style={{ background: '#f9f9f9' }}>
                      <p className="summary-text" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', margin: 0 }}>
                        {content.summary}
                      </p>
                    </Card>
                  </div>
                )}

                <div>
                  <h3 style={{ marginBottom: '12px' }}>原始内容</h3>
                  <Card size="small">
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>
                      {content.content}
                    </div>
                  </Card>
                </div>
              </div>

              <div style={{ marginLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {!content.summary && (
                  <Button 
                    type="primary" 
                    icon={<RobotOutlined />}
                    loading={actionLoading}
                    onClick={handleGenerateSummary}
                  >
                    生成摘要
                  </Button>
                )}
                <Button 
                  icon={<DeleteOutlined />}
                  danger
                  loading={actionLoading}
                  onClick={handleDelete}
                >
                  删除内容
                </Button>
              </div>
            </div>
          </Card>
        )}
      </Spin>
    </LayoutContent>
  );
};

export default ContentDetailPage;
