import React, { useEffect, useState } from 'react';
import { Layout, Row, Col, Empty, Spin, Input, Select, message } from 'antd';
import { Content } from '../types';
import ContentCard from '../components/Content/ContentCard';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { Search } = Input;
const { Option } = Select;

const HomePage: React.FC = () => {
  const [contents, setContents] = useState<Content[]>([]);
  const [filteredContents, setFilteredContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [sourceType, setSourceType] = useState<string | undefined>();

  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await api.contents.getAll();
      setContents(response.data);
      setFilteredContents(response.data);
    } catch (error) {
      message.error('获取内容列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContents();
  }, []);

  useEffect(() => {
    let result = [...contents];
    
    if (searchText) {
      const lower = searchText.toLowerCase();
      result = result.filter(
        c => c.title.toLowerCase().includes(lower) || 
             c.content.toLowerCase().includes(lower)
      );
    }
    
    if (sourceType) {
      result = result.filter(c => c.source_type === sourceType);
    }
    
    setFilteredContents(result);
  }, [searchText, sourceType, contents]);

  return (
    <LayoutContent style={{ padding: '24px', background: '#f0f2f5' }}>
      <div style={{ marginBottom: '24px' }}>
        <Row gutter={16}>
          <Col xs={24} md={16}>
            <Search
              placeholder="搜索内容..."
              allowClear
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} md={8}>
            <Select
              placeholder="筛选来源类型"
              allowClear
              style={{ width: '100%' }}
              onChange={setSourceType}
            >
              <Option value="text">文本</Option>
              <Option value="url">URL</Option>
            </Select>
          </Col>
        </Row>
      </div>

      <Spin spinning={loading}>
        {filteredContents.length === 0 ? (
          <Empty description="暂无内容，点击右上角“添加内容”开始收集" />
        ) : (
          <Row gutter={[16, 16]}>
            {filteredContents.map(content => (
              <Col xs={24} sm={12} lg={8} key={content.id}>
                <ContentCard content={content} onUpdate={fetchContents} />
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </LayoutContent>
  );
};

export default HomePage;
