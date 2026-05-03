import json
from typing import Dict, Any, List
from collections import defaultdict
from .base_analyzer import BaseAnalyzer
from .analysis_type import AnalysisType


class PerspectiveComparisonAnalyzer(BaseAnalyzer):
    @property
    def analysis_type(self) -> str:
        return AnalysisType.PERSPECTIVE_COMPARISON

    @property
    def system_prompt(self) -> str:
        return """你是一个专业的观点对比分析专家。你的任务是：
1. 识别不同来源之间的立场差异
2. 对比各方观点的异同点
3. 分析争议焦点和共识领域
4. 评估各方观点的证据强度

请以JSON格式返回结果，包含以下字段：
- summary: 观点对比总结文本
- perspectives: 各方观点列表（每个观点包含source、stance、key_points、evidence_strength字段）
- consensus_areas: 共识领域列表
- contested_areas: 争议领域列表（每个争议包含topic、perspectives字段）
- stance_distribution: 立场分布统计（支持、反对、中立的数量和占比）
- neutral_assessment: 中立评估（对各方观点的客观评价）
- confidence: 整体分析置信度（0-1之间的浮点数）

请直接返回JSON，不要添加任何其他内容。"""

    def build_user_prompt(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive"
    ) -> str:
        combined_content = self._prepare_search_results_by_source(search_results)

        style_instructions = self._get_style_instructions(summary_style)

        user_prompt = f"""分析主题："{keyword}"

请根据以下来自不同来源的信息，进行观点对比分析：

{combined_content}

{style_instructions}"""

        return user_prompt

    def _prepare_search_results_by_source(
        self,
        search_results: List[Dict[str, Any]],
        max_chars: int = 6000
    ) -> str:
        grouped_results = defaultdict(list)
        for result in search_results:
            source = result.get('source', '未知来源')
            grouped_results[source].append(result)

        result_text = ""

        for source_name, results in grouped_results.items():
            section = f"\n{'='*60}\n"
            section += f"【来源】{source_name}\n"
            section += f"{'='*60}\n"

            for i, result in enumerate(results):
                section += f"\n--- 文章 {i + 1}: {result.get('title', '无标题')} ---\n"

                published_at = result.get('published_at')
                if published_at:
                    section += f"发布时间: {published_at}\n"

                summary = result.get('summary', '') or result.get('cleaned_summary', '')
                if summary:
                    section += f"内容摘要: {summary}\n"

            if len(result_text) + len(section) <= max_chars:
                result_text += section
            else:
                remaining = max_chars - len(result_text)
                if remaining > 100:
                    result_text += section[:remaining]
                break

        if not result_text.strip():
            result_text = "没有可用的搜索结果进行观点对比分析。"

        return result_text

    def parse_response(self, response_text: str) -> Dict[str, Any]:
        try:
            result = json.loads(response_text)
        except json.JSONDecodeError:
            result = {
                "summary": response_text,
                "perspectives": [],
                "consensus_areas": [],
                "contested_areas": [],
                "stance_distribution": {"support": 0, "oppose": 0, "neutral": 0, "total": 0},
                "neutral_assessment": "",
                "confidence": 0.7
            }

        if "summary" not in result:
            result["summary"] = response_text[:1000] if response_text else ""
        if "perspectives" not in result:
            result["perspectives"] = []
        if "consensus_areas" not in result:
            result["consensus_areas"] = []
        if "contested_areas" not in result:
            result["contested_areas"] = []
        if "stance_distribution" not in result:
            result["stance_distribution"] = {"support": 0, "oppose": 0, "neutral": 0, "total": 0}
        if "neutral_assessment" not in result:
            result["neutral_assessment"] = ""
        if "confidence" not in result:
            result["confidence"] = 0.7

        return result

    def _get_style_instructions(self, style: str) -> str:
        styles = {
            "comprehensive": """分析风格：综合全面
要求：
1. 提供详细的观点对比分析
2. 深入分析各方立场的差异和共同点
3. 识别争议焦点和共识领域
4. 字数在400-600字之间
5. 至少识别3个不同的立场观点""",

            "concise": """分析风格：简洁精炼
要求：
1. 提供高度浓缩的观点对比分析
2. 只保留最核心的立场差异和共识
3. 字数在200-300字之间
4. 识别2-3个主要立场观点""",

            "bullet": """分析风格：要点式
要求：
1. 以要点列表形式呈现观点对比分析
2. 每个立场独立成段，清晰标注来源
3. 用对比表格或并列列表呈现异同
4. 识别3-5个立场观点和2-3个争议焦点"""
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
                "summary": f"未找到关于\"{keyword}\"的足够信息进行观点对比分析。",
                "perspectives": [],
                "consensus_areas": [],
                "contested_areas": [],
                "stance_distribution": {"support": 0, "oppose": 0, "neutral": 0, "total": 0},
                "neutral_assessment": "",
                "confidence": 0.0,
                "sources_used": [],
                "source_count": 0,
                "analysis_type": self.analysis_type
            }

        from collections import defaultdict
        grouped_results = defaultdict(list)
        for result in search_results:
            source = result.get('source', '未知来源')
            grouped_results[source].append(result)

        sources = [r.get("source", "未知来源") for r in search_results]
        unique_sources = list(set(sources))

        perspectives = []
        for source_name, results in grouped_results.items():
            perspectives.append({
                "source": source_name,
                "stance": "待分析",
                "key_points": [r.get('title', '无标题') for r in results[:3]],
                "evidence_strength": "未知"
            })

        combined_summary = f"关于\"{keyword}\"的观点对比分析：\n\n"
        combined_summary += f"共检索到 {len(search_results)} 个相关信息源，来自 {len(unique_sources)} 个不同来源。\n\n"

        combined_summary += "【信息来源分布】\n"
        for source_name, results in grouped_results.items():
            combined_summary += f"- {source_name}: {len(results)} 篇文章\n"

        combined_summary += "\n【注意】配置有效的大模型API密钥可获得更智能的观点对比分析功能，包括：\n"
        combined_summary += "- 自动识别不同来源的立场差异\n"
        combined_summary += "- 对比各方观点的异同点\n"
        combined_summary += "- 分析争议焦点和共识领域\n"
        combined_summary += "- 评估各方观点的证据强度"

        return {
            "summary": combined_summary,
            "perspectives": perspectives,
            "consensus_areas": ["需要AI分析才能识别共识领域"],
            "contested_areas": [
                {
                    "topic": "需要AI分析才能识别争议领域",
                    "perspectives": []
                }
            ],
            "stance_distribution": {
                "support": 0,
                "oppose": 0,
                "neutral": len(unique_sources),
                "total": len(unique_sources)
            },
            "neutral_assessment": "当前为基础分析模式，配置大模型API后可获得深度观点对比分析。基于现有信息来源的多样性，建议关注不同来源的报道角度差异。",
            "confidence": 0.3,
            "sources_used": sources,
            "source_count": len(search_results),
            "analysis_type": self.analysis_type
        }
