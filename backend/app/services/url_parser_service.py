import requests
from bs4 import BeautifulSoup
from typing import Dict, Optional
from urllib.parse import urlparse


class URLParserService:
    def __init__(self):
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
    
    def parse_url(self, url: str) -> Optional[Dict[str, str]]:
        try:
            parsed_url = urlparse(url)
            if not parsed_url.scheme or not parsed_url.netloc:
                return None
            
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            
            response.encoding = response.apparent_encoding
            soup = BeautifulSoup(response.text, "html.parser")
            
            for script in soup(["script", "style", "nav", "footer", "header"]):
                script.decompose()
            
            title = self._extract_title(soup)
            content = self._extract_content(soup)
            
            return {
                "title": title,
                "content": content,
                "source_url": url
            }
        except Exception as e:
            print(f"Error parsing URL {url}: {e}")
            return None
    
    def _extract_title(self, soup: BeautifulSoup) -> str:
        title_tag = soup.find("title")
        if title_tag and title_tag.get_text():
            return title_tag.get_text(strip=True)
        
        h1_tag = soup.find("h1")
        if h1_tag and h1_tag.get_text():
            return h1_tag.get_text(strip=True)
        
        return "Untitled Content"
    
    def _extract_content(self, soup: BeautifulSoup) -> str:
        article = soup.find("article")
        if article:
            return self._clean_text(article.get_text())
        
        main = soup.find("main")
        if main:
            return self._clean_text(main.get_text())
        
        body = soup.find("body")
        if body:
            return self._clean_text(body.get_text())
        
        return ""
    
    def _clean_text(self, text: str) -> str:
        lines = [line.strip() for line in text.splitlines()]
        lines = [line for line in lines if line]
        return "\n".join(lines)
