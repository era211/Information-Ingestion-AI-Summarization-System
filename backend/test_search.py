#!/usr/bin/env python
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.web_search_service import WebSearchService


def test_search_service():
    print("=" * 60)
    print("测试 WebSearchService - 真实网络搜索功能")
    print("=" * 60)
    
    service = WebSearchService()
    
    test_keywords = ["人工智能", "气候变化", "Python编程"]
    
    for keyword in test_keywords:
        print(f"\n{'#' * 60}")
        print(f"搜索关键词: {keyword}")
        print(f"{'#' * 60}")
        
        results = service.search(keyword, max_results=3)
        
        if results:
            for i, result in enumerate(results, 1):
                print(f"\n--- 结果 {i} ---")
                print(f"ID: {result.get('id')}")
                print(f"标题: {result.get('title')}")
                print(f"来源: {result.get('source')}")
                print(f"链接: {result.get('source_url')}")
                print(f"相关度: {result.get('relevance_score')}")
                print(f"发布时间: {result.get('published_at')}")
                
                summary = result.get('summary', '')
                if len(summary) > 200:
                    summary = summary[:200] + "..."
                print(f"摘要预览: {summary}")
        else:
            print("未找到结果")
    
    print("\n" + "=" * 60)
    print("测试完成")
    print("=" * 60)


if __name__ == "__main__":
    test_search_service()
