import React from 'react';
import { Card, Tag, Button, Popconfirm, message, Tooltip } from 'antd';
import { 
  EyeOutlined, 
  DeleteOutlined, 
  GlobalOutlined,
  EditOutlined,
  RobotOutlined
} from '@ant-design/icons';
import { Content } from '../../types';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

interface ContentCardProps {
  content: Content;
  onUpdate?: () => void;
  showActions?: boolean;
}

const ContentCard: React.FC<ContentCardProps> = ({ content, onUpdate, showActions = true }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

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

  const getSourceTypeTag = () => {
    if (content.source_type === 'url') {
      return <Tag icon={<GlobalOutlined />} color="blue">URL</Tag>;
    }
    return <Tag color="green">文本</Tag>;
  };

  const truncateText = (text: string, maxLength: number = 200) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <Card
      className="content-card"
      hoverable
      onClick={() => navigate(`/content/${content.id}`)}
      actions={showActions ? [
        <Tooltip title="查看详情">
          <EyeOutlined key="view" />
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
          onConfirm={(e) => {
            e?.stopPropagation();
            handleDelete();
          }}
          okText="确定"
          cancelText="取消"
        >
          <Tooltip title="删除">
            <DeleteOutlined key="delete" onClick={(e) => e.stopPropagation()} />
          </Tooltip>
        </Popconfirm>,
      ] : undefined}
    >
      <Card.Meta
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {content.title}
            </span>
            {getSourceTypeTag()}
          </div>
        }
        description={
          <div>
            <div style={{ marginBottom: '8px', fontSize: '12px', color: '#999' }}>
              创建时间: {new Date(content.created_at).toLocaleString('zh-CN')}
            </div>
            {content.summary ? (
              <div style={{ marginBottom: '8px' }}>
                <Tag color="purple" icon={<RobotOutlined />}>AI摘要</Tag>
                <div style={{ marginTop: '4px', color: '#666', lineHeight: '1.6' }}>
                  {truncateText(content.summary, 150)}
                </div>
              </div>
            ) : (
              <div style={{ color: '#666', lineHeight: '1.6' }}>
                {truncateText(content.content, 150)}
              </div>
            )}
            {content.source_url && (
              <div style={{ marginTop: '8px', fontSize: '12px', color: '#1890ff' }}>
                来源: {content.source_url}
              </div>
            )}
          </div>
        }
      />
    </Card>
  );
};

export default ContentCard;
