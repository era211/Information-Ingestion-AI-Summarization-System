from openai import OpenAI, AzureOpenAI
from typing import Optional, List, Dict, Any
import json
from ..config import settings
from ..services.config_service import ConfigService
from ..schemas.model_config import ModelProvider


class AIService:
    def __init__(self):
        self.config_service = ConfigService()
        self.client = None
        self._init_client()
    
    def _init_client(self):
        config = self.config_service.get_config()
        
        if not config.api_key or not config.api_key.strip():
            self.client = None
            self.model = config.model_name
            return
        
        try:
            if config.provider == ModelProvider.OPENAI:
                client_kwargs = {"api_key": config.api_key}
                if config.api_base and config.api_base.strip():
                    client_kwargs["base_url"] = config.api_base
                
                self.client = OpenAI(**client_kwargs)
            
            elif config.provider == ModelProvider.DEEPSEEK:
                client_kwargs = {
                    "api_key": config.api_key,
                    "base_url": config.api_base or "https://api.deepseek.com"
                }
                self.client = OpenAI(**client_kwargs)
            
            elif config.provider == ModelProvider.QWEN:
                client_kwargs = {
                    "api_key": config.api_key,
                    "base_url": config.api_base or "https://dashscope.aliyuncs.com/compatible-mode/v1"
                }
                self.client = OpenAI(**client_kwargs)
            
            elif config.provider == ModelProvider.ERNIE:
                client_kwargs = {
                    "api_key": config.api_key,
                    "base_url": config.api_base or "https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop"
                }
                self.client = OpenAI(**client_kwargs)
            
            elif config.provider == ModelProvider.AZURE:
                if not config.api_base:
                    self.client = None
                    self.model = config.model_name
                    return
                
                client_kwargs = {
                    "api_key": config.api_key,
                    "azure_endpoint": config.api_base,
                    "api_version": config.api_version or "2024-02-15-preview"
                }
                
                self.client = AzureOpenAI(**client_kwargs)
            
            elif config.provider == ModelProvider.CUSTOM:
                if not config.api_base:
                    self.client = None
                    self.model = config.model_name
                    return
                
                client_kwargs = {
                    "api_key": config.api_key,
                    "base_url": config.api_base
                }
                
                self.client = OpenAI(**client_kwargs)
            
            else:
                self.client = None
            
            self.model = config.model_name
            
        except Exception as e:
            print(f"Error initializing AI client: {e}")
            self.client = None
            self.model = config.model_name
    
    def _reload_config(self):
        self._init_client()
    
    def generate_summary(self, content: str, max_length: int = 500) -> Optional[str]:
        if not self.client:
            return self._generate_dummy_summary(content, max_length)
        
        try:
            prompt = f"请为以下内容生成一个简洁的摘要，控制在{max_length}字以内：\n\n{content}"
            
            config = self.config_service.get_config()
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "你是一个专业的文本摘要助手，能够准确提取关键信息并生成简洁明了的摘要。"},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=config.max_tokens,
                temperature=config.temperature
            )
            
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Error generating summary: {e}")
            return self._generate_dummy_summary(content, max_length)
    
    def generate_multi_content_summary(self, contents: list, summary_type: str = "weekly") -> Optional[str]:
        if not self.client:
            return self._generate_dummy_multi_summary(contents, summary_type)
        
        try:
            content_text = "\n\n".join([f"【{i+1}. {c.title}】\n{c.content[:1000]}" for i, c in enumerate(contents)])
            
            prompt = f"请根据以下多篇内容，生成一个{summary_type}总结。要求：\n"
            prompt += "1. 概括主要内容和关键点\n"
            prompt += "2. 提取共同主题\n"
            prompt += "3. 结构清晰，逻辑分明\n\n"
            prompt += f"内容列表：\n{content_text}"
            
            config = self.config_service.get_config()
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": f"你是一个专业的总结助手，能够根据多篇内容生成高质量的{summary_type}总结。"},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=config.max_tokens,
                temperature=config.temperature
            )
            
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Error generating multi-content summary: {e}")
            return self._generate_dummy_multi_summary(contents, summary_type)
    
    def generate_keyword_summary(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str = "comprehensive"
    ) -> Optional[Dict[str, Any]]:
        if not self.client:
            return self._generate_dummy_keyword_summary(keyword, search_results, summary_style)
        
        try:
            combined_content = self._prepare_search_results_for_summary(search_results)
            
            style_instructions = self._get_style_instructions(summary_style)
            
            system_prompt = """你是一个专业的信息整合与总结专家。你的任务是：
1. 分析多个来源的信息
2. 去重和整合相关内容
3. 提取核心观点和关键信息
4. 生成结构化、高质量的总结

请以JSON格式返回结果，包含以下字段：
- summary: 综合总结文本
- key_points: 核心要点列表（字符串数组）
- confidence: 信息置信度（0-1之间的浮点数）
- main_themes: 主要主题列表（字符串数组）

请直接返回JSON，不要添加任何其他内容。"""
            
            user_prompt = f"""关键词："{keyword}"

请根据以下搜索结果，生成一个关于"{keyword}"的综合总结：

{combined_content}

{style_instructions}"""
            
            config = self.config_service.get_config()
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=config.max_tokens,
                temperature=config.temperature,
                response_format={"type": "json_object"}
            )
            
            result_text = response.choices[0].message.content.strip()
            
            try:
                result = json.loads(result_text)
            except json.JSONDecodeError:
                result = {
                    "summary": result_text,
                    "key_points": [],
                    "confidence": 0.7,
                    "main_themes": []
                }
            
            sources_used = [r.get("source", "未知来源") for r in search_results]
            result["sources_used"] = sources_used
            result["source_count"] = len(search_results)
            
            return result
        except Exception as e:
            print(f"Error generating keyword summary: {e}")
            return self._generate_dummy_keyword_summary(keyword, search_results, summary_style)
    
    def _prepare_search_results_for_summary(self, search_results: List[Dict[str, Any]], max_chars: int = 6000) -> str:
        result_text = ""
        
        for i, result in enumerate(search_results):
            section = f"\n--- 来源 {i+1}: {result.get('source', '未知来源')} ---\n"
            section += f"标题: {result.get('title', '无标题')}\n"
            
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
    
    def _get_style_instructions(self, style: str) -> str:
        styles = {
            "comprehensive": """总结风格：综合全面
要求：
1. 提供详细的综合总结
2. 包含背景信息和上下文
3. 深度分析各个观点
4. 字数在300-500字之间
5. 至少提取5个核心要点""",
            
            "concise": """总结风格：简洁精炼
要求：
1. 提供高度浓缩的总结
2. 只保留最核心的信息
3. 字数在150-200字之间
4. 提取3-5个核心要点""",
            
            "bullet": """总结风格：要点式
要求：
1. 以要点列表形式呈现
2. 每个要点独立成段
3. 清晰标注主要信息来源
4. 提取5-8个核心要点"""
        }
        
        return styles.get(style, styles["comprehensive"])
    
    def _generate_dummy_summary(self, content: str, max_length: int) -> str:
        if len(content) <= max_length:
            return content
        return content[:max_length] + "..."
    
    def _generate_dummy_multi_summary(self, contents: list, summary_type: str) -> str:
        if not contents:
            return "没有可总结的内容。"
        
        titles = [c.title for c in contents]
        summary = f"本次{summary_type}总结包含以下{len(contents)}篇内容：\n\n"
        for i, title in enumerate(titles, 1):
            summary += f"{i}. {title}\n"
        
        summary += "\n主要内容涵盖上述各篇文章的核心要点。建议配置有效的大模型API密钥以获得智能总结功能。"
        return summary
    
    def _generate_dummy_keyword_summary(
        self,
        keyword: str,
        search_results: List[Dict[str, Any]],
        summary_style: str
    ) -> Dict[str, Any]:
        if not search_results:
            return {
                "summary": f"未找到关于\"{keyword}\"的相关信息。",
                "key_points": [],
                "confidence": 0.0,
                "main_themes": [],
                "sources_used": [],
                "source_count": 0
            }
        
        titles = [r.get("title", "无标题") for r in search_results]
        sources = [r.get("source", "未知来源") for r in search_results]
        
        all_summaries = []
        all_key_points = []
        
        for i, result in enumerate(search_results):
            summary = result.get("summary", "") or result.get("cleaned_summary", "")
            if summary:
                all_summaries.append(summary[:200])
                
                sentences = summary.split("。")[:3]
                for sent in sentences:
                    if sent.strip() and len(sent.strip()) > 10:
                        all_key_points.append(sent.strip() + "。")
        
        combined_summary = f"关于\"{keyword}\"的综合总结：\n\n"
        combined_summary += f"共检索到 {len(search_results)} 个相关来源，包括："
        for title in titles:
            combined_summary += f"\n- {title}"
        
        combined_summary += "\n\n主要内容涵盖了相关领域的最新发展动态和关键信息。"
        combined_summary += "\n\n【提示】配置有效的大模型API密钥以获得更智能的AI总结功能。"
        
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
            "source_count": len(search_results)
        }
