from typing import Dict, Any, List, Optional, Type
from .base_analyzer import BaseAnalyzer
from .analysis_type import AnalysisType, ANALYSIS_TYPE_LABELS, ANALYSIS_TYPE_DESCRIPTIONS
from .fact_summary_analyzer import FactSummaryAnalyzer
from .trend_analysis_analyzer import TrendAnalysisAnalyzer
from .perspective_comparison_analyzer import PerspectiveComparisonAnalyzer
from .ai_service import AIService


ANALYZER_REGISTRY: Dict[AnalysisType, Type[BaseAnalyzer]] = {
    AnalysisType.FACT_SUMMARY: FactSummaryAnalyzer,
    AnalysisType.TREND_ANALYSIS: TrendAnalysisAnalyzer,
    AnalysisType.PERSPECTIVE_COMPARISON: PerspectiveComparisonAnalyzer,
}


class AnalysisService:
    def __init__(self, ai_service: Optional[AIService] = None):
        self.ai_service = ai_service or AIService()
        self._analyzers: Dict[AnalysisType, BaseAnalyzer] = {}

    def _get_analyzer(self, analysis_type: AnalysisType) -> BaseAnalyzer:
        if analysis_type not in self._analyzers:
            analyzer_class = ANALYZER_REGISTRY.get(analysis_type)
            if not analyzer_class:
                raise ValueError(f"未知的分析类型: {analysis_type}")
            self._analyzers[analysis_type] = analyzer_class()
        return self._analyzers[analysis_type]

    def analyze(
        self,
        analysis_type: AnalysisType,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive"
    ) -> Optional[Dict[str, Any]]:
        analyzer = self._get_analyzer(analysis_type)
        return analyzer.analyze(
            keyword=keyword,
            search_results=search_results,
            summary_style=summary_style,
            ai_service=self.ai_service
        )

    def get_available_analysis_types(self) -> List[Dict[str, Any]]:
        return [
            {
                "type": analysis_type.value,
                "label": ANALYSIS_TYPE_LABELS.get(analysis_type, analysis_type.value),
                "description": ANALYSIS_TYPE_DESCRIPTIONS.get(analysis_type, ""),
                "enabled": analysis_type in ANALYZER_REGISTRY
            }
            for analysis_type in AnalysisType
        ]

    def get_analyzer_info(self, analysis_type: AnalysisType) -> Dict[str, Any]:
        analyzer = self._get_analyzer(analysis_type)
        return {
            "type": analysis_type.value,
            "label": ANALYSIS_TYPE_LABELS.get(analysis_type, analysis_type.value),
            "description": ANALYSIS_TYPE_DESCRIPTIONS.get(analysis_type, ""),
            "system_prompt": analyzer.system_prompt[:500] + "..." if len(analyzer.system_prompt) > 500 else analyzer.system_prompt
        }
