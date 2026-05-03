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
  Alert,
  Radio,
  Descriptions,
  Timeline,
  Progress,
  Steps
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
  RocketOutlined
} from '@ant-design/icons';
import { 
  SearchResult, 
  SummaryStyle, 
  AnalysisType,
  TrendAnalysisResult,
  PerspectiveComparisonResult,
  FactSummaryResult,
  UnifiedAnalysisResponse,
  AnalysisTypeInfo
} from '../types';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { TextArea } = Input;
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

const KeywordSearchPage: React.FC = () => {
  const [keyword, setKeyword] = useState<string>('');
  const [summaryStyle, setSummaryStyle] = useState<SummaryStyle>('comprehensive');
  const [analysisType, setAnalysisType] = useState<AnalysisType>('fact_summary');
  const [maxResults, setMaxResults] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(false);
  
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [analysisResult, setAnalysisResult] = useState<UnifiedAnalysisResponse | null>(null);
  const [factSummaryData, setFactSummaryData] = useState<FactSummaryResult | null>(null);
  const [trendAnalysisData, setTrendAnalysisData] = useState<TrendAnalysisResult | null>(null);
  const [perspectiveComparisonData, setPerspectiveComparisonData] = useState<PerspectiveComparisonResult | null>(null);
  
  const [metrics, setMetrics] = useState<{
    search_time_ms: number;
    analysis_time_ms?: number;
    summary_time_ms?: number;
    total_time_ms: number;
    results_count: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const clearResults = () => {
    setSearchResults([]);
    setAnalysisResult(null);
    setFactSummaryData(null);
    setTrendAnalysisData(null);
    setPerspectiveComparisonData(null);
    setMetrics(null);
  };

  const handleSearch = async () => {
    if (!keyword.trim()) {
      message.warning('请输入搜索关键词');
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);
    clearResults();

    try {
      const response = await api.search.analyze(
        keyword.trim(),
        maxResults,
        summaryStyle,
        analysisType
      );

      const data = response.data;
      
      setSearchResults(data.search_results || []);
      setAnalysisResult(data);
      
      if (data.fact_summary) {
        setFactSummaryData(data.fact_summary);
      }
      if (data.trend_analysis) {
        setTrendAnalysisData(data.trend_analysis);
      }
      if (data.perspective_comparison) {
        setPerspectiveComparisonData(data.perspective_comparison);
      }
      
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
      
      clearResults();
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

  const getAnalysisTypeLabel = (type: AnalysisType): string => {
    return analysisTypeOptions.find(o => o.value === type)?.label || type;
  };

  const getAnalysisTypeColor = (type: AnalysisType): string => {
    return analysisTypeOptions.find(o => o.value === type)?.color || 'default';
  };

  const renderAnalysisModeSelector = () => (
    <Card 
      size="small" 
      style={{ marginBottom: '16px', background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)' }}
    >
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={4}>
          <Text strong style={{ fontSize: '14px' }}>
            <Space>
              <BarChartOutlined style={{ color: '#667eea' }} />
              <span>分析模式：</span>
            </Space>
          </Text>
        </Col>
        <Col xs={24} sm={20}>
          <Radio.Group 
            value={analysisType}
            onChange={(e) => setAnalysisType(e.target.value as AnalysisType)}
            buttonStyle="solid"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
          >
            {analysisTypeOptions.map(option => (
              <Radio.Button 
                key={option.value} 
                value={option.value}
                style={{ 
                  borderRadius: '8px',
                  border: 'none',
                  background: analysisType === option.value ? '#667eea' : '#fff',
                  color: analysisType === option.value ? '#fff' : '#666',
                  boxShadow: analysisType === option.value ? '0 4px 12px rgba(102, 126, 234, 0.4)' : '0 2px 8px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  padding: '8px 16px'
                }}
              >
                <Space>
                  {option.icon}
                  <span>{option.label}</span>
                </Space>
              </Radio.Button>
            ))}
          </Radio.Group>
        </Col>
      </Row>
      <Row style={{ marginTop: '12px' }}>
        <Col xs={24}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            <InfoCircleOutlined style={{ marginRight: '4px' }} />
            {analysisTypeOptions.find(o => o.value === analysisType)?.description}
          </Text>
        </Col>
      </Row>
    </Card>
  );

  const renderFactSummaryResult = () => {
    if (!factSummaryData && !analysisResult) return null;
    
    const data = factSummaryData || {
      summary: analysisResult?.summary || '',
      key_points: analysisResult?.key_points || [],
      confidence: analysisResult?.confidence || 0.7,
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
        extra={
          <Tag color={getAnalysisTypeColor(analysisType)}>
            {getAnalysisTypeLabel(analysisType)}
          </Tag>
        }
      >
        <Alert
          message="关于事实总结"
          description={
            <div>
              <p>本总结基于检索到的多个信息源进行客观事实整合生成。</p>
              <p>配置有效的大模型API密钥可获得更智能的事实分析功能。</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        <div style={{ marginBottom: '24px' }}>
          <Title level={5}>综合总结</Title>
          <Paragraph style={{ fontSize: '15px', lineHeight: '2', whiteSpace: 'pre-wrap' }}>
            {data.summary}
          </Paragraph>
        </div>

        {data.key_points && data.key_points.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>核心事实要点</Title>
            <List
              dataSource={data.key_points}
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

        {data.main_themes && data.main_themes.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>主要主题</Title>
            <Space wrap>
              {data.main_themes.map((theme, index) => (
                <Tag key={index} color="blue">{theme}</Tag>
              ))}
            </Space>
          </div>
        )}

        <div>
          <Title level={5}>置信度</Title>
          <Progress 
            percent={Math.round(data.confidence * 100)} 
            status={data.confidence >= 0.7 ? 'active' : 'normal'}
            strokeColor={data.confidence >= 0.7 ? '#52c41a' : '#faad14'}
          />
        </div>
      </Card>
    );
  };

  const renderTrendAnalysisResult = () => {
    if (!trendAnalysisData && !analysisResult) return null;
    
    const data = trendAnalysisData || {
      summary: analysisResult?.summary || '',
      key_trends: [],
      timeline: [],
      emerging_signals: [],
      future_outlook: {},
      confidence: analysisResult?.confidence || 0.7
    };

    return (
      <Card
        title={
          <Space>
            <LineChartOutlined style={{ color: '#52c41a' }} />
            <span>趋势分析</span>
          </Space>
        }
        extra={
          <Tag color={getAnalysisTypeColor(analysisType)}>
            {getAnalysisTypeLabel(analysisType)}
          </Tag>
        }
      >
        <Alert
          message="关于趋势分析"
          description={
            <div>
              <p>本分析基于时间维度对信息变化进行趋势识别。</p>
              <p>配置有效的大模型API密钥可获得更智能的趋势分析功能。</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        {data.summary && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>趋势概览</Title>
            <Paragraph style={{ fontSize: '15px', lineHeight: '2', whiteSpace: 'pre-wrap' }}>
              {data.summary}
            </Paragraph>
          </div>
        )}

        {data.key_trends && data.key_trends.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>
              <Space>
                <RocketOutlined />
                <span>主要趋势</span>
              </Space>
            </Title>
            <List
              dataSource={data.key_trends}
              renderItem={(item, index) => (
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

        {data.timeline && data.timeline.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>
              <Space>
                <ClockCircleOutlined />
                <span>时间线</span>
              </Space>
            </Title>
            <Timeline mode="left">
              {data.timeline.map((event, index) => (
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

        {data.emerging_signals && data.emerging_signals.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>新兴信号</Title>
            <List
              dataSource={data.emerging_signals}
              renderItem={(item, index) => (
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

        {data.future_outlook && Object.keys(data.future_outlook).length > 0 && (
          <div>
            <Title level={5}>未来展望</Title>
            <Steps direction="vertical" current={-1}>
              {data.future_outlook.short_term && (
                <Step 
                  title="短期展望" 
                  description={data.future_outlook.short_term}
                  status="process"
                />
              )}
              {data.future_outlook.mid_term && (
                <Step 
                  title="中期展望" 
                  description={data.future_outlook.mid_term}
                  status="wait"
                />
              )}
              {data.future_outlook.long_term && (
                <Step 
                  title="长期展望" 
                  description={data.future_outlook.long_term}
                  status="wait"
                />
              )}
            </Steps>
          </div>
        )}
      </Card>
    );
  };

  const renderPerspectiveComparisonResult = () => {
    if (!perspectiveComparisonData && !analysisResult) return null;
    
    const data = perspectiveComparisonData || {
      summary: analysisResult?.summary || '',
      perspectives: [],
      consensus_areas: [],
      contested_areas: [],
      stance_distribution: { support: 0, oppose: 0, neutral: 0, total: 0 },
      neutral_assessment: '',
      confidence: analysisResult?.confidence || 0.7
    };

    return (
      <Card
        title={
          <Space>
            <DiffOutlined style={{ color: '#fa8c16' }} />
            <span>观点对比</span>
          </Space>
        }
        extra={
          <Tag color={getAnalysisTypeColor(analysisType)}>
            {getAnalysisTypeLabel(analysisType)}
          </Tag>
        }
      >
        <Alert
          message="关于观点对比"
          description={
            <div>
              <p>本分析对比不同来源的立场差异，识别共识与争议领域。</p>
              <p>配置有效的大模型API密钥可获得更智能的观点对比功能。</p>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        {data.stance_distribution && data.stance_distribution.total > 0 && (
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
                    value={data.stance_distribution.support}
                    valueStyle={{ color: '#52c41a' }}
                  />
                  <Progress 
                    percent={data.stance_distribution.total > 0 
                      ? Math.round((data.stance_distribution.support / data.stance_distribution.total) * 100) 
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
                    value={data.stance_distribution.neutral}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <Progress 
                    percent={data.stance_distribution.total > 0 
                      ? Math.round((data.stance_distribution.neutral / data.stance_distribution.total) * 100) 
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
                    value={data.stance_distribution.oppose}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                  <Progress 
                    percent={data.stance_distribution.total > 0 
                      ? Math.round((data.stance_distribution.oppose / data.stance_distribution.total) * 100) 
                      : 0}
                    strokeColor="#ff4d4f"
                    size="small"
                  />
                </Card>
              </Col>
            </Row>
          </div>
        )}

        {data.perspectives && data.perspectives.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>各方观点</Title>
            <Collapse defaultActiveKey={['0']}>
              {data.perspectives.map((perspective, index) => (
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
                      renderItem={(item) => (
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

        {data.consensus_areas && data.consensus_areas.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>共识领域</Title>
            <Alert
              message="以下是各方达成共识的领域"
              type="success"
              showIcon
              style={{ marginBottom: '12px' }}
            />
            <List
              dataSource={data.consensus_areas}
              renderItem={(item) => (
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

        {data.contested_areas && data.contested_areas.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Title level={5}>争议领域</Title>
            <Alert
              message="以下是存在争议的领域"
              type="warning"
              showIcon
              style={{ marginBottom: '12px' }}
            />
            <List
              dataSource={data.contested_areas}
              renderItem={(item) => (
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
                            {item.perspectives.map((p, i) => (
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

        {data.neutral_assessment && (
          <div>
            <Title level={5}>中立评估</Title>
            <Card style={{ background: '#fafafa' }}>
              <Paragraph style={{ lineHeight: '2', marginBottom: 0 }}>
                {data.neutral_assessment}
              </Paragraph>
            </Card>
          </div>
        )}
      </Card>
    );
  };

  const renderAnalysisResult = () => {
    switch (analysisType) {
      case 'trend_analysis':
        return renderTrendAnalysisResult();
      case 'perspective_comparison':
        return renderPerspectiveComparisonResult();
      case 'fact_summary':
      default:
        return renderFactSummaryResult();
    }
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
                    <span>关键词驱动的信息获取与多视角智能分析</span>
                  </Space>
                </Title>
                <Text type="secondary">
                  输入任意关键词，系统将自动从互联网获取相关内容，进行多视角智能分析
                </Text>
              </div>

              {renderAnalysisModeSelector()}

              <Row gutter={[16, 16]}>
                <Col xs={24} md={10}>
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

                <Col xs={24} sm={8} md={3}>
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

                <Col xs={24} md={6}>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleSearch}
                    loading={loading}
                    icon={loading ? <LoadingOutlined /> : <SearchOutlined />}
                    block
                    style={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                    }}
                  >
                    {loading ? '分析中...' : '开始分析'}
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
                  <Title level={4}>
                    正在进行{getAnalysisTypeLabel(analysisType)}...
                  </Title>
                  <Text type="secondary">
                    系统正在检索相关信息并调用AI进行{getAnalysisTypeLabel(analysisType)}，请稍候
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
                        title="分析耗时"
                        value={formatMilliseconds(metrics.analysis_time_ms || metrics.summary_time_ms || 0)}
                        prefix={<BarChartOutlined style={{ color: '#1890ff' }} />}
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

            {analysisResult && (
              <Col xs={24} lg={14}>
                {renderAnalysisResult()}
              </Col>
            )}

            <Col xs={24} lg={analysisResult ? 10 : 24}>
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

        {!hasSearched && !loading && (
          <Col xs={24}>
            <Card>
              <Result
                icon={<SearchOutlined style={{ color: '#667eea', fontSize: '72px' }} />}
                title="开始关键词驱动的多视角信息分析"
                subTitle="选择分析模式，输入任意关键词，系统将自动检索相关信息并进行智能分析"
              >
                <div style={{ textAlign: 'left', maxWidth: '800px', margin: '0 auto' }}>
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
