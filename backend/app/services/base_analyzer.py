from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from ..services.ai_service import AIService


class BaseAnalyzer(ABC):
    @property
    @abstractmethod
    def analysis_type(self) -> str:
        pass

    @property
    @abstractmethod
    def system_prompt(self) -> str:
        pass

    @abstractmethod
    def build_user_prompt(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive"
    ) -> str:
        pass

    @abstractmethod
    def parse_response(self, response_text: str) -> Dict[str, Any]:
        pass

    def analyze(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive",
        ai_service: Optional[AIService] = None
    ) -> Optional[Dict[str, Any]]:
        if not ai_service:
            ai_service = AIService()

        if not ai_service.client:
            return self._analyze_with_ai(
                keyword=keyword,
                search_results=search_results,
                summary_style=summary_style,
                ai_service=ai_service
            )
        else:
            return self._generate_dummy_analysis(
                keyword=keyword,
                search_results=search_results,
                summary_style=summary_style
            )

    def _analyze_with_ai(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str,
        ai_service: AIService
    ) -> Optional[Dict[str, Any]]:
        try:
            combined_content = self._prepare_search_results(search_results)
            user_prompt = self.build_user_prompt(keyword, search_results, summary_style)

            config = ai_service.config_service.get_config()

            response = ai_service.client.chat.completions.create(
                model=ai_service.model,
                messages=[
                    {"role": "system", "content": self.system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=config.max_tokens,
                temperature=config.temperature,
                response_format={"type": "json_object"}
            )

            result_text = response.choices[0].message.content.strip()
            result = self.parse_response(result_text)

            sources_used = [r.get("source", "未知来源") for r in search_results]
            result["sources_used"] = sources_used
            result["source_count"] = len(search_results)
            result["analysis_type"] = self.analysis_type

            return result

        except Exception as e:
            print(f"Error in {self.__class__.__name__}: {e}")
            return self._generate_dummy_analysis(keyword, search_results, summary_style)

    def _prepare_search_results(
        self,
        search_results: List[Dict[str, Any]],
        max_chars: int = 6000
    ) -> str:
        result_text = ""

        for i, result in enumerate(search_results):
            section = f"\n--- 来源 {i + 1}: {result.get('source', '未知来源')} ---\n"
            section += f"标题: {result.get('title', '无标题')}\n"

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

        return result_text

    @abstractmethod
    def _generate_dummy_analysis(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str
    ) -> Dict[str, Any]:
        pass
