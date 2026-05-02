import React, { useEffect, useState } from 'react';
import { Layout, Card, List, Button, Tag, Empty, Spin, message, Modal, Input, Popconfirm } from 'antd';
import { 
  ClusterOutlined, 
  PlusOutlined, 
  DeleteOutlined, 
  ReloadOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Cluster, Content } from '../types';
import ContentCard from '../components/Content/ContentCard';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const { Content: LayoutContent } = Layout;
const { Meta } = Card;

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
    <LayoutContent style={{ padding: '24px', background: '#f0f2f5' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>主题聚类</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button 
            icon={<ReloadOutlined />}
            loading={actionLoading}
            onClick={handleRunClustering}
          >
            自动聚类
          </Button>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setCreateModalVisible(true)}
          >
            新建聚类
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        <Card 
          title="聚类列表" 
          style={{ width: '300px', flexShrink: 0 }}
          bodyStyle={{ padding: 0 }}
        >
          <Spin spinning={loading}>
            {clusters.length === 0 ? (
              <Empty 
                description="暂无聚类" 
                style={{ padding: '24px' }}
              />
            ) : (
              <List
                dataSource={clusters}
                renderItem={(cluster) => (
                  <List.Item
                    onClick={() => handleClusterClick(cluster)}
                    style={{ 
                      cursor: 'pointer',
                      padding: '12px 16px',
                      background: selectedCluster?.id === cluster.id ? '#e6f7ff' : 'transparent',
                      borderBottom: '1px solid #f0f0f0'
                    }}
                    actions={[
                      <Popconfirm
                        title="确定删除此聚类？"
                        onConfirm={() => handleDeleteCluster(cluster.id)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <DeleteOutlined key="delete" style={{ color: '#ff4d4f' }} />
                      </Popconfirm>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<ClusterOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                      title={cluster.name}
                      description={
                        <Tag color="blue">
                          {cluster.contents?.length || 0} 个内容
                        </Tag>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Spin>
        </Card>

        <Card 
          title={selectedCluster ? selectedCluster.name : '聚类详情'}
          style={{ flex: 1 }}
        >
          <Spin spinning={loading}>
            {!selectedCluster ? (
              <Empty description="请从左侧选择一个聚类查看详情" />
            ) : (
              <div>
                {selectedCluster.description && (
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ marginBottom: '8px' }}>描述</h4>
                    <p style={{ color: '#666' }}>{selectedCluster.description}</p>
                  </div>
                )}
                
                <div>
                  <h4 style={{ marginBottom: '16px' }}>
                    包含内容 ({selectedCluster.contents?.length || 0})
                  </h4>
                  {!selectedCluster.contents || selectedCluster.contents.length === 0 ? (
                    <Empty description="此聚类暂无内容" />
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
                      {selectedCluster.contents.map(content => (
                        <ContentCard 
                          key={content.id} 
                          content={content} 
                          showActions={false}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </Spin>
        </Card>
      </div>

      <Modal
        title="新建聚类"
        open={createModalVisible}
        onOk={handleCreateCluster}
        onCancel={() => setCreateModalVisible(false)}
        confirmLoading={actionLoading}
        okText="创建"
        cancelText="取消"
      >
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px' }}>聚类名称 *</label>
          <Input
            placeholder="请输入聚类名称"
            value={newClusterName}
            onChange={(e) => setNewClusterName(e.target.value)}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px' }}>描述</label>
          <Input.TextArea
            placeholder="请输入聚类描述（可选）"
            rows={3}
            value={newClusterDesc}
            onChange={(e) => setNewClusterDesc(e.target.value)}
          />
        </div>
      </Modal>
    </LayoutContent>
  );
};

export default ClustersPage;
