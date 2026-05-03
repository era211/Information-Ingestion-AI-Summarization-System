import React from 'react';
import { Layout, Menu, Card, Statistic } from 'antd';
import { 
  BookOutlined, 
  ClusterOutlined, 
  FileTextOutlined,
  CalendarOutlined,
  TagsOutlined,
  SearchOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Sider } = Layout;

interface SidebarProps {
  stats?: {
    contents: number;
    clusters: number;
    summaries: number;
  };
}

const AppSidebar: React.FC<SidebarProps> = ({ stats }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/search',
      icon: <SearchOutlined />,
      label: '关键词搜索',
    },
    {
      key: '/',
      icon: <BookOutlined />,
      label: '所有内容',
    },
    {
      key: '/tags',
      icon: <TagsOutlined />,
      label: '标签管理',
    },
    {
      key: '/clusters',
      icon: <ClusterOutlined />,
      label: '主题聚类',
    },
    {
      key: '/summaries',
      icon: <FileTextOutlined />,
      label: '总结列表',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
  ];

  return (
    <Sider width={240} style={{ background: '#fff', padding: '20px' }}>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ marginBottom: '20px' }}
      />
      
      <Card size="small" title="系统统计">
        <Statistic 
          title="内容数量" 
          value={stats?.contents || 0} 
          prefix={<BookOutlined />} 
          style={{ marginBottom: '12px' }}
        />
        <Statistic 
          title="聚类数量" 
          value={stats?.clusters || 0} 
          prefix={<ClusterOutlined />} 
          style={{ marginBottom: '12px' }}
        />
        <Statistic 
          title="总结数量" 
          value={stats?.summaries || 0} 
          prefix={<CalendarOutlined />}
        />
      </Card>
    </Sider>
  );
};

export default AppSidebar;
