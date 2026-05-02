import React, { useState } from 'react';
import { Card, Tag, Button, Popconfirm, message, Tooltip, Checkbox, Space } from 'antd';
import { 
  EyeOutlined, 
  DeleteOutlined, 
  GlobalOutlined,
  StarOutlined,
  StarFilled,
  RobotOutlined,
  TagsOutlined
} from '@ant-design/icons';
import { Content, Tag as TagType, Priority } from '../../types';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

interface ContentCardProps {
  content: Content;
  onUpdate?: () => void;
  showActions?: boolean;
  showCheckbox?: boolean;
  isChecked?: boolean;
  onCheck?: (checked: boolean) => void;
}

const priorityColors: Record<Priority, string> = {
  low: 'blue',
  medium: 'gold',
  high: 'orange',
  urgent: 'red'
};

const priorityLabels: Record<Priority, string> = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急'
};

const ContentCard: React.FC<ContentCardProps> = ({ 
  content, 
  onUpdate, 
  showActions = true,
  showCheckbox = false,
  isChecked = false,
  onCheck
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      await api.contents.delete(content.id);
      message.success('删除成功');
      onUpdate?.();
    } catch (error) {
      message.error('删除失败');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    try {
      setLoading(true);
      await api.contents.generateSummary(content.id);
      message.success('摘要生成成功');
      onUpdate?.();
    } catch (error) {
      message.error('摘要生成失败');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setFavoriteLoading(true);
      await api.contents.toggleFavorite(content.id);
      message.success(content.is_favorite ? '已取消收藏' : '已添加收藏');
      onUpdate?.();
    } catch (error) {
      message.error('操作失败');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const getSourceTypeTag = () => {
    if (content.source_type === 'url') {
      return (
        <Tag icon={<GlobalOutlined />} color="blue">
          URL链接
        </Tag>
      );
    }
    return <Tag color="green">文本</Tag>;
  };

  const getPriorityTag = () => {
    return (
      <Tag color={priorityColors[content.priority]}>
        {priorityLabels[content.priority]}优先级
      </Tag>
    );
  };

  const truncateText = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const handleCardClick = () => {
    navigate(`/content/${content.id}`);
  };

  const handleCheckboxChange = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCheck?.(!isChecked);
  };

  return (
    <Card
      className="content-card fade-in"
      hoverable
      onClick={handleCardClick}
      style={{
        position: 'relative',
        background: content.is_favorite 
          ? 'linear-gradient(135deg, #fff5f5 0%, #ffffff 100%)' 
          : 'white',
        borderLeft: content.priority === 'urgent' ? '4px solid #ef4444' : undefined
      }}
      actions={showActions ? [
        <Tooltip title="查看详情">
          <EyeOutlined 
            key="view" 
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
          />
        </Tooltip>,
        <Tooltip title={content.is_favorite ? "取消收藏" : "收藏"}>
          <span 
            className={`favorite-button ${content.is_favorite ? 'is-favorite' : ''}`}
            onClick={handleToggleFavorite}
          >
            {content.is_favorite ? <StarFilled /> : <StarOutlined />}
          </span>
        </Tooltip>,
        <Tooltip title="生成摘要">
          <Button 
            type="text" 
            icon={<RobotOutlined />}
            loading={loading}
            disabled={!!content.summary}
            onClick={(e) => {
              e.stopPropagation();
              handleGenerateSummary();
            }}
          />
        </Tooltip>,
        <Popconfirm
          title="确定删除此内容？"
          description="删除后无法恢复，确定要删除吗？"
          onConfirm={(e) => {
            e?.stopPropagation();
            handleDelete();
          }}
          okText="确定"
          cancelText="取消"
          okType="danger"
        >
          <Tooltip title="删除">
            <DeleteOutlined 
              key="delete" 
              onClick={(e) => e.stopPropagation()}
              style={{ color: '#ff4d4f' }}
            />
          </Tooltip>
        </Popconfirm>,
      ] : undefined}
    >
      <Card.Meta
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            {showCheckbox && (
              <Checkbox
                checked={isChecked}
                onClick={handleCheckboxChange}
              />
            )}
            <span 
              style={{ 
                flex: 1, 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'nowrap',
                fontWeight: 600,
                fontSize: '15px',
                color: '#1f2937'
              }}
            >
              {content.title}
            </span>
          </div>
        }
        description={
          <div>
            <Space wrap size="small" style={{ marginBottom: '12px' }}>
              {getSourceTypeTag()}
              {getPriorityTag()}
              {content.summary && (
                <Tag icon={<RobotOutlined />} color="purple">
                  已生成摘要
                </Tag>
              )}
              {content.is_favorite && (
                <Tag icon={<StarFilled />} color="red">
                  已收藏
                </Tag>
              )}
              {content.read_count > 0 && (
                <Tag color="cyan">
                  阅读 {content.read_count} 次
                </Tag>
              )}
            </Space>

            {content.tags && content.tags.length > 0 && (
              <Space wrap size="small" style={{ marginBottom: '12px' }}>
                <TagsOutlined style={{ color: '#9ca3af', fontSize: '12px' }} />
                {content.tags.map((tag: TagType) => (
                  <Tag 
                    key={tag.id} 
                    style={{ 
                      background: tag.color ? `${tag.color}20` : undefined,
                      color: tag.color || undefined,
                      borderColor: tag.color ? `${tag.color}40` : undefined,
                      margin: 0
                    }}
                  >
                    {tag.name}
                  </Tag>
                ))}
              </Space>
            )}

            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
              创建于 {new Date(content.created_at).toLocaleString('zh-CN')}
            </div>

            {content.summary ? (
              <div style={{ marginTop: '8px' }}>
                <div style={{ 
                  fontSize: '13px', 
                  color: '#6b7280', 
                  lineHeight: '1.8',
                  background: 'linear-gradient(135deg, #fdf4ff 0%, #faf5ff 100%)',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #e9d5ff'
                }}>
                  <span style={{ color: '#7c3aed', fontWeight: 500 }}>AI摘要: </span>
                  {truncateText(content.summary, 180)}
                </div>
              </div>
            ) : (
              <div style={{ 
                fontSize: '13px', 
                color: '#6b7280', 
                lineHeight: '1.8',
                maxHeight: '80px',
                overflow: 'hidden'
              }}>
                {truncateText(content.content, 180)}
              </div>
            )}

            {content.source_url && (
              <div style={{ 
                marginTop: '12px', 
                fontSize: '12px', 
                color: '#667eea',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                <GlobalOutlined style={{ marginRight: '4px' }} />
                {content.source_url}
              </div>
            )}
          </div>
        }
      />
    </Card>
  );
};

export default ContentCard;
