from openai import OpenAI
from typing import Optional
from ..config import settings


class AIService:
    def __init__(self):
        self.client = None
        if settings.OPENAI_API_KEY:
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = settings.OPENAI_MODEL
    
    def generate_summary(self, content: str, max_length: int = 500) -> Optional[str]:
        if not self.client:
            return self._generate_dummy_summary(content, max_length)
        
        try:
            prompt = f"请为以下内容生成一个简洁的摘要，控制在{max_length}字以内：\n\n{content}"
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "你是一个专业的文本摘要助手，能够准确提取关键信息并生成简洁明了的摘要。"},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=max_length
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
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": f"你是一个专业的总结助手，能够根据多篇内容生成高质量的{summary_type}总结。"},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=2000
            )
            
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Error generating multi-content summary: {e}")
            return self._generate_dummy_multi_summary(contents, summary_type)
    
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
        
        summary += "\n主要内容涵盖上述各篇文章的核心要点。建议配置有效的OpenAI API密钥以获得智能总结功能。"
        return summary
