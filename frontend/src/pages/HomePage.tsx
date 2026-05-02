import React, { useEffect, useState, useCallback } from 'react';
import { Layout, Empty, Spin, Input, Select, message, Row, Col, Button, Checkbox, Dropdown, Space, Tag, Modal, Statistic, Card, Divider, Tooltip, Radio } from 'antd';
import { 
  SearchOutlined, 
  FilterOutlined, 
  DeleteOutlined, 
  StarOutlined,
  StarFilled,
  RobotOutlined,
  TagsOutlined,
  SelectOutlined,
  UnorderedListOutlined,
  GlobalOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { Content, Tag as TagType, Priority, SourceType, Statistics as StatisticsType } from '../types';
import ContentCard from '../components/Content/ContentCard';
import api from '../api';

const { Content: LayoutContent } = Layout;
const { Search } = Input;
const { Option } = Select;
const { CheckableTag } = Tag;
const { Group: RadioGroup } = Radio;

const priorityOptions = [
  { label: '全部', value: undefined },
  { label: '低优先级', value: 'low' },
  { label: '中优先级', value: 'medium' },
  { label: '高优先级', value: 'high' },
  { label: '紧急', value: 'urgent' },
];

const sourceTypeOptions = [
  { label: '全部', value: undefined },
  { label: 'URL链接', value: 'url' },
  { label: '文本', value: 'text' },
];

const HomePage: React.FC = () => {
  const [contents, setContents] = useState<Content[]>([]);
  const [filteredContents, setFilteredContents] = useState<Content[]>([]);
  const [tags, setTags] = useState<TagType[]>([]);
  const [statistics, setStatistics] = useState<StatisticsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [searchText, setSearchText] = useState('');
  const [sourceType, setSourceType] = useState<SourceType | undefined>();
  const [isFavorite, setIsFavorite] = useState<boolean | undefined>();
  const [priority, setPriority] = useState<Priority | undefined>();
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [hasSummary, setHasSummary] = useState<boolean | undefined>();
  
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [batchOperationVisible, setBatchOperationVisible] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [contentsRes, tagsRes, statsRes] = await Promise.all([
        api.contents.search({
          keyword: searchText || undefined,
          source_type: sourceType,
          is_favorite: isFavorite,
          priority: priority,
          tag_ids: selectedTags.length > 0 ? selectedTags : undefined,
          has_summary: hasSummary
        }),
        api.tags.getPopular(),
        api.contents.getStatistics()
      ]);
      
      setContents(contentsRes.data);
      setFilteredContents(contentsRes.data);
      setTags(tagsRes.data);
      setStatistics(statsRes.data);
    } catch (error) {
      message.error('获取数据失败');
    } finally {
      setLoading(false);
    }
  }, [searchText, sourceType, isFavorite, priority, selectedTags, hasSummary]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const handleTagChange = (tagId: number, checked: boolean) => {
    if (checked) {
      setSelectedTags([...selectedTags, tagId]);
    } else {
      setSelectedTags(selectedTags.filter(id => id !== tagId));
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredContents.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleItemCheck = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(itemId => itemId !== id));
    }
  };

  const handleBatchOperation = async (operation: string, tagIds?: number[]) => {
    if (selectedIds.length === 0) {
      message.warning('请先选择内容');
      return;
    }

    try {
      setActionLoading(true);
      
      await api.contents.batchOperation({
        content_ids: selectedIds,
        operation: operation as any,
        tag_ids: tagIds
      });
      
      message.success('批量操作成功');
      setSelectedIds([]);
      setBatchOperationVisible(false);
      fetchData();
    } catch (error) {
      message.error('批量操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchText('');
    setSourceType(undefined);
    setIsFavorite(undefined);
    setPriority(undefined);
    setSelectedTags([]);
    setHasSummary(undefined);
  };

  const hasActiveFilters = searchText || sourceType || isFavorite !== undefined || priority || selectedTags.length > 0 || hasSummary !== undefined;

  return (
    <LayoutContent style={{ padding: '24px', minHeight: '100%' }}>
      <Card 
        className="sticky-filter-bar"
        title={
          <Space>
            <FilterOutlined style={{ color: '#667eea' }} />
            <span>筛选与搜索</span>
            {hasActiveFilters && (
              <Tag color="blue">
                已筛选
              </Tag>
            )}
          </Space>
        }
        extra={
          <Space>
            {selectedIds.length > 0 && (
              <Space>
                <span style={{ color: '#667eea' }}>
                  已选择 {selectedIds.length} 项
                </span>
                <Button 
                  type="primary"
                  onClick={() => setBatchOperationVisible(true)}
                >
                  批量操作
                </Button>
                <Button onClick={() => setSelectedIds([])}>
                  取消选择
                </Button>
              </Space>
            )}
            <Button 
              onClick={() => setShowStats(!showStats)}
              icon={showStats ? <CloseCircleOutlined /> : <SelectOutlined />}
            >
              {showStats ? '隐藏统计' : '显示统计'}
            </Button>
            {hasActiveFilters && (
              <Button onClick={clearFilters}>
                清除筛选
              </Button>
            )}
            <Button 
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              type={showAdvancedFilters ? 'primary' : 'default'}
            >
              高级筛选
            </Button>
          </Space>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="搜索标题、内容、摘要..."
              allowClear
              value={searchText}
              onSearch={handleSearch}
              onChange={(e) => handleSearch(e.target.value)}
              prefix={<SearchOutlined />}
            />
          </Col>
          
          <Col xs={12} sm={6} md={4}>
            <Select
              placeholder="来源类型"
              allowClear
              style={{ width: '100%' }}
              value={sourceType}
              onChange={setSourceType}
            >
              {sourceTypeOptions.map(opt => (
                <Option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Col>

          <Col xs={12} sm={6} md={4}>
            <Select
              placeholder="优先级"
              allowClear
              style={{ width: '100%' }}
              value={priority}
              onChange={setPriority}
            >
              {priorityOptions.map(opt => (
                <Option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Col>

          {showAdvancedFilters && (
            <>
              <Col xs={24} sm={12} md={6}>
                <RadioGroup 
                  value={isFavorite} 
                  onChange={(e) => setIsFavorite(e.target.value)}
                  buttonStyle="solid"
                >
                  <Radio.Button value={undefined}>全部</Radio.Button>
                  <Radio.Button value={true}>
                    <StarFilled style={{ color: '#fadb14' }} /> 已收藏
                  </Radio.Button>
                  <Radio.Button value={false}>未收藏</Radio.Button>
                </RadioGroup>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <RadioGroup 
                  value={hasSummary} 
                  onChange={(e) => setHasSummary(e.target.value)}
                  buttonStyle="solid"
                >
                  <Radio.Button value={undefined}>全部</Radio.Button>
                  <Radio.Button value={true}>
                    <RobotOutlined /> 有摘要
                  </Radio.Button>
                  <Radio.Button value={false}>无摘要</Radio.Button>
                </RadioGroup>
              </Col>

              {tags.length > 0 && (
                <Col span={24}>
                  <Space wrap>
                    <TagsOutlined style={{ color: '#9ca3af' }} />
                    <span style={{ color: '#6b7280' }}>标签筛选:</span>
                    {tags.map(tag => (
                      <CheckableTag
                        key={tag.id}
                        checked={selectedTags.includes(tag.id)}
                        onChange={(checked) => handleTagChange(tag.id, checked)}
                        style={{
                          background: selectedTags.includes(tag.id) 
                            ? `${tag.color}20` 
                            : undefined,
                          color: tag.color || undefined,
                          borderColor: tag.color ? `${tag.color}40` : undefined
                        }}
                      >
                        {tag.name}
                      </CheckableTag>
                    ))}
                  </Space>
                </Col>
              )}
            </>
          )}
        </Row>
      </Card>

      {showStats && statistics && (
        <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
          <Col xs={12} sm={6}>
            <Card hoverable>
              <Statistic
                title="总内容数"
                value={statistics.total_count}
                prefix={<UnorderedListOutlined />}
                valueStyle={{ color: '#667eea' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card hoverable>
              <Statistic
                title="收藏数"
                value={statistics.favorite_count}
                prefix={<StarFilled style={{ color: '#fadb14' }} />}
                valueStyle={{ color: '#f59e0b' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card hoverable>
              <Statistic
                title="URL链接数"
                value={statistics.url_count}
                prefix={<GlobalOutlined />}
                valueStyle={{ color: '#3b82f6' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card hoverable>
              <Statistic
                title="已生成摘要"
                value={statistics.summary_count}
                prefix={<RobotOutlined />}
                valueStyle={{ color: '#8b5cf6' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {selectedIds.length > 0 && (
        <Card style={{ marginBottom: '20px', background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
          <Space>
            <Checkbox 
              checked={selectedIds.length === filteredContents.length && filteredContents.length > 0}
              indeterminate={selectedIds.length > 0 && selectedIds.length < filteredContents.length}
              onChange={handleSelectAll}
            />
            <span style={{ color: '#1e40af' }}>
              已选择 {selectedIds.length} / {filteredContents.length} 项
            </span>
          </Space>
        </Card>
      )}

      <Spin spinning={loading}>
        {filteredContents.length === 0 ? (
          <Empty 
            description={
              <div>
                <p>暂无内容</p>
                <p style={{ color: '#9ca3af', fontSize: '12px' }}>
                  点击右上角"添加内容"开始收集，或调整筛选条件
                </p>
              </div>
            }
            style={{ padding: '60px 20px' }}
          />
        ) : (
          <div className="content-grid">
            {filteredContents.map((content, index) => (
              <div 
                key={content.id} 
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ContentCard 
                  content={content} 
                  onUpdate={fetchData}
                  showCheckbox={selectedIds.length > 0}
                  isChecked={selectedIds.includes(content.id)}
                  onCheck={(checked) => handleItemCheck(content.id, checked)}
                />
              </div>
            ))}
          </div>
        )}
      </Spin>

      <Modal
        title="批量操作"
        open={batchOperationVisible}
        onCancel={() => setBatchOperationVisible(false)}
        footer={null}
        width={500}
      >
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Tag color="blue" style={{ fontSize: '14px', padding: '8px 16px' }}>
            已选择 {selectedIds.length} 项内容
          </Tag>
        </div>

        <Divider>选择操作</Divider>

        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Button 
              block 
              size="large"
              icon={<StarOutlined />}
              onClick={() => handleBatchOperation('favorite')}
              loading={actionLoading}
            >
              批量收藏
            </Button>
          </Col>
          <Col span={12}>
            <Button 
              block 
              size="large"
              icon={<StarFilled />}
              onClick={() => handleBatchOperation('unfavorite')}
              loading={actionLoading}
            >
              取消收藏
            </Button>
          </Col>
          <Col span={12}>
            <Button 
              block 
              size="large"
              icon={<RobotOutlined />}
              onClick={() => handleBatchOperation('generate_summary')}
              loading={actionLoading}
            >
              批量生成摘要
            </Button>
          </Col>
          <Col span={12}>
            <Button 
              block 
              size="large"
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                Modal.confirm({
                  title: '确认删除',
                  content: `确定要删除选中的 ${selectedIds.length} 项内容吗？此操作不可恢复。`,
                  okText: '确定删除',
                  okType: 'danger',
                  cancelText: '取消',
                  onOk: () => handleBatchOperation('delete')
                });
              }}
            >
              批量删除
            </Button>
          </Col>
        </Row>

        {tags.length > 0 && (
          <>
            <Divider>批量标签操作</Divider>
            <div>
              <p style={{ marginBottom: '12px', color: '#6b7280' }}>选择要添加/移除的标签：</p>
              <Space wrap>
                {tags.map(tag => (
                  <Tooltip key={tag.id} title={`点击为选中内容添加"${tag.name}"标签`}>
                    <Tag 
                      color={tag.color}
                      style={{ cursor: 'pointer', padding: '6px 12px' }}
                      onClick={() => handleBatchOperation('add_tags', [tag.id])}
                    >
                      + 添加 "{tag.name}"
                    </Tag>
                  </Tooltip>
                ))}
              </Space>
            </div>
          </>
        )}
      </Modal>
    </LayoutContent>
  );
};

export default HomePage;
