import React, { useState } from 'react';
import { 
  Layout, 
  Card, 
  Input, 
  Button, 
  Select, 
  message, 
  Row, 
  Col, 
  Space, 
  Tag, 
  Divider, 
  Spin, 
  Empty, 
  Result,
  Statistic,
  List,
  Typography,
  Collapse,
  Alert
} from 'antd';
import { 
  SearchOutlined, 
  GlobalOutlined, 
  FireOutlined, 
  FileTextOutlined,
  LoadingOutlined,
  CheckCircleOutlined,
  LinkOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { SearchResult, SummaryStyle } from '../types';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;
const { Title, Paragraph, Text } = Typography;

const summaryStyleOptions = [
  { value: 'comprehensive', label: '综合全面', color: 'blue', description: '提供详细的综合总结，包含背景信息和深度分析' },
  { value: 'concise', label: '简洁精炼', color: 'green', description: '高度浓缩，只保留最核心的信息' },
  { value: 'bullet', label: '要点式', color: 'purple', description: '以要点列表形式呈现，清晰明了' },
];

const suggestedKeywords = [
  '人工智能',
  '气候变化',
  '科技趋势',
  '大语言模型',
  '可再生能源',
];

const KeywordSearchPage: React.FC = () => {
  const [keyword, setKeyword] = useState<string>('');
  const [summaryStyle, setSummaryStyle] = useState<SummaryStyle>('comprehensive');
  const [maxResults, setMaxResults] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [sourcesUsed, setSourcesUsed] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<{
    search_time_ms: number;
    summary_time_ms: number;
    total_time_ms: number;
    results_count: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      message.warning('请输入搜索关键词');
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await api.search.searchAndSummarize(
        keyword.trim(),
        maxResults,
        summaryStyle
      );

      const data = response.data;
      
      setSearchResults(data.search_results || []);
      setSummary(data.summary || '');
      setKeyPoints(data.key_points || []);
      setSourcesUsed(data.sources_used || []);
      setMetrics(data.metrics || null);

      if (data.search_results && data.search_results.length > 0) {
        message.success(`搜索完成！找到 ${data.search_results.length} 条相关结果`);
      } else {
        message.info('未找到相关结果');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || '搜索失败，请稍后重试';
      setError(errorMessage);
      message.error(errorMessage);
      
      setSearchResults([]);
      setSummary('');
      setKeyPoints([]);
      setSourcesUsed([]);
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestedKeywordClick = (suggestedKeyword: string) => {
    setKeyword(suggestedKeyword);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !loading) {
      handleSearch();
    }
  };

  const getRelevanceColor = (score: number): string => {
    if (score >= 0.9) return 'success';
    if (score >= 0.7) return 'blue';
    if (score >= 0.5) return 'warning';
    return 'default';
  };

  const formatMilliseconds = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Row gutter={[24, 24]}>
        <Col xs={24}>
          <Card>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div>
                <Title level={4} style={{ marginBottom: '8px' }}>
                  <Space>
                    <SearchOutlined style={{ color: '#667eea' }} />
                    <span>关键词驱动的信息获取与智能总结</span>
                  </Space>
                </Title>
                <Text type="secondary">
                  输入任意关键词，系统将自动从互联网获取相关内容，进行信息整合与AI智能总结
                </Text>
              </div>

              <Row gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <Input
                    placeholder="请输入搜索关键词，如：人工智能、气候变化、科技趋势..."
                    size="large"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onPressEnter={handleKeyPress}
                    prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
                    disabled={loading}
                  />
                </Col>

                <Col xs={24} sm={8} md={4}>
                  <Select
                    value={maxResults}
                    onChange={(value) => setMaxResults(value)}
                    style={{ width: '100%' }}
                    size="large"
                    disabled={loading}
                  >
                    <Option value={3}>最多 3 条</Option>
                    <Option value={5}>最多 5 条</Option>
                    <Option value={10}>最多 10 条</Option>
                    <Option value={20}>最多 20 条</Option>
                  </Select>
                </Col>

                <Col xs={24} sm={16} md={5}>
                  <Select
                    value={summaryStyle}
                    onChange={(value) => setSummaryStyle(value as SummaryStyle)}
                    style={{ width: '100%' }}
                    size="large"
                    disabled={loading}
                    optionLabelProp="label"
                  >
                    {summaryStyleOptions.map(option => (
                      <Option key={option.value} value={option.value} label={option.label}>
                        <Space>
                          <Tag color={option.color}>{option.label}</Tag>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {option.description}
                          </Text>
                        </Space>
                      </Option>
                    ))}
                  </Select>
                </Col>

                <Col xs={24} md={3}>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleSearch}
                    loading={loading}
                    icon={loading ? <LoadingOutlined /> : <SearchOutlined />}
                    block
                  >
                    {loading ? '搜索中...' : '搜索并总结'}
                  </Button>
                </Col>
              </Row>

              <div>
                <Text type="secondary" style={{ marginRight: '8px' }}>
                  <Space>
                    <FireOutlined />
                    <span>热门搜索：</span>
                  </Space>
                </Text>
                {suggestedKeywords.map((kw) => (
                  <Tag
                    key={kw}
                    color="blue"
                    style={{ cursor: 'pointer', marginBottom: '4px' }}
                    onClick={() => handleSuggestedKeywordClick(kw)}
                  >
                    {kw}
                  </Tag>
                ))}
              </div>
            </Space>
          </Card>
        </Col>

        {loading && (
          <Col xs={24}>
            <Card>
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <Spin size="large" indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
                <div style={{ marginTop: '20px' }}>
                  <Title level={4}>正在搜索并智能总结...</Title>
                  <Text type="secondary">
                    系统正在检索相关信息并调用AI进行智能总结，请稍候
                  </Text>
                </div>
              </div>
            </Card>
          </Col>
        )}

        {error && !loading && (
          <Col xs={24}>
            <Result
              status="error"
              title="搜索失败"
              subTitle={error}
              extra={
                <Button type="primary" onClick={handleSearch}>
                  重新搜索
                </Button>
              }
            />
          </Col>
        )}

        {hasSearched && !loading && !error && (
          <>
            {metrics && (
              <Col xs={24}>
                <Card>
                  <Row gutter={[32, 16]}>
                    <Col xs={12} sm={6}>
                      <Statistic
                        title="搜索结果"
                        value={metrics.results_count}
                        suffix="条"
                        prefix={<SearchOutlined style={{ color: '#667eea' }} />}
                      />
                    </Col>
                    <Col xs={12} sm={6}>
                      <Statistic
                        title="搜索耗时"
                        value={formatMilliseconds(metrics.search_time_ms)}
                        prefix={<GlobalOutlined style={{ color: '#52c41a' }} />}
                      />
                    </Col>
                    <Col xs={12} sm={6}>
                      <Statistic
                        title="总结耗时"
                        value={formatMilliseconds(metrics.summary_time_ms)}
                        prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                      />
                    </Col>
                    <Col xs={12} sm={6}>
                      <Statistic
                        title="总耗时"
                        value={formatMilliseconds(metrics.total_time_ms)}
                        prefix={<CheckCircleOutlined style={{ color: '#722ed1' }} />}
                      />
                    </Col>
                  </Row>
                </Card>
              </Col>
            )}

            {summary && (
              <Col xs={24} lg={14}>
                <Card
                  title={
                    <Space>
                      <FileTextOutlined style={{ color: '#667eea' }} />
                      <span>AI智能总结</span>
                    </Space>
                  }
                  extra={
                    <Tag color="blue">
                      总结风格: {summaryStyleOptions.find(s => s.value === summaryStyle)?.label}
                    </Tag>
                  }
                >
                  <Alert
                    message="关于AI总结"
                    description={
                      <div>
                        <p>本总结基于检索到的多个信息源进行智能整合生成。</p>
                        <p>配置有效的OpenAI API密钥可获得更智能的总结功能。</p>
                      </div>
                    }
                    type="info"
                    showIcon
                    style={{ marginBottom: '16px' }}
                  />

                  <div style={{ marginBottom: '24px' }}>
                    <Title level={5}>综合总结</Title>
                    <Paragraph style={{ fontSize: '15px', lineHeight: '2', whiteSpace: 'pre-wrap' }}>
                      {summary}
                    </Paragraph>
                  </div>

                  {keyPoints && keyPoints.length > 0 && (
                    <div>
                      <Title level={5}>核心要点</Title>
                      <List
                        dataSource={keyPoints}
                        renderItem={(item, index) => (
                          <List.Item>
                            <Space align="start" size="middle">
                              <Tag color="#667eea" style={{ fontSize: '14px', padding: '4px 8px' }}>
                                {index + 1}
                              </Tag>
                              <Text style={{ fontSize: '14px', lineHeight: '1.8' }}>{item}</Text>
                            </Space>
                          </List.Item>
                        )}
                      />
                    </div>
                  )}

                  {sourcesUsed && sourcesUsed.length > 0 && (
                    <div style={{ marginTop: '24px' }}>
                      <Divider />
                      <Text type="secondary">
                        <Space>
                          <InfoCircleOutlined />
                          <span>信息来源：{sourcesUsed.join('、')}</span>
                        </Space>
                      </Text>
                    </div>
                  )}
                </Card>
              </Col>
            )}

            <Col xs={24} lg={summary ? 10 : 24}>
              <Card
                title={
                  <Space>
                    <GlobalOutlined style={{ color: '#667eea' }} />
                    <span>原始检索结果</span>
                    <Tag color="blue">{searchResults.length} 条</Tag>
                  </Space>
                }
              >
                {searchResults.length === 0 ? (
                  <Empty description="未找到相关结果" />
                ) : (
                  <Collapse defaultActiveKey={['1']}>
                    {searchResults.map((result, index) => (
                      <Panel
                        key={result.id || index + 1}
                        header={
                          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                            <Space wrap>
                              <Text strong style={{ fontSize: '14px' }}>
                                {index + 1}. {result.title}
                              </Text>
                              <Tag color={getRelevanceColor(result.relevance_score)}>
                                相关度: {Math.round(result.relevance_score * 100)}%
                              </Tag>
                            </Space>
                            <Tag>{result.source}</Tag>
                          </Space>
                        }
                      >
                        <div style={{ padding: '8px 0' }}>
                          {result.summary && (
                            <div style={{ marginBottom: '16px' }}>
                              <Text strong>内容摘要：</Text>
                              <Paragraph style={{ marginTop: '8px', color: '#6b7280', lineHeight: '1.8' }}>
                                {result.summary}
                              </Paragraph>
                            </div>
                          )}

                          <Row gutter={[16, 8]}>
                            <Col xs={24} sm={12}>
                              <Text type="secondary">
                                <Space>
                                  <LinkOutlined />
                                  <span>来源: {result.source}</span>
                                </Space>
                              </Text>
                            </Col>
                            {result.source_url && (
                              <Col xs={24} sm={12}>
                                <a
                                  href={result.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: '#667eea' }}
                                >
                                  <Space>
                                    <GlobalOutlined />
                                    <span>查看原文</span>
                                  </Space>
                                </a>
                              </Col>
                            )}
                          </Row>
                        </div>
                      </Panel>
                    ))}
                  </Collapse>
                )}
              </Card>
            </Col>
          </>
        )}

        {!hasSearched && !loading && (
          <Col xs={24}>
            <Card>
              <Result
                icon={<SearchOutlined style={{ color: '#667eea', fontSize: '72px' }} />}
                title="开始关键词驱动的信息获取与智能总结"
                subTitle="输入任意关键词，系统将自动检索相关信息并进行AI智能整合总结"
              >
                <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
                  <Alert
                    message="功能说明"
                    description={
                      <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li style={{ marginBottom: '8px' }}>
                          <Text strong>检索：</Text>基于关键词从互联网获取相关内容
                        </li>
                        <li style={{ marginBottom: '8px' }}>
                          <Text strong>处理：</Text>清洗和筛选检索结果，去除冗余噪声
                        </li>
                        <li style={{ marginBottom: '8px' }}>
                          <Text strong>生成：</Text>调用大语言模型进行智能总结
                        </li>
                        <li>
                          <Text strong>展示：</Text>统一展示原始检索结果与AI生成总结
                        </li>
                      </ul>
                    }
                    type="info"
                    showIcon
                  />
                </div>
              </Result>
            </Card>
          </Col>
        )}
      </Row>
    </LayoutContent>
  );
};

export default KeywordSearchPage;