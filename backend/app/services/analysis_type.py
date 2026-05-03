from enum import Enum


class AnalysisType(str, Enum):
    FACT_SUMMARY = "fact_summary"
    TREND_ANALYSIS = "trend_analysis"
    PERSPECTIVE_COMPARISON = "perspective_comparison"


ANALYSIS_TYPE_LABELS = {
    AnalysisType.FACT_SUMMARY: "事实总结",
    AnalysisType.TREND_ANALYSIS: "趋势分析",
    AnalysisType.PERSPECTIVE_COMPARISON: "观点对比",
}

ANALYSIS_TYPE_DESCRIPTIONS = {
    AnalysisType.FACT_SUMMARY: "整合多源信息，提取核心事实，生成客观全面的综合总结",
    AnalysisType.TREND_ANALYSIS: "基于时间维度分析信息变化，识别发展趋势和演变路径",
    AnalysisType.PERSPECTIVE_COMPARISON: "对比不同来源的立场差异，分析各方观点的异同",
}
