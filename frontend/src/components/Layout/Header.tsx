import React from 'react';
import { Layout, Menu, Button } from 'antd';
import { 
  HomeOutlined, 
  ClusterOutlined, 
  FileTextOutlined, 
  PlusOutlined 
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header } = Layout;

const AppHeader: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '信息流',
    },
    {
      key: '/clusters',
      icon: <ClusterOutlined />,
      label: '聚类视图',
    },
    {
      key: '/summaries',
      icon: <FileTextOutlined />,
      label: '总结页',
    },
  ];

  return (
    <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px' }}>
      <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', marginRight: '40px' }}>
        信息摄取与总结系统
      </div>
      <Menu
        theme="dark"
        mode="horizontal"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ flex: 1, minWidth: 0 }}
      />
      <Button 
        type="primary" 
        icon={<PlusOutlined />}
        onClick={() => navigate('/add-content')}
        style={{ marginLeft: '20px' }}
      >
        添加内容
      </Button>
    </Header>
  );
};

export default AppHeader;
