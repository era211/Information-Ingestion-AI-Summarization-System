import React, { useState, useCallback, useEffect } from 'react';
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
  Alert,
  Radio,
  Timeline,
  Progress,
  Steps,
  Tabs,
  TabsProps
} from 'antd';
import { 
  SearchOutlined, 
  GlobalOutlined, 
  FireOutlined, 
  FileTextOutlined,
  LoadingOutlined,
  CheckCircleOutlined,
  LinkOutlined,
  InfoCircleOutlined,
  LineChartOutlined,
  BarChartOutlined,
  DiffOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  RocketOutlined,
  ReloadOutlined,
  SyncOutlined
} from '@ant-design/icons';
import { 
  SearchResult, 
  SummaryStyle, 
  AnalysisType,
  TrendAnalysisResult,
  PerspectiveComparisonResult,
  FactSummaryResult,
  UnifiedAnalysisResponse
} from '../types';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { Option } = Select;
const { Panel } = Collapse;
const { Title, Paragraph, Text } = Typography;
const { Step } = Steps;

const summaryStyleOptions = [
  { value: 'comprehensive' as SummaryStyle, label: '综合全面', color: 'blue', description: '提供详细的综合总结，包含背景信息和深度分析' },
  { value: 'concise' as SummaryStyle, label: '简洁精炼', color: 'green', description: '高度浓缩，只保留最核心的信息' },
  { value: 'bullet' as SummaryStyle, label: '要点式', color: 'purple', description: '以要点列表形式呈现，清晰明了' },
];

const analysisTypeOptions: Array<{
  value: AnalysisType;
  label: string;
  color: string;
  icon: React.ReactNode;
  description: string;
}> = [
  {
    value: 'fact_summary',
    label: '事实总结',
    color: 'blue',
    icon: <FileTextOutlined />,
    description: '整合多源信息，提取核心事实'
  },
  {
    value: 'trend_analysis',
    label: '趋势分析',
    color: 'green',
    icon: <LineChartOutlined />,
    description: '基于时间维度分析发展趋势'
  },
  {
    value: 'perspective_comparison',
    label: '观点对比',
    color: 'orange',
    icon: <DiffOutlined />,
    description: '对比不同来源的立场差异'
  }
];

const suggestedKeywords = [
  '人工智能',
  '气候变化',
  '科技趋势',
  '大语言模型',
  '可再生能源',
];

type AnalysisResults = {
  [key in AnalysisType]?: {
    data: UnifiedAnalysisResponse | null;
    loading: boolean;
  };
};

const KeywordSearchPage: React.FC = () => {
  const [keyword, setKeyword] = useState<string>('');
  const [summaryStyle, setSummaryStyle] = useState<SummaryStyle>('comprehensive');
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<AnalysisType>('fact_summary');
  const [maxResults, setMaxResults] = useState<number>(5);
  
  const [cachedSearchResults, setCachedSearchResults] = useState<SearchResult[]>([]);
  const [cachedKeyword, setCachedKeyword] = useState<string>('');
  const [analysisResults, setAnalysisResults] = useState<AnalysisResults>({});
  
  const [globalLoading, setGlobalLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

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

  const getAnalysisTypeLabel = (type: AnalysisType): string => {
    return analysisTypeOptions.find(o => o.value === type)?.label || type;
  };

  const getAnalysisTypeColor = (type: AnalysisType): string => {
    return analysisTypeOptions.find(o => o.value === type)?.color || 'default';
  };

  const handleAnalysisTypeChange = useCallback(async (newType: AnalysisType) => {
    setSelectedAnalysisType(newType);
    
    if (!hasSearched || cachedSearchResults.length === 0) {
      return;
    }
    
    if (!analysisResults[newType]?.data && !analysisResults[newType]?.loading) {
      setAnalysisResults(prev => ({
        ...prev,
        [newType]: {
          data: null,
          loading: true
        }
      }));

      try {
        const response = await api.search.analyzeWithResults(
          cachedKeyword,
          cachedSearchResults,
          summaryStyle,
          newType
        );

        setAnalysisResults(prev => ({
          ...prev,
          [newType]: {
            data: response.data,
            loading: false
          }
        }));

        message.success(`${getAnalysisTypeLabel(newType)}完成`);
      } catch (err: any) {
        const errorMessage = err.response?.data?.detail || err.message || '分析失败';
        message.error(errorMessage);
        setAnalysisResults(prev => ({
          ...prev,
          [newType]: {
            data: null,
            loading: false
          }
        }));
      }
    }
  }, [hasSearched, cachedSearchResults, cachedKeyword, summaryStyle, analysisResults]);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      message.warning('请输入搜索关键词');
      return;
    }

    setGlobalLoading(true);
    setError(null);
    setHasSearched(true);
    setAnalysisResults({});

    try {
      const response = await api.search.analyze(
        keyword.trim(),
        maxResults,
        summaryStyle,
        selectedAnalysisType
      );

      const data = response.data;
      
      setCachedSearchResults(data.search_results || []);
      setCachedKeyword(keyword.trim());
      
      setAnalysisResults({
        [selectedAnalysisType]: {
          data: data,
          loading: false
        }
      });

      if (data.search_results && data.search_results.length > 0) {
        message.success(`搜索完成！找到 ${data.search_results.length} 条相关结果，已进行${getAnalysisTypeLabel(selectedAnalysisType)}`);
      } else {
        message.info('未找到相关结果');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || '搜索失败，请稍后重试';
      setError(errorMessage);
      message.error(errorMessage);
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleReAnalyzeAll = async () => {
    if (cachedSearchResults.length === 0) {
      message.warning('没有缓存的搜索结果');
      return;
    }

    setGlobalLoading(true);
    
    for (const type of analysisTypeOptions) {
      if (!analysisResults[type.value]?.data) {
        await handleAnalysisTypeChange(type.value);
      }
    }
    
    setGlobalLoading(false);
    message.success('所有分析模式已完成');
  };

  const handleSuggestedKeywordClick = (suggestedKeyword: string) => {
    setKeyword(suggestedKeyword);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !globalLoading) {
      handleSearch();
    }
  };

  const currentResult = analysisResults[selectedAnalysisType];
  const isAnyAnalysisLoading = Object.values(analysisResults).some(r => r?.loading);

  const renderFactSummaryResult = (data: UnifiedAnalysisResponse) => {
    const result = data.fact_summary || {
      summary: data.summary || '',
      key_points: data.key_points || [],
      confidence: data.confidence || 0.7,
      main_themes: [],
      facts: [],
      uncertainties: []
    };

    return (
      <Card
        title={
          <Space>
            <FileTextOutlined style={{ color: '#667eea' }} />
            <span>事实总结</span>
          </Space>
        }
        extra={<Tag color="blue">事实总结</Tag>}
      >
        <Alert
          message="关于事实总结"
          description={
            <div>
              <p>本总结基于检索到的多个信息源进行客观事实整合生成。</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        <div style={{ marginBottom: '24px' }}>
          <Title level={5}>综合总结</Title>
          <Paragraph style={{ fontSize: '15px', lineHeight: '2', whiteSpace: 'pre-wrap' }}>
            {result.summary}
          </Paragraph>
        </div>

        {result.key_points && result.key_points.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>核心事实要点</Title>
            <List
              dataSource={result.key_points}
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

        {result.main_themes && result.main_themes.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>主要主题</Title>
            <Space wrap>
              {result.main_themes.map((theme, index) => (
                <Tag key={index} color="blue">{theme}</Tag>
              ))}
            </Space>
          </div>
        )}

        <div>
          <Title level={5}>置信度</Title>
          <Progress 
            percent={Math.round(result.confidence * 100)} 
            status={result.confidence >= 0.7 ? 'active' : 'normal'}
            strokeColor={result.confidence >= 0.7 ? '#52c41a' : '#faad14'}
          />
        </div>
      </Card>
    );
  };

  const renderTrendAnalysisResult = (data: UnifiedAnalysisResponse) => {
    const result = data.trend_analysis || {
      summary: data.summary || '',
      key_trends: [],
      timeline: [],
      emerging_signals: [],
      future_outlook: {},
      confidence: data.confidence || 0.7
    };

    return (
      <Card
        title={
          <Space>
            <LineChartOutlined style={{ color: '#52c41a' }} />
            <span>趋势分析</span>
          </Space>
        }
        extra={<Tag color="green">趋势分析</Tag>}
      >
        <Alert
          message="关于趋势分析"
          description={
            <div>
              <p>本分析基于时间维度对信息变化进行趋势识别。</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        {result.summary && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>趋势概览</Title>
            <Paragraph style={{ fontSize: '15px', lineHeight: '2', whiteSpace: 'pre-wrap' }}>
              {result.summary}
            </Paragraph>
          </div>
        )}

        {result.key_trends && result.key_trends.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>
              <Space>
                <RocketOutlined />
                <span>主要趋势</span>
              </Space>
            </Title>
            <List
              dataSource={result.key_trends}
              renderItem={(item: any, index: number) => (
                <List.Item style={{ borderBottom: '1px solid #f0f0f0', padding: '16px 0' }}>
                  <Card size="small" style={{ width: '100%', background: '#fafafa' }}>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Space>
                        <Tag color="green" style={{ fontSize: '14px' }}>趋势 {index + 1}</Tag>
                        <Text strong style={{ fontSize: '15px' }}>{item.trend_name}</Text>
                      </Space>
                      <Text type="secondary" style={{ lineHeight: '1.8' }}>
                        {item.description}
                      </Text>
                      <div>
                        <Text type="secondary">置信度: </Text>
                        <Progress 
                          percent={Math.round(item.confidence * 100)} 
                          size="small"
                          style={{ width: '200px', display: 'inline-block' }}
                        />
                      </div>
                    </Space>
                  </Card>
                </List.Item>
              )}
            />
          </div>
        )}

        {result.timeline && result.timeline.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>
              <Space>
                <ClockCircleOutlined />
                <span>时间线</span>
              </Space>
            </Title>
            <Timeline mode="left">
              {result.timeline.map((event: any, index: number) => (
                <Timeline.Item 
                  key={index}
                  color={event.impact === '高' ? 'red' : event.impact === '中等' ? 'blue' : 'green'}
                >
                  <Card size="small" style={{ display: 'inline-block' }}>
                    <Space direction="vertical" size="small">
                      <Tag color="blue">{event.time}</Tag>
                      <Text strong>{event.event}</Text>
                      <Text type="secondary">影响程度: {event.impact}</Text>
                    </Space>
                  </Card>
                </Timeline.Item>
              ))}
            </Timeline>
          </div>
        )}

        {result.emerging_signals && result.emerging_signals.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>新兴信号</Title>
            <List
              dataSource={result.emerging_signals}
              renderItem={(item: string, index: number) => (
                <List.Item>
                  <Space>
                    <Tag color="purple">新兴</Tag>
                    <Text>{item}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </div>
        )}

        {result.future_outlook && Object.keys(result.future_outlook).length > 0 && (
          <div>
            <Title level={5}>未来展望</Title>
            <Steps direction="vertical" current={-1}>
              {(result.future_outlook as any).short_term && (
                <Step 
                  title="短期展望" 
                  description={(result.future_outlook as any).short_term}
                  status="process"
                />
              )}
              {(result.future_outlook as any).mid_term && (
                <Step 
                  title="中期展望" 
                  description={(result.future_outlook as any).mid_term}
                  status="wait"
                />
              )}
              {(result.future_outlook as any).long_term && (
                <Step 
                  title="长期展望" 
                  description={(result.future_outlook as any).long_term}
                  status="wait"
                />
              )}
            </Steps>
          </div>
        )}
      </Card>
    );
  };

  const renderPerspectiveComparisonResult = (data: UnifiedAnalysisResponse) => {
    const result = data.perspective_comparison || {
      summary: data.summary || '',
      perspectives: [],
      consensus_areas: [],
      contested_areas: [],
      stance_distribution: { support: 0, oppose: 0, neutral: 0, total: 0 },
      neutral_assessment: '',
      confidence: data.confidence || 0.7
    };

    return (
      <Card
        title={
          <Space>
            <DiffOutlined style={{ color: '#fa8c16' }} />
            <span>观点对比</span>
          </Space>
        }
        extra={<Tag color="orange">观点对比</Tag>}
      >
        <Alert
          message="关于观点对比"
          description={
            <div>
              <p>本分析对比不同来源的立场差异，识别共识与争议领域。</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        {result.stance_distribution && result.stance_distribution.total > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>
              <Space>
                <TeamOutlined />
                <span>立场分布</span>
              </Space>
            </Title>
            <Row gutter={[16, 16]}>
              <Col xs={8}>
                <Card size="small" style={{ textAlign: 'center', borderColor: '#52c41a' }}>
                  <Statistic
                    title="支持"
                    value={result.stance_distribution.support}
                    valueStyle={{ color: '#52c41a' }}
                  />
                  <Progress 
                    percent={result.stance_distribution.total > 0 
                      ? Math.round((result.stance_distribution.support / result.stance_distribution.total) * 100) 
                      : 0}
                    strokeColor="#52c41a"
                    size="small"
                  />
                </Card>
              </Col>
              <Col xs={8}>
                <Card size="small" style={{ textAlign: 'center', borderColor: '#1890ff' }}>
                  <Statistic
                    title="中立"
                    value={result.stance_distribution.neutral}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <Progress 
                    percent={result.stance_distribution.total > 0 
                      ? Math.round((result.stance_distribution.neutral / result.stance_distribution.total) * 100) 
                      : 0}
                    strokeColor="#1890ff"
                    size="small"
                  />
                </Card>
              </Col>
              <Col xs={8}>
                <Card size="small" style={{ textAlign: 'center', borderColor: '#ff4d4f' }}>
                  <Statistic
                    title="反对"
                    value={result.stance_distribution.oppose}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                  <Progress 
                    percent={result.stance_distribution.total > 0 
                      ? Math.round((result.stance_distribution.oppose / result.stance_distribution.total) * 100) 
                      : 0}
                    strokeColor="#ff4d4f"
                    size="small"
                  />
                </Card>
              </Col>
            </Row>
          </div>
        )}

        {result.perspectives && result.perspectives.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>各方观点</Title>
            <Collapse defaultActiveKey={['0']}>
              {result.perspectives.map((perspective: any, index: number) => (
                <Panel
                  key={index}
                  header={
                    <Space>
                      <Tag color={
                        perspective.stance === '支持' ? 'success' :
                        perspective.stance === '反对' ? 'error' : 'processing'
                      }>
                        {perspective.stance}
                      </Tag>
                      <Text strong>{perspective.source}</Text>
                      <Tag>证据强度: {perspective.evidence_strength}</Tag>
                    </Space>
                  }
                >
                  {perspective.key_points && perspective.key_points.length > 0 && (
                    <List
                      dataSource={perspective.key_points}
                      renderItem={(item: string) => (
                        <List.Item>
                          <Text style={{ lineHeight: '1.8' }}>{item}</Text>
                        </List.Item>
                      )}
                    />
                  )}
                </Panel>
              ))}
            </Collapse>
          </div>
        )}

        {result.consensus_areas && result.consensus_areas.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>共识领域</Title>
            <Alert
              message="以下是各方达成共识的领域"
              type="success"
              showIcon
              style={{ marginBottom: '12px' }}
            />
            <List
              dataSource={result.consensus_areas}
              renderItem={(item: string) => (
                <List.Item>
                  <Space>
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    <Text>{item}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </div>
        )}

        {result.contested_areas && result.contested_areas.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>争议领域</Title>
            <Alert
              message="以下是存在争议的领域"
              type="warning"
              showIcon
              style={{ marginBottom: '12px' }}
            />
            <List
              dataSource={result.contested_areas}
              renderItem={(item: any) => (
                <List.Item style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <Card size="small" style={{ width: '100%' }}>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text strong style={{ color: '#fa8c16' }}>
                        <DiffOutlined style={{ marginRight: '8px' }} />
                        {item.topic}
                      </Text>
                      {item.perspectives && item.perspectives.length > 0 && (
                        <div>
                          <Text type="secondary">各方立场：</Text>
                          <Space wrap style={{ marginTop: '8px' }}>
                            {item.perspectives.map((p: string, i: number) => (
                              <Tag key={i}>{p}</Tag>
                            ))}
                          </Space>
                        </div>
                      )}
                    </Space>
                  </Card>
                </List.Item>
              )}
            />
          </div>
        )}

        {result.neutral_assessment && (
          <div>
            <Title level={5}>中立评估</Title>
            <Card style={{ background: '#fafafa' }}>
              <Paragraph style={{ lineHeight: '2', marginBottom: 0 }}>
                {result.neutral_assessment}
              </Paragraph>
            </Card>
          </div>
        )}
      </Card>
    );
  };

  const renderAnalysisResult = (data: UnifiedAnalysisResponse) => {
    switch (selectedAnalysisType) {
      case 'trend_analysis':
        return renderTrendAnalysisResult(data);
      case 'perspective_comparison':
        return renderPerspectiveComparisonResult(data);
      case 'fact_summary':
      default:
        return renderFactSummaryResult(data);
    }
  };

  const analysisTabs: TabsProps['items'] = analysisTypeOptions.map(option => {
    const hasData = analysisResults[option.value]?.data;
    const isLoading = analysisResults[option.value]?.loading;
    const isCurrent = selectedAnalysisType === option.value;
    
    let tabContent: React.ReactNode;
    if (isLoading) {
      tabContent = (
        <Space>
          <Spin size="small" />
          <Text>分析中...</Text>
        </Space>
      );
    } else if (hasData) {
      tabContent = <CheckCircleOutlined style={{ color: '#52c41a' }} />;
    } else {
      tabContent = <Tag color="default">未分析</Tag>;
    }

    return {
      key: option.value,
      label: (
        <Space>
          {option.icon}
          <span>{option.label}</span>
          {tabContent}
        </Space>
      )
    };
  });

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
                    <span>关键词驱动的信息获取与多视角智能分析</span>
                  </Space>
                </Title>
                <Text type="secondary">
                  输入任意关键词，系统将自动从互联网获取相关内容，支持三种分析模式：事实总结、趋势分析、观点对比
                </Text>
                {hasSearched && cachedSearchResults.length > 0 && (
                  <Alert
                    message="已缓存搜索结果"
                    description={
                      <Space>
                        <Text>关键词: <Tag color="blue">{cachedKeyword}</Tag></Text>
                        <Text>结果数量: <Tag color="green">{cachedSearchResults.length} 条</Tag></Text>
                        <Text type="secondary">切换分析模式将使用缓存数据重新分析</Text>
                      </Space>
                    }
                    type="success"
                    showIcon
                    style={{ marginTop: '12px' }}
                    action={
                      hasSearched && cachedSearchResults.length > 0 && (
                        <Button 
                          size="small" 
                          icon={<SyncOutlined />}
                          onClick={handleReAnalyzeAll}
                          loading={globalLoading}
                        >
                          分析所有模式
                        </Button>
                      )
                    }
                  />
                )}
              </div>

              <Row gutter={[16, 16]}>
                <Col xs={24} md={10}>
                  <Input
                    placeholder="请输入搜索关键词，如：人工智能、气候变化、科技趋势..."
                    size="large"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onPressEnter={handleKeyPress}
                    prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
                    disabled={globalLoading}
                  />
                </Col>

                <Col xs={24} sm={8} md={3}>
                  <Select
                    value={maxResults}
                    onChange={(value) => setMaxResults(value)}
                    style={{ width: '100%' }}
                    size="large"
                    disabled={globalLoading}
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
                    disabled={globalLoading}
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

                <Col xs={24} md={6}>
                  <Space.Compact style={{ width: '100%' }}>
                    <Button
                      type="primary"
                      size="large"
                      onClick={handleSearch}
                      loading={globalLoading}
                      icon={globalLoading ? <LoadingOutlined /> : <SearchOutlined />}
                      style={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                        flex: 1
                      }}
                    >
                      {globalLoading ? '搜索并分析...' : '开始搜索'}
                    </Button>
                    {hasSearched && cachedSearchResults.length > 0 && (
                      <Button
                        size="large"
                        icon={<ReloadOutlined />}
                        onClick={handleSearch}
                        loading={globalLoading}
                      >
                        重新搜索
                      </Button>
                    )}
                  </Space.Compact>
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

        {globalLoading && (
          <Col xs={24}>
            <Card>
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <Spin size="large" indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
                <div style={{ marginTop: '20px' }}>
                  <Title level={4}>
                    正在搜索并进行{getAnalysisTypeLabel(selectedAnalysisType)}...
                  </Title>
                  <Text type="secondary">
                    系统正在检索相关信息并调用AI进行分析，请稍候
                  </Text>
                </div>
              </div>
            </Card>
          </Col>
        )}

        {error && !globalLoading && (
          <Col xs={24}>
            <Result
              status="error"
              title="分析失败"
              subTitle={error}
              extra={
                <Button type="primary" onClick={handleSearch}>
                  重新分析
                </Button>
              }
            />
          </Col>
        )}

        {hasSearched && !globalLoading && !error && (
          <>
            {cachedSearchResults.length > 0 && (
              <Col xs={24}>
                <Card
                  title={
                    <Space>
                      <BarChartOutlined style={{ color: '#667eea' }} />
                      <span>分析模式切换</span>
                      <Text type="secondary">（点击标签切换分析模式，将使用缓存数据）</Text>
                    </Space>
                  }
                >
                  <Tabs
                    activeKey={selectedAnalysisType}
                    onChange={(key) => handleAnalysisTypeChange(key as AnalysisType)}
                    items={analysisTabs}
                  />
                </Card>
              </Col>
            )}

            {currentResult?.loading && (
              <Col xs={24}>
                <Card>
                  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: '16px' }}>
                      <Text>正在进行{getAnalysisTypeLabel(selectedAnalysisType)}...</Text>
                    </div>
                  </div>
                </Card>
              </Col>
            )}

            {currentResult?.data && !currentResult.loading && (
              <>
                {currentResult.data.metrics && (
                  <Col xs={24}>
                    <Card>
                      <Row gutter={[32, 16]}>
                        <Col xs={12} sm={6}>
                          <Statistic
                            title="搜索结果"
                            value={cachedSearchResults.length}
                            suffix="条"
                            prefix={<SearchOutlined style={{ color: '#667eea' }} />}
                          />
                        </Col>
                        <Col xs={12} sm={6}>
                          <Statistic
                            title="搜索耗时"
                            value={formatMilliseconds(currentResult.data.metrics.search_time_ms || 0)}
                            prefix={<GlobalOutlined style={{ color: '#52c41a' }} />}
                          />
                        </Col>
                        <Col xs={12} sm={6}>
                          <Statistic
                            title="分析耗时"
                            value={formatMilliseconds(currentResult.data.metrics.analysis_time_ms || currentResult.data.metrics.summary_time_ms || 0)}
                            prefix={<BarChartOutlined style={{ color: '#1890ff' }} />}
                          />
                        </Col>
                        <Col xs={12} sm={6}>
                          <Statistic
                            title="总耗时"
                            value={formatMilliseconds(currentResult.data.metrics.total_time_ms || 0)}
                            prefix={<CheckCircleOutlined style={{ color: '#722ed1' }} />}
                          />
                        </Col>
                      </Row>
                    </Card>
                  </Col>
                )}

                <Col xs={24} lg={14}>
                  {renderAnalysisResult(currentResult.data)}
                </Col>

                <Col xs={24} lg={10}>
                  <Card
                    title={
                      <Space>
                        <GlobalOutlined style={{ color: '#667eea' }} />
                        <span>原始检索结果</span>
                        <Tag color="blue">{cachedSearchResults.length} 条</Tag>
                      </Space>
                    }
                  >
                    {cachedSearchResults.length === 0 ? (
                      <Empty description="未找到相关结果" />
                    ) : (
                      <Collapse defaultActiveKey={['1']}>
                        {cachedSearchResults.map((result, index) => (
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
                                {result.published_at && (
                                  <Col xs={24} sm={12}>
                                    <Text type="secondary">
                                      <Space>
                                        <ClockCircleOutlined />
                                        <span>发布时间: {result.published_at}</span>
                                      </Space>
                                    </Text>
                                  </Col>
                                )}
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

            {!currentResult?.data && !currentResult?.loading && cachedSearchResults.length === 0 && !globalLoading && (
              <Col xs={24}>
                <Card>
                  <Empty 
                    description="未找到相关搜索结果" 
                    style={{ padding: '40px 0' }}
                  />
                </Card>
              </Col>
            )}
          </>
        )}

        {!hasSearched && !globalLoading && (
          <Col xs={24}>
            <Card>
              <Result
                icon={<SearchOutlined style={{ color: '#667eea', fontSize: '72px' }} />}
                title="开始关键词驱动的多视角信息分析"
                subTitle="选择分析模式，输入任意关键词，系统将自动检索相关信息并进行智能分析"
              >
                <div style={{ textAlign: 'left', maxWidth: '900px', margin: '0 auto' }}>
                  <Alert
                    message="功能说明"
                    description={
                      <Row gutter={[24, 16]}>
                        <Col xs={24} md={8}>
                          <Card size="small" style={{ height: '100%', borderColor: '#667eea' }}>
                            <Space direction="vertical" style={{ width: '100%' }}>
                              <Space>
                                <FileTextOutlined style={{ fontSize: '24px', color: '#667eea' }} />
                                <Text strong style={{ fontSize: '16px' }}>事实总结</Text>
                              </Space>
                              <Text type="secondary" style={{ lineHeight: '1.8' }}>
                                整合多源信息，提取核心事实，生成客观全面的综合总结。适合需要了解事件全貌的场景。
                              </Text>
                            </Space>
                          </Card>
                        </Col>
                        <Col xs={24} md={8}>
                          <Card size="small" style={{ height: '100%', borderColor: '#52c41a' }}>
                            <Space direction="vertical" style={{ width: '100%' }}>
                              <Space>
                                <LineChartOutlined style={{ fontSize: '24px', color: '#52c41a' }} />
                                <Text strong style={{ fontSize: '16px' }}>趋势分析</Text>
                              </Space>
                              <Text type="secondary" style={{ lineHeight: '1.8' }}>
                                基于时间维度分析信息变化，识别发展趋势和演变路径，预测未来可能的发展方向。
                              </Text>
                            </Space>
                          </Card>
                        </Col>
                        <Col xs={24} md={8}>
                          <Card size="small" style={{ height: '100%', borderColor: '#fa8c16' }}>
                            <Space direction="vertical" style={{ width: '100%' }}>
                              <Space>
                                <DiffOutlined style={{ fontSize: '24px', color: '#fa8c16' }} />
                                <Text strong style={{ fontSize: '16px' }}>观点对比</Text>
                              </Space>
                              <Text type="secondary" style={{ lineHeight: '1.8' }}>
                                对比不同来源的立场差异，分析各方观点的异同，识别共识领域和争议焦点。
                              </Text>
                            </Space>
                          </Card>
                        </Col>
                      </Row>
                    }
                    type="info"
                    showIcon
                  />
                  <Alert
                    message="使用提示"
                    description={
                      <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li>搜索后，系统会缓存搜索结果</li>
                        <li>切换分析模式时，会使用缓存数据重新分析，无需重新搜索</li>
                        <li>点击"分析所有模式"按钮可以一次性完成所有三种分析</li>
                        <li>需要配置有效的大模型API密钥才能获得智能分析结果</li>
                      </ul>
                    }
                    type="success"
                    showIcon
                    style={{ marginTop: '16px' }}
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
