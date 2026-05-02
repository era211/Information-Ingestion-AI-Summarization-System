import React, { useState } from 'react';
import { Layout, Card, Form, Input, Select, Button, message, Tabs } from 'antd';
import { ArrowLeftOutlined, GlobalOutlined, FileTextOutlined, LoadingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const AddContentPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('text');

  const handleTextSubmit = async (values: { title: string; content: string }) => {
    try {
      setLoading(true);
      await api.contents.create({
        title: values.title,
        content: values.content,
        source_type: 'text'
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
      await api.contents.parseUrl(values.url);
      message.success('URL解析并添加成功');
      navigate('/');
    } catch (error) {
      message.error('URL解析失败，请检查URL是否有效');
    } finally {
      setLoading(false);
    }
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

      <Card title="添加新内容">
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane 
            tab={
              <span>
                <FileTextOutlined />
                文本输入
              </span>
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
                label="标题"
                rules={[{ required: true, message: '请输入标题' }]}
              >
                <Input placeholder="请输入内容标题" />
              </Form.Item>

              <Form.Item
                name="content"
                label="内容"
                rules={[{ required: true, message: '请输入内容' }]}
              >
                <TextArea 
                  rows={12} 
                  placeholder="请输入文章、笔记或其他文本内容..."
                  showCount
                  maxLength={50000}
                />
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  size="large"
                  icon={loading ? <LoadingOutlined /> : undefined}
                  loading={loading}
                >
                  保存内容
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          <TabPane 
            tab={
              <span>
                <GlobalOutlined />
                URL链接
              </span>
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
                label="网页链接"
                rules={[
                  { required: true, message: '请输入URL' },
                  { type: 'url', message: '请输入有效的URL地址' }
                ]}
                help="系统将自动解析网页标题和内容"
              >
                <Input 
                  placeholder="请输入网页URL，例如：https://example.com/article"
                  prefix={<GlobalOutlined />}
                />
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  size="large"
                  icon={loading ? <LoadingOutlined /> : undefined}
                  loading={loading}
                >
                  解析并保存
                </Button>
              </Form.Item>
            </Form>

            <Card type="inner" title="使用说明" style={{ marginTop: '24px' }}>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                <li>支持解析大部分网页的标题和正文内容</li>
                <li>自动过滤广告、导航栏等无关内容</li>
                <li>解析后的内容可以进行AI摘要和主题聚类</li>
                <li>部分网站可能因反爬机制无法正常解析</li>
              </ul>
            </Card>
          </TabPane>
        </Tabs>
      </Card>
    </LayoutContent>
  );
};

export default AddContentPage;
