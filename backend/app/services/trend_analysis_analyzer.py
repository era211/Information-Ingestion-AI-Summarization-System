import json
from typing import Dict, Any, List
from datetime import datetime
from .base_analyzer import BaseAnalyzer
from .analysis_type import AnalysisType


class TrendAnalysisAnalyzer(BaseAnalyzer):
    @property
    def analysis_type(self) -> str:
        return AnalysisType.TREND_ANALYSIS

    @property
    def system_prompt(self) -> str:
        return """你是一个专业的趋势分析专家。你的任务是：
1. 基于时间维度分析信息变化
2. 识别发展趋势和演变路径
3. 提取关键时间节点和里程碑事件
4. 预测未来可能的发展方向

请以JSON格式返回结果，包含以下字段：
- summary: 趋势分析总结文本
- key_trends: 主要趋势列表（每个趋势包含trend_name、description、confidence字段）
- timeline: 时间线事件列表（每个事件包含time、event、impact字段）
- emerging_signals: 新兴信号/早期迹象列表
- future_outlook: 未来展望（包含short_term、mid_term、long_term）
- confidence: 整体分析置信度（0-1之间的浮点数）

请直接返回JSON，不要添加任何其他内容。"""

    def build_user_prompt(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive"
    ) -> str:
        combined_content = self._prepare_search_results_with_time(search_results)

        style_instructions = self._get_style_instructions(summary_style)

        user_prompt = f"""分析主题："{keyword}"

请根据以下带有时间信息的搜索结果，进行趋势分析：

{combined_content}

{style_instructions}"""

        return user_prompt

    def _prepare_search_results_with_time(
        self,
        search_results: List[Dict[str, Any]],
        max_chars: int = 6000
    ) -> str:
        sorted_results = self._sort_results_by_time(search_results)
        result_text = ""

        for i, result in enumerate(sorted_results):
            section = f"\n--- 来源 {i + 1} ---\n"
            section += f"标题: {result.get('title', '无标题')}\n"

            published_at = result.get('published_at')
            if published_at:
                section += f"发布时间: {published_at}\n"
            else:
                section += "发布时间: 未知\n"

            summary = result.get('summary', '') or result.get('cleaned_summary', '')
            if summary:
                section += f"内容摘要: {summary}\n"

            source = result.get('source', '未知来源')
            section += f"信息来源: {source}\n"

            if len(result_text) + len(section) <= max_chars:
                result_text += section
            else:
                remaining = max_chars - len(result_text)
                if remaining > 100:
                    result_text += section[:remaining]
                break

        if not result_text.strip():
            result_text = "没有可用的带时间信息的搜索结果。"

        return result_text

    def _sort_results_by_time(self, search_results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        def get_time_value(result: Dict[str, Any]) -> tuple:
            published_at = result.get('published_at')
            if published_at:
                if isinstance(published_at, datetime):
                    return (0, published_at)
                elif isinstance(published_at, str):
                    try:
                        if 'T' in published_at:
                            dt = datetime.fromisoformat(published_at.replace('Z', '+00:00'))
                        else:
                            dt = datetime.strptime(published_at, '%Y-%m-%d')
                        return (0, dt)
                    except (ValueError, TypeError):
                        pass
            return (1, datetime.min)

        return sorted(search_results, key=get_time_value)

    def parse_response(self, response_text: str) -> Dict[str, Any]:
        try:
            result = json.loads(response_text)
        except json.JSONDecodeError:
            result = {
                "summary": response_text,
                "key_trends": [],
                "timeline": [],
                "emerging_signals": [],
                "future_outlook": {"short_term": "", "mid_term": "", "long_term": ""},
                "confidence": 0.7
            }

        if "summary" not in result:
            result["summary"] = response_text[:1000] if response_text else ""
        if "key_trends" not in result:
            result["key_trends"] = []
        if "timeline" not in result:
            result["timeline"] = []
        if "emerging_signals" not in result:
            result["emerging_signals"] = []
        if "future_outlook" not in result:
            result["future_outlook"] = {"short_term": "", "mid_term": "", "long_term": ""}
        if "confidence" not in result:
            result["confidence"] = 0.7

        return result

    def _get_style_instructions(self, style: str) -> str:
        styles = {
            "comprehensive": """分析风格：综合全面
要求：
1. 提供详细的趋势分析
2. 包含完整的时间线和关键事件
3. 深入分析趋势演变的驱动因素
4. 字数在400-600字之间
5. 至少识别3个主要趋势和5个时间节点""",

            "concise": """分析风格：简洁精炼
要求：
1. 提供高度浓缩的趋势分析
2. 只保留最核心的趋势和关键节点
3. 字数在200-300字之间
4. 识别2-3个主要趋势和3-5个时间节点""",

            "bullet": """分析风格：要点式
要求：
1. 以要点列表形式呈现趋势分析
2. 每个趋势独立成段，清晰标注时间维度
3. 时间线以清晰的时间顺序呈现
4. 识别3-5个主要趋势和5-8个时间节点"""
        }

        return styles.get(style, styles["comprehensive"])

    def _generate_dummy_analysis(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str
    ) -> Dict[str, Any]:
        if not search_results:
            return {
                "summary": f"未找到关于\"{keyword}\"的足够信息进行趋势分析。",
                "key_trends": [],
                "timeline": [],
                "emerging_signals": [],
                "future_outlook": {"short_term": "", "mid_term": "", "long_term": ""},
                "confidence": 0.0,
                "sources_used": [],
                "source_count": 0,
                "analysis_type": self.analysis_type
            }

        sorted_results = self._sort_results_by_time(search_results)
        sources = [r.get("source", "未知来源") for r in search_results]

        timeline = []
        key_trends = []

        for i, result in enumerate(sorted_results):
            published_at = result.get('published_at', '未知时间')
            title = result.get('title', '无标题')

            timeline.append({
                "time": str(published_at),
                "event": title[:100] + "..." if len(title) > 100 else title,
                "impact": "中等"
            })

        if len(sorted_results) >= 2:
            key_trends.append({
                "trend_name": "信息关注度变化",
                "description": f"从检索到的{len(sorted_results)}个信息源来看，关于\"{keyword}\"的信息呈现持续发布状态",
                "confidence": 0.5
            })

        combined_summary = f"关于\"{keyword}\"的趋势分析：\n\n"
        combined_summary += f"共检索到 {len(search_results)} 个相关信息源。\n\n"
        combined_summary += "【趋势概览】\n"
        combined_summary += "基于现有信息，观察到以下趋势特征：\n"
        combined_summary += f"- 信息发布时间跨度：从最早的 {timeline[0]['time'] if timeline else '未知'} 到最近的 {timeline[-1]['time'] if timeline else '未知'}\n"
        combined_summary += f"- 信息来源分布：涵盖 {len(set(sources))} 个不同来源\n\n"

        combined_summary += "【注意】配置有效的大模型API密钥可获得更智能的趋势分析功能，包括：\n"
        combined_summary += "- 自动识别发展趋势和演变路径\n"
        combined_summary += "- 提取关键时间节点和里程碑事件\n"
        combined_summary += "- 预测未来可能的发展方向"

        return {
            "summary": combined_summary,
            "key_trends": key_trends,
            "timeline": timeline[:10],
            "emerging_signals": [],
            "future_outlook": {
                "short_term": "需更多实时数据进行短期趋势预测",
                "mid_term": "建议持续追踪该领域的最新发展",
                "long_term": "长期趋势需要更广泛的时间跨度数据"
            },
            "confidence": 0.5,
            "sources_used": sources,
            "source_count": len(search_results),
            "analysis_type": self.analysis_type
        }
