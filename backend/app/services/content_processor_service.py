import re
from typing import List, Dict, Optional, Tuple
from datetime import datetime


class ContentProcessorService:
    def __init__(self, max_content_length: int = 8000):
        self.max_content_length = max_content_length
    
    def clean_text(self, text: str) -> str:
        if not text:
            return ""
        
        text = re.sub(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', '', text)
        
        text = re.sub(r'[ \t]+', ' ', text)
        
        text = re.sub(r'\n{3,}', '\n\n', text)
        
        text = re.sub(r'[^\u4e00-\u9fa5\u0030-\u0039\u0041-\u005a\u0061-\u007a\u0020\u3002\uFF1F\uFF01\uFF0C\u3001\uFF1B\uFF1A\u3008\u3009\u3010\u3011\u300A\u300B\u2018\u2019\u201C\u201D\uFF08\uFF09\u3014\u3015\u2026\u2014\uFF0D\uFF0E\u0021\u0022\u0023\u0025\u0026\u0027\u0028\u0029\u002a\u002b\u002c\u002d\u002e\u002f\u003a\u003b\u003c\u003d\u003e\u003f\u0040\u005b\u005d\u005e\u005f\u0060\u007b\u007c\u007d\u007e]+', '', text)
        
        return text.strip()
    
    def remove_boilerplate(self, text: str) -> str:
        if not text:
            return ""
        
        boilerplate_patterns = [
            r'^Copyright.*$',
            r'^All rights reserved.*$',
            r'^广告$',
            r'^推荐阅读.*$',
            r'^相关文章.*$',
            r'^更多.*$',
            r'^免责声明.*$',
            r'^本文来自.*$',
            r'^未经授权.*$',
            r'^订阅.*$',
            r'^关注.*$',
            r'^分享.*$',
            r'^评论.*$',
        ]
        
        lines = text.split('\n')
        filtered_lines = []
        
        for line in lines:
            line_stripped = line.strip()
            is_boilerplate = False
            
            for pattern in boilerplate_patterns:
                if re.match(pattern, line_stripped, re.IGNORECASE):
                    is_boilerplate = True
                    break
            
            if not is_boilerplate and len(line_stripped) > 0:
                filtered_lines.append(line)
        
        return '\n'.join(filtered_lines)
    
    def truncate_content(self, text: str, max_length: Optional[int] = None) -> str:
        if max_length is None:
            max_length = self.max_content_length
        
        if len(text) <= max_length:
            return text
        
        last_sentence_end = self._find_last_sentence_end(text, max_length)
        
        if last_sentence_end > 0:
            return text[:last_sentence_end + 1] + "\n\n... [内容已截断]"
        else:
            return text[:max_length] + "\n\n... [内容已截断]"
    
    def _find_last_sentence_end(self, text: str, position: int) -> int:
        sentence_endings = ['。', '！', '？', '.', '!', '?', '\n\n']
        
        for ending in sentence_endings:
            last_pos = text.rfind(ending, 0, position)
            if last_pos != -1:
                return last_pos
        
        return -1
    
    def extract_key_sentences(self, text: str, max_sentences: int = 10) -> List[str]:
        sentences = self._split_into_sentences(text)
        
        ranked_sentences = self._rank_sentences(sentences)
        
        return [s["sentence"] for s in ranked_sentences[:max_sentences]]
    
    def _split_into_sentences(self, text: str) -> List[str]:
        sentences = []
        
        pattern = r'([^。！？.!?]+[。！？.!?]+)'
        matches = re.finditer(pattern, text)
        
        for match in matches:
            sentence = match.group(1).strip()
            if len(sentence) > 5:
                sentences.append(sentence)
        
        if not sentences:
            paragraphs = text.split('\n\n')
            sentences = [p.strip() for p in paragraphs if len(p.strip()) > 10]
        
        return sentences
    
    def _rank_sentences(self, sentences: List[str]) -> List[Dict]:
        ranked = []
        
        for i, sentence in enumerate(sentences):
            score = 0
            
            if len(sentence) > 20 and len(sentence) < 200:
                score += 2
            
            if i < 3:
                score += 3
            elif i >= len(sentences) - 2:
                score += 1
            
            important_keywords = ['重要', '关键', '核心', '主要', '首先', '其次', '最后', '总之', '因此', '然而']
            for keyword in important_keywords:
                if keyword in sentence:
                    score += 1
            
            numbered_pattern = r'^(\d+[、.．]|第[一二三四五六七八九十]+[章节条])'
            if re.match(numbered_pattern, sentence):
                score += 2
            
            ranked.append({
                "sentence": sentence,
                "score": score,
                "position": i
            })
        
        ranked.sort(key=lambda x: (x["score"], -x["position"]), reverse=True)
        
        return ranked
    
    def process_search_results(
        self,
        search_results: List[Dict],
        max_per_result: int = 1500,
        max_total: int = 8000
    ) -> Tuple[List[Dict], str]:
        processed_results = []
        total_combined = ""
        
        for i, result in enumerate(search_results):
            summary = result.get("summary", "")
            title = result.get("title", "")
            source = result.get("source", "")
            url = result.get("source_url", "")
            
            cleaned_summary = self.clean_text(summary)
            cleaned_summary = self.remove_boilerplate(cleaned_summary)
            
            available_for_this = min(max_per_result, max_total - len(total_combined))
            
            if available_for_this > 100:
                truncated_summary = self.truncate_content(cleaned_summary, available_for_this)
                
                processed_result = result.copy()
                processed_result["cleaned_summary"] = truncated_summary
                processed_result["original_length"] = len(summary)
                processed_result["processed_length"] = len(truncated_summary)
                
                processed_results.append(processed_result)
                
                section = f"\n【{i+1}. {title}】\n"
                section += f"来源: {source} | 链接: {url}\n"
                section += f"内容: {truncated_summary}\n"
                
                if len(total_combined) + len(section) <= max_total:
                    total_combined += section
                else:
                    break
        
        return processed_results, total_combined
    
    def estimate_reading_time(self, text: str) -> int:
        chinese_chars = len(re.findall(r'[\u4e00-\u9fa5]', text))
        english_words = len(re.findall(r'[a-zA-Z]+', text))
        
        reading_time = (chinese_chars // 300) + (english_words // 200) + 1
        
        return max(1, reading_time)
    
    def generate_metadata(self, text: str) -> Dict:
        chinese_chars = len(re.findall(r'[\u4e00-\u9fa5]', text))
        english_chars = len(re.findall(r'[a-zA-Z]', text))
        digits = len(re.findall(r'[0-9]', text))
        
        paragraphs = [p for p in text.split('\n\n') if p.strip()]
        sentences = self._split_into_sentences(text)
        
        return {
            "total_length": len(text),
            "chinese_characters": chinese_chars,
            "english_characters": english_chars,
            "digits": digits,
            "paragraph_count": len(paragraphs),
            "sentence_count": len(sentences),
            "estimated_reading_time_min": self.estimate_reading_time(text),
            "has_urls": bool(re.search(r'http[s]?://', text)),
            "has_numbers": digits > 0,
            "language": "zh" if chinese_chars > english_chars else "en"
        }
