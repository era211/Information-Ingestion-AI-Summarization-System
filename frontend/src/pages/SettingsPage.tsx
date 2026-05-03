import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Card, 
  Form, 
  Input, 
  Select, 
  Button, 
  message, 
  Row, 
  Col, 
  Space, 
  Tag, 
  Divider, 
  Alert,
  Typography,
  Slider,
  Spin,
  Statistic
} from 'antd';
import { 
  SettingOutlined, 
  SaveOutlined, 
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
  InfoCircleOutlined,
  ApiOutlined,
  KeyOutlined,
  GlobalOutlined
} from '@ant-design/icons';
import { 
  ModelConfigResponse, 
  ModelProvider, 
  ModelConfigUpdate,
  ModelProviderInfo,
  TestConnectionRequest
} from '../types';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { Option } = Select;
const { Title, Text, Paragraph } = Typography;

const SettingsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const [testing, setTesting] = useState<boolean>(false);
  const [currentConfig, setCurrentConfig] = useState<ModelConfigResponse | null>(null);
  const [providers, setProviders] = useState<ModelProviderInfo[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<ModelProvider>('openai');
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [providersLoading, setProvidersLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchProviders();
    fetchCurrentConfig();
  }, []);

  const fetchProviders = async () => {
    try {
      setProvidersLoading(true);
      const response = await api.config.getProviders();
      setProviders(response.data.providers);
    } catch (error) {
      console.error('Failed to fetch providers:', error);
    } finally {
      setProvidersLoading(false);
    }
  };

  const fetchCurrentConfig = async () => {
    try {
      setLoading(true);
      const response = await api.config.getModelConfig();
      const config = response.data;
      setCurrentConfig(config);
      
      const provider = providers.find(p => p.value === config.provider);
      if (provider) {
        setSelectedProvider(config.provider as ModelProvider);
      }
      
      form.setFieldsValue({
        provider: config.provider,
        model_name: config.model_name,
        api_version: config.api_version || undefined,
        max_tokens: config.max_tokens,
        temperature: config.temperature
      });
    } catch (error) {
      console.error('Failed to fetch config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProviderChange = (value: string) => {
    setSelectedProvider(value as ModelProvider);
    setTestResult(null);
    
    const provider = providers.find(p => p.value === value);
    if (provider) {
      form.setFieldsValue({
        model_name: provider.default_model
      });
    }
  };

  const getCurrentProviderInfo = (): ModelProviderInfo | undefined => {
    return providers.find(p => p.value === selectedProvider);
  };

  const isFieldRequired = (fieldName: string): boolean => {
    const provider = getCurrentProviderInfo();
    return provider?.required_fields.includes(fieldName) || false;
  };

  const isFieldOptional = (fieldName: string): boolean => {
    const provider = getCurrentProviderInfo();
    return provider?.optional_fields.includes(fieldName) || false;
  };

  const handleSave = async (values: any) => {
    try {
      setLoading(true);
      setTestResult(null);
      
      const updateData: ModelConfigUpdate = {
        provider: values.provider as ModelProvider,
        model_name: values.model_name,
        max_tokens: values.max_tokens,
        temperature: values.temperature
      };
      
      if (values.api_key && values.api_key.trim()) {
        updateData.api_key = values.api_key.trim();
      }
      
      if (values.api_base && values.api_base.trim()) {
        updateData.api_base = values.api_base.trim();
      }
      
      if (values.api_version && values.api_version.trim()) {
        updateData.api_version = values.api_version.trim();
      }
      
      await api.config.updateModelConfig(updateData);
      
      message.success('配置已保存成功！');
      await fetchCurrentConfig();
      
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.message || '保存失败，请重试';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      setTestResult(null);
      
      const values = form.getFieldsValue();
      
      const testData: TestConnectionRequest = {
        provider: values.provider as ModelProvider,
        model_name: values.model_name
      };
      
      if (values.api_key && values.api_key.trim()) {
        testData.api_key = values.api_key.trim();
      } else if (currentConfig?.api_key_configured) {
        testData.api_key = undefined;
      }
      
      if (values.api_base && values.api_base.trim()) {
        testData.api_base = values.api_base.trim();
      }
      
      if (values.api_version && values.api_version.trim()) {
        testData.api_version = values.api_version.trim();
      }
      
      const response = await api.config.testConnection(testData);
      const result = response.data;
      
      setTestResult({
        success: result.success,
        message: result.message
      });
      
      if (result.success) {
        message.success('连接测试成功！');
      } else {
        message.error('连接测试失败');
      }
      
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.message || '连接测试失败';
      setTestResult({
        success: false,
        message: errorMsg
      });
      message.error(errorMsg);
    } finally {
      setTesting(false);
    }
  };

  const handleReset = async () => {
    try {
      setLoading(true);
      await api.config.resetModelConfig();
      message.success('配置已重置为默认值');
      await fetchCurrentConfig();
      setTestResult(null);
    } catch (error) {
      message.error('重置失败');
    } finally {
      setLoading(false);
    }
  };

  const currentProvider = getCurrentProviderInfo();

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space>
                <SettingOutlined style={{ color: '#667eea' }} />
                <span>大模型配置</span>
              </Space>
            }
          >
            <Alert
              message="配置说明"
              description={
                <div>
                  <Paragraph style={{ margin: 0 }}>
                    在此页面配置您的大模型 API 密钥和参数。配置将保存在服务器的配置文件中。
                  </Paragraph>
                  <Paragraph style={{ margin: '8px 0 0 0' }}>
                    支持的提供商：OpenAI、Azure OpenAI、Anthropic Claude、以及兼容 OpenAI API 格式的自定义端点。
                  </Paragraph>
                </div>
              }
              type="info"
              showIcon
              style={{ marginBottom: '24px' }}
            />

            {currentConfig && (
              <Card 
                size="small" 
                style={{ marginBottom: '24px', background: '#fafafa' }}
              >
                <Row gutter={[24, 8]}>
                  <Col xs={12} sm={6}>
                    <Statistic 
                      title="当前提供商" 
                      value={providers.find(p => p.value === currentConfig.provider)?.label || currentConfig.provider}
                      prefix={<ApiOutlined />}
                    />
                  </Col>
                  <Col xs={12} sm={6}>
                    <Statistic 
                      title="模型名称" 
                      value={currentConfig.model_name}
                      prefix={<KeyOutlined />}
                    />
                  </Col>
                  <Col xs={12} sm={6}>
                    <Statistic 
                      title="API密钥" 
                      value={currentConfig.api_key_configured ? '已配置' : '未配置'}
                      valueStyle={{ color: currentConfig.api_key_configured ? '#52c41a' : '#faad14' }}
                      prefix={currentConfig.api_key_configured ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
                    />
                  </Col>
                  <Col xs={12} sm={6}>
                    <Statistic 
                      title="API端点" 
                      value={currentConfig.api_base_configured ? '已配置' : '默认'}
                      prefix={<GlobalOutlined />}
                    />
                  </Col>
                </Row>
              </Card>
            )}

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSave}
              initialValues={{
                max_tokens: 2000,
                temperature: 0.7
              }}
            >
              <Form.Item
                name="provider"
                label={
                  <Space>
                    <span>模型提供商</span>
                    <Tag color="red">必填</Tag>
                  </Space>
                }
                rules={[{ required: true, message: '请选择模型提供商' }]}
              >
                <Select
                  size="large"
                  placeholder="选择模型提供商"
                  onChange={handleProviderChange}
                  loading={providersLoading}
                >
                  {providers.map(provider => (
                    <Option key={provider.value} value={provider.value}>
                      <Space direction="vertical" size={0} style={{ lineHeight: 1.3 }}>
                        <Text strong>{provider.label}</Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {provider.description}
                        </Text>
                      </Space>
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {currentProvider && currentProvider.popular_models.length > 0 && (
                <Form.Item
                  name="model_name"
                  label={
                    <Space>
                      <span>模型名称</span>
                      {isFieldRequired('model_name') && <Tag color="red">必填</Tag>}
                      {isFieldOptional('model_name') && <Tag color="blue">可选</Tag>}
                    </Space>
                  }
                  rules={[{ required: isFieldRequired('model_name'), message: '请输入模型名称' }]}
                  extra={
                    <Text type="secondary">
                      常用模型：{currentProvider.popular_models.join('、')}
                    </Text>
                  }
                >
                  <Select
                    size="large"
                    placeholder="选择或输入模型名称"
                    showSearch
                    allowClear
                    optionFilterProp="children"
                    dropdownMatchSelectWidth={false}
                  >
                    {currentProvider.popular_models.map(model => (
                      <Option key={model} value={model}>
                        {model}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              )}

              {(!currentProvider || currentProvider.popular_models.length === 0) && (
                <Form.Item
                  name="model_name"
                  label={
                    <Space>
                      <span>模型名称</span>
                      {isFieldRequired('model_name') && <Tag color="red">必填</Tag>}
                      {isFieldOptional('model_name') && <Tag color="blue">可选</Tag>}
                    </Space>
                  }
                  rules={[{ required: isFieldRequired('model_name'), message: '请输入模型名称' }]}
                >
                  <Input
                    size="large"
                    placeholder="例如：gpt-3.5-turbo、gpt-4、claude-3-sonnet"
                  />
                </Form.Item>
              )}

              <Form.Item
                name="api_key"
                label={
                  <Space>
                    <span>API 密钥</span>
                    {isFieldRequired('api_key') && <Tag color="red">必填</Tag>}
                    {isFieldOptional('api_key') && <Tag color="blue">可选（自定义端点）</Tag>}
                    {currentConfig?.api_key_configured && !isFieldRequired('api_key') && (
                      <Tag color="green">已配置</Tag>
                    )}
                  </Space>
                }
                rules={[{ required: false }]}
                extra={
                  <Space>
                    <Text type="secondary">
                      {currentConfig?.api_key_configured 
                        ? '如留空，将继续使用已保存的密钥。输入新值将覆盖现有配置。' 
                        : '输入您的 API 密钥'
                      }
                    </Text>
                    {currentConfig?.api_key_configured && (
                      <Tag color="green">密钥已保存</Tag>
                    )}
                  </Space>
                }
              >
                <Input.Password
                  size="large"
                  placeholder="请输入 API 密钥"
                  iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                />
              </Form.Item>

              {(isFieldRequired('api_base') || isFieldOptional('api_base')) && (
                <Form.Item
                  name="api_base"
                  label={
                    <Space>
                      <span>API 基础URL</span>
                      {isFieldRequired('api_base') && <Tag color="red">必填</Tag>}
                      {isFieldOptional('api_base') && <Tag color="blue">可选</Tag>}
                    </Space>
                  }
                  rules={[{ required: isFieldRequired('api_base'), message: isFieldRequired('api_base') ? '请输入 API 基础URL' : undefined }]}
                  extra={
                    <Text type="secondary">
                      {selectedProvider === 'azure' 
                        ? '例如：https://your-resource-name.openai.azure.com'
                        : selectedProvider === 'custom'
                        ? '例如：https://api.openai-proxy.com/v1'
                        : '留空则使用官方默认地址，例如用于代理或私有部署'
                      }
                    </Text>
                  }
                >
                  <Input
                    size="large"
                    placeholder="请输入 API 基础URL"
                  />
                </Form.Item>
              )}

              {(isFieldRequired('api_version') || isFieldOptional('api_version')) && (
                <Form.Item
                  name="api_version"
                  label={
                    <Space>
                      <span>API 版本</span>
                      {isFieldRequired('api_version') && <Tag color="red">必填</Tag>}
                      {isFieldOptional('api_version') && <Tag color="blue">可选</Tag>}
                    </Space>
                  }
                  extra={
                    <Text type="secondary">
                      主要用于 Azure OpenAI，例如：2024-02-15-preview
                    </Text>
                  }
                >
                  <Input
                    size="large"
                    placeholder="例如：2024-02-15-preview"
                  />
                </Form.Item>
              )}

              <Divider />

              <Title level={5}>高级参数</Title>

              <Form.Item
                name="max_tokens"
                label={
                  <Space>
                    <span>最大 Token 数</span>
                    <InfoCircleOutlined style={{ color: '#9ca3af' }} />
                  </Space>
                }
                extra={
                  <Text type="secondary">
                    控制模型生成的最大 token 数量
                  </Text>
                }
              >
                <Slider
                  min={500}
                  max={16000}
                  step={100}
                  marks={{
                    500: '500',
                    2000: '2000',
                    4000: '4000',
                    8000: '8000',
                    16000: '16000'
                  }}
                  tooltip={{ formatter: (value) => `${value} tokens` }}
                />
              </Form.Item>

              <Form.Item
                name="temperature"
                label={
                  <Space>
                    <span>温度 (Temperature)</span>
                    <InfoCircleOutlined style={{ color: '#9ca3af' }} />
                  </Space>
                }
                extra={
                  <Text type="secondary">
                    较低的值使输出更确定，较高的值使输出更随机
                  </Text>
                }
              >
                <Slider
                  min={0}
                  max={2}
                  step={0.1}
                  marks={{
                    0: '0 (精确)',
                    0.7: '0.7 (平衡)',
                    1: '1 (创意)',
                    2: '2 (极随机)'
                  }}
                  tooltip={{ formatter: (value) => value?.toFixed(1) }}
                />
              </Form.Item>

              <Divider />

              <Form.Item>
                <Space wrap>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    icon={<SaveOutlined />}
                    loading={loading}
                  >
                    保存配置
                  </Button>
                  <Button
                    size="large"
                    icon={testing ? <LoadingOutlined /> : <CheckCircleOutlined />}
                    onClick={handleTestConnection}
                    loading={testing}
                    disabled={!currentConfig?.api_key_configured && !form.getFieldValue('api_key')}
                  >
                    测试连接
                  </Button>
                  <Button
                    size="large"
                    icon={<ReloadOutlined />}
                    onClick={handleReset}
                    danger
                  >
                    重置配置
                  </Button>
                </Space>
              </Form.Item>
            </Form>

            {testResult && (
              <Alert
                message={testResult.success ? '连接测试成功' : '连接测试失败'}
                description={testResult.message}
                type={testResult.success ? 'success' : 'error'}
                showIcon
                icon={testResult.success ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={
              <Space>
                <InfoCircleOutlined style={{ color: '#667eea' }} />
                <span>配置说明</span>
              </Space>
            }
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <Text strong>OpenAI 配置示例</Text>
                <Paragraph style={{ marginTop: '8px', fontSize: '13px' }}>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>API 密钥：sk-xxx...</li>
                    <li>模型：gpt-3.5-turbo、gpt-4、gpt-4o</li>
                    <li>API 基础URL：留空使用默认</li>
                  </ul>
                </Paragraph>
              </div>

              <Divider />

              <div>
                <Text strong>Azure OpenAI 配置</Text>
                <Paragraph style={{ marginTop: '8px', fontSize: '13px' }}>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>API 密钥：Azure 提供的密钥</li>
                    <li>API 基础URL：https://your-resource.openai.azure.com</li>
                    <li>模型名称：部署名称（如 gpt-35-turbo）</li>
                    <li>API 版本：2024-02-15-preview</li>
                  </ul>
                </Paragraph>
              </div>

              <Divider />

              <div>
                <Text strong>Anthropic Claude</Text>
                <Paragraph style={{ marginTop: '8px', fontSize: '13px' }}>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>API 密钥：sk-ant-xxx...</li>
                    <li>模型：claude-3-opus、claude-3-sonnet</li>
                  </ul>
                </Paragraph>
              </div>

              <Divider />

              <div>
                <Text strong>自定义端点</Text>
                <Paragraph style={{ marginTop: '8px', fontSize: '13px' }}>
                  适用于兼容 OpenAI API 格式的服务，如：
                  <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
                    <li>API 代理服务</li>
                    <li>私有部署的模型</li>
                    <li>其他兼容服务</li>
                  </ul>
                </Paragraph>
              </div>

              <Divider />

              <Alert
                message="安全提示"
                description="API 密钥将保存在服务器的配置文件中，请确保服务器安全。"
                type="warning"
                showIcon
              />
            </Space>
          </Card>
        </Col>
      </Row>
    </LayoutContent>
  );
};

export default SettingsPage;