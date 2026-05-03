import json
from typing import Dict, Any, List
from .base_analyzer import BaseAnalyzer
from .analysis_type import AnalysisType


class FactSummaryAnalyzer(BaseAnalyzer):
    @property
    def analysis_type(self) -> str:
        return AnalysisType.FACT_SUMMARY

    @property
    def system_prompt(self) -> str:
        return """你是一个专业的信息整合与事实总结专家。你的任务是：
1. 分析多个来源的信息
2. 去重和整合相关内容
3. 提取核心事实和关键信息
4. 生成结构化、客观全面的总结

请以JSON格式返回结果，包含以下字段：
- summary: 综合总结文本（客观、中立的事实陈述）
- key_points: 核心事实要点列表（字符串数组）
- confidence: 信息置信度（0-1之间的浮点数，基于来源数量和一致性）
- main_themes: 主要主题列表（字符串数组）
- facts: 已确认的事实列表（每个事实包含content、sources字段）
- uncertainties: 不确定或有争议的信息列表

请直接返回JSON，不要添加任何其他内容。"""

    def build_user_prompt(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive"
    ) -> str:
        combined_content = self._prepare_search_results(search_results)

        style_instructions = self._get_style_instructions(summary_style)

        user_prompt = f"""关键词："{keyword}"

请根据以下搜索结果，生成一个关于"{keyword}"的客观事实总结：

{combined_content}

{style_instructions}"""

        return user_prompt

    def parse_response(self, response_text: str) -> Dict[str, Any]:
        try:
            result = json.loads(response_text)
        except json.JSONDecodeError:
            result = {
                "summary": response_text,
                "key_points": [],
                "confidence": 0.7,
                "main_themes": [],
                "facts": [],
                "uncertainties": []
            }

        if "summary" not in result:
            result["summary"] = response_text[:1000] if response_text else ""
        if "key_points" not in result:
            result["key_points"] = []
        if "confidence" not in result:
            result["confidence"] = 0.7
        if "main_themes" not in result:
            result["main_themes"] = []
        if "facts" not in result:
            result["facts"] = []
        if "uncertainties" not in result:
            result["uncertainties"] = []

        return result

    def _get_style_instructions(self, style: str) -> str:
        styles = {
            "comprehensive": """总结风格：综合全面
要求：
1. 提供详细的客观事实总结
2. 包含背景信息和上下文
3. 区分已确认事实和不确定信息
4. 字数在300-500字之间
5. 至少提取5个核心事实要点""",

            "concise": """总结风格：简洁精炼
要求：
1. 提供高度浓缩的事实总结
2. 只保留最核心的已确认事实
3. 字数在150-200字之间
4. 提取3-5个核心事实要点""",

            "bullet": """总结风格：要点式
要求：
1. 以要点列表形式呈现事实
2. 每个要点独立成段
3. 清晰标注主要信息来源
4. 区分已确认事实和待确认信息
5. 提取5-8个核心事实要点"""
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
                "summary": f"未找到关于\"{keyword}\"的相关事实信息。",
                "key_points": [],
                "confidence": 0.0,
                "main_themes": [],
                "sources_used": [],
                "source_count": 0,
                "analysis_type": self.analysis_type,
                "facts": [],
                "uncertainties": []
            }

        titles = [r.get("title", "无标题") for r in search_results]
        sources = [r.get("source", "未知来源") for r in search_results]

        all_summaries = []
        all_key_points = []
        facts = []

        for i, result in enumerate(search_results):
            summary = result.get("summary", "") or result.get("cleaned_summary", "")
            if summary:
                all_summaries.append(summary[:200])
                facts.append({
                    "content": summary[:100] + "..." if len(summary) > 100 else summary,
                    "sources": [result.get("source", "未知来源")]
                })

                sentences = [s.strip() for s in summary.split("。") if s.strip() and len(s.strip()) > 10]
                for sent in sentences[:3]:
                    all_key_points.append(sent + "。")

        combined_summary = f"关于\"{keyword}\"的事实总结：\n\n"
        combined_summary += f"共检索到 {len(search_results)} 个相关来源，包括："
        for title in titles[:5]:
            combined_summary += f"\n- {title}"
        if len(titles) > 5:
            combined_summary += f"\n- 等 {len(titles)} 个来源"

        combined_summary += "\n\n【注意】以下为基础事实整理，配置有效的大模型API密钥可获得更智能的事实分析功能。"

        key_points = all_key_points[:5] if all_key_points else [
            f"来源 {i+1}: {r.get('title', '无标题')[:50]}..." for i, r in enumerate(search_results[:5])
        ]

        main_themes = list(set([r.get("source", "") for r in search_results if r.get("source")]))

        return {
            "summary": combined_summary,
            "key_points": key_points,
            "confidence": 0.6,
            "main_themes": main_themes,
            "sources_used": sources,
            "source_count": len(search_results),
            "analysis_type": self.analysis_type,
            "facts": facts,
            "uncertainties": []
        }
