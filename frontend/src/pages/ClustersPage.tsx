import React, { useEffect, useState } from 'react';
import { Layout, Card, List, Button, Tag, Empty, Spin, message, Modal, Input, Popconfirm, Row, Col, Statistic, Space, Tooltip, Select } from 'antd';
import { 
  ClusterOutlined, 
  PlusOutlined, 
  DeleteOutlined, 
  ReloadOutlined,
  EyeOutlined,
  UnorderedListOutlined,
  ArrowLeftOutlined,
  EditOutlined
} from '@ant-design/icons';
import { Cluster, Content } from '../types';
import ContentCard from '../components/Content/ContentCard';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const { Content: LayoutContent } = Layout;
const { Option } = Select;

const ClustersPage: React.FC = () => {
  const navigate = useNavigate();
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newClusterName, setNewClusterName] = useState('');
  const [newClusterDesc, setNewClusterDesc] = useState('');

  const fetchClusters = async () => {
    try {
      setLoading(true);
      const response = await api.clusters.getAll();
      setClusters(response.data);
    } catch (error) {
      message.error('获取聚类列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClusters();
  }, []);

  const handleClusterClick = async (cluster: Cluster) => {
    try {
      setLoading(true);
      const response = await api.clusters.getById(cluster.id);
      setSelectedCluster(response.data);
    } catch (error) {
      message.error('获取聚类详情失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRunClustering = async () => {
    try {
      setActionLoading(true);
      await api.clusters.runClustering(5);
      message.success('聚类完成');
      fetchClusters();
    } catch (error) {
      message.error('聚类失败，请确保有足够的内容');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCluster = async () => {
    if (!newClusterName.trim()) {
      message.warning('请输入聚类名称');
      return;
    }
    
    try {
      setActionLoading(true);
      await api.clusters.create({
        name: newClusterName,
        description: newClusterDesc || undefined
      });
      message.success('聚类创建成功');
      setCreateModalVisible(false);
      setNewClusterName('');
      setNewClusterDesc('');
      fetchClusters();
    } catch (error) {
      message.error('创建失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCluster = async (clusterId: number) => {
    try {
      await api.clusters.delete(clusterId);
      message.success('删除成功');
      if (selectedCluster?.id === clusterId) {
        setSelectedCluster(null);
      }
      fetchClusters();
    } catch (error) {
      message.error('删除失败');
    }
  };

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="聚类总数"
              value={clusters.length}
              prefix={<ClusterOutlined />}
              valueStyle={{ color: '#667eea' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <Statistic
              title="总内容数"
              value={clusters.reduce((sum, c) => sum + (c.contents?.length || 0), 0)}
              prefix={<UnorderedListOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable>
            <div style={{ textAlign: 'center' }}>
              <Button 
                type="primary" 
                size="large"
                icon={<ReloadOutlined />}
                loading={actionLoading}
                onClick={handleRunClustering}
              >
                自动聚类
              </Button>
            </div>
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
                新建聚类
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <div style={{ display: 'flex', gap: '24px' }}>
        <Card 
          title={
            <Space>
              <ClusterOutlined style={{ color: '#667eea' }} />
              <span>聚类列表</span>
            </Space>
          }
          style={{ width: '320px', flexShrink: 0 }}
          bodyStyle={{ padding: 0 }}
        >
          <Spin spinning={loading}>
            {clusters.length === 0 ? (
              <Empty 
                description={
                  <div>
                    <p>暂无聚类</p>
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />}
                      onClick={() => setCreateModalVisible(true)}
                      style={{ marginTop: '12px' }}
                    >
                      创建第一个聚类
                    </Button>
                  </div>
                }
                style={{ padding: '60px 20px' }}
              />
            ) : (
              <List
                dataSource={clusters}
                renderItem={(cluster) => (
                  <List.Item
                    onClick={() => handleClusterClick(cluster)}
                    className="fade-in"
                    style={{ 
                      cursor: 'pointer',
                      padding: '16px 20px',
                      background: selectedCluster?.id === cluster.id 
                        ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)' 
                        : 'transparent',
                      borderBottom: '1px solid #f0f0f0',
                      borderLeft: selectedCluster?.id === cluster.id ? '3px solid #667eea' : '3px solid transparent'
                    }}
                    actions={[
                      <Popconfirm
                        title="确定删除此聚类？"
                        description="此操作将永久删除该聚类，已关联的内容不会被删除。确定继续吗？"
                        onConfirm={() => handleDeleteCluster(cluster.id)}
                        okText="确定删除"
                        okType="danger"
                        cancelText="取消"
                      >
                        <DeleteOutlined key="delete" style={{ color: '#ff4d4f' }} />
                      </Popconfirm>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '12px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <ClusterOutlined style={{ fontSize: '24px', color: 'white' }} />
                        </div>
                      }
                      title={
                        <span style={{ fontWeight: 600, color: '#1f2937' }}>
                          {cluster.name}
                        </span>
                      }
                      description={
                        <div>
                          <Tag 
                            color="blue" 
                            style={{ 
                              background: '#dbeafe', 
                              color: '#1d4ed8',
                              border: 'none'
                            }}
                          >
                            {cluster.contents?.length || 0} 个内容
                          </Tag>
                          {cluster.description && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#9ca3af', 
                              marginTop: '4px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {cluster.description}
                            </div>
                          )}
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
              {selectedCluster && (
                <Button 
                  type="text" 
                  icon={<ArrowLeftOutlined />}
                  onClick={() => setSelectedCluster(null)}
                  style={{ marginRight: '8px' }}
                />
              )}
              <EyeOutlined style={{ color: '#667eea' }} />
              <span>{selectedCluster ? selectedCluster.name : '聚类详情'}</span>
            </Space>
          }
          style={{ flex: 1 }}
        >
          <Spin spinning={loading}>
            {!selectedCluster ? (
              <Empty 
                description={
                  <div>
                    <p>请从左侧选择一个聚类查看详情</p>
                    <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '8px' }}>
                      或点击"新建聚类"创建您的第一个聚类
                    </p>
                  </div>
                }
                style={{ padding: '60px 20px' }}
              />
            ) : (
              <div className="fade-in">
                {selectedCluster.description && (
                  <Card 
                    type="inner" 
                    title="聚类描述"
                    style={{ marginBottom: '24px' }}
                    headStyle={{ background: '#fafafa', fontWeight: 600 }}
                  >
                    <p style={{ margin: 0, color: '#4b5563', lineHeight: '1.8' }}>
                      {selectedCluster.description}
                    </p>
                  </Card>
                )}
                
                <Card 
                  type="inner"
                  title={
                    <Space>
                      <UnorderedListOutlined style={{ color: '#667eea' }} />
                      <span>包含内容 ({selectedCluster.contents?.length || 0})</span>
                    </Space>
                  }
                  headStyle={{ background: '#fafafa', fontWeight: 600 }}
                >
                  {!selectedCluster.contents || selectedCluster.contents.length === 0 ? (
                    <Empty 
                      description="此聚类暂无内容，可以通过自动聚类或手动添加内容到该聚类"
                      style={{ padding: '40px 20px' }}
                    />
                  ) : (
                    <div className="content-grid">
                      {selectedCluster.contents.map(content => (
                        <ContentCard 
                          key={content.id} 
                          content={content} 
                          showActions={false}
                        />
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}
          </Spin>
        </Card>
      </div>

      <Modal
        title={
          <Space>
            <PlusOutlined style={{ color: '#667eea' }} />
            <span>新建聚类</span>
          </Space>
        }
        open={createModalVisible}
        onOk={handleCreateCluster}
        onCancel={() => setCreateModalVisible(false)}
        confirmLoading={actionLoading}
        okText="创建"
        cancelText="取消"
      >
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151' }}>
            聚类名称 <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <Input
            placeholder="请输入聚类名称，例如：技术文章、读书笔记"
            value={newClusterName}
            onChange={(e) => setNewClusterName(e.target.value)}
            size="large"
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151' }}>
            描述（可选）
          </label>
          <Input.TextArea
            placeholder="请输入聚类描述，说明这个聚类的用途或包含的内容类型..."
            rows={3}
            value={newClusterDesc}
            onChange={(e) => setNewClusterDesc(e.target.value)}
            showCount
            maxLength={200}
          />
        </div>
      </Modal>
    </LayoutContent>
  );
};

export default ClustersPage;
