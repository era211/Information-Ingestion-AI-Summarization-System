import requests
from bs4 import BeautifulSoup
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import random
import time
from urllib.parse import urlparse, quote


class WebSearchService:
    def __init__(self):
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7",
        }
        self.mock_data = self._generate_mock_data()
    
    def _generate_mock_data(self) -> Dict[str, List[Dict[str, Any]]]:
        mock_db = {
            "人工智能": [
                {
                    "title": "人工智能技术发展报告2024：大语言模型引领技术革新",
                    "summary": "本报告详细分析了2024年人工智能领域的最新发展趋势，重点探讨了大语言模型（LLM）在各行业的应用案例，包括医疗诊断、金融分析、教育培训等领域的突破。报告还预测了未来五年AI技术的发展方向，包括多模态AI、自主学习系统和AI安全等关键领域。",
                    "source_url": "https://example.com/ai-report-2024",
                    "source": "科技日报",
                    "relevance_score": 0.95
                },
                {
                    "title": "GPT-5与下一代AI：技术演进与应用前景",
                    "summary": "随着大语言模型技术的快速发展，下一代AI系统正在向更智能、更安全、更高效的方向演进。本文探讨了GPT-5等新一代模型可能带来的技术突破，包括更长的上下文窗口、更强的推理能力、更好的多模态理解以及显著降低的推理成本。同时分析了这些技术进步可能对各行业产生的深远影响。",
                    "source_url": "https://example.com/gpt5-nextgen-ai",
                    "source": "AI研究院",
                    "relevance_score": 0.92
                },
                {
                    "title": "AI辅助医疗诊断：准确率提升至98%",
                    "summary": "最新研究表明，结合深度学习和医学影像分析的AI诊断系统在多种疾病检测方面已达到或超过人类专家水平。在肺癌早期检测、糖尿病视网膜病变诊断、皮肤癌识别等领域，AI系统展现出惊人的准确率。文章还讨论了AI与医生协作的最佳实践模式，以及相关伦理和监管问题。",
                    "source_url": "https://example.com/ai-medical-diagnosis",
                    "source": "医学前沿",
                    "relevance_score": 0.88
                },
                {
                    "title": "企业数字化转型：AI如何重构业务流程",
                    "summary": "越来越多的企业开始将AI技术融入日常运营，从客户服务到供应链管理，AI正在全面重构企业业务流程。本文通过多个案例研究，展示了AI在提高效率、降低成本、改善客户体验方面的显著成效。同时也分析了企业在AI adoption过程中面临的挑战和最佳实践。",
                    "source_url": "https://example.com/ai-enterprise-transformation",
                    "source": "商业周刊",
                    "relevance_score": 0.85
                },
                {
                    "title": "AI伦理与监管：全球政策框架正在形成",
                    "summary": "随着AI技术的快速发展，各国政府和国际组织正在加紧制定AI伦理准则和监管框架。本文梳理了欧盟AI法案、美国AI权利法案、中国新一代人工智能治理原则等主要政策文件，分析了不同地区监管思路的异同，并探讨了AI监管对技术创新和产业发展的影响。",
                    "source_url": "https://example.com/ai-ethics-regulation",
                    "source": "政策研究",
                    "relevance_score": 0.82
                }
            ],
            "气候变化": [
                {
                    "title": "IPCC第六次评估报告：气候变暖正在加速",
                    "summary": "联合国政府间气候变化专门委员会（IPCC）发布的第六次评估报告警告，全球气候变暖正在以史无前例的速度加速。报告指出，当前全球平均温度已比工业化前水平升高1.1°C，如果不采取紧急减排行动，预计到本世纪末将升高2.5-4°C。报告详细分析了海平面上升、极端天气事件、生态系统破坏等气候变化影响。",
                    "source_url": "https://example.com/ipcc-report-2024",
                    "source": "联合国环境署",
                    "relevance_score": 0.96
                },
                {
                    "title": "全球碳达峰碳中和进展：部分国家已超额完成目标",
                    "summary": "在全球应对气候变化的努力中，部分国家在碳达峰碳中和方面取得了显著进展。北欧国家、欧盟部分成员国以及一些岛国已经或接近实现碳达峰。中国、美国、印度等主要排放国也制定了雄心勃勃的减排目标。本文分析了各国减排策略、技术路径和政策支持，并评估了全球整体减排进度。",
                    "source_url": "https://example.com/carbon-neutral-progress",
                    "source": "能源观察",
                    "relevance_score": 0.90
                },
                {
                    "title": "可再生能源技术突破：成本持续下降",
                    "summary": "太阳能、风能等可再生能源技术在过去十年取得了突破性进展，成本已大幅低于化石燃料。本文追踪了光伏组件、风力发电机、储能技术等领域的技术进步和成本下降趋势，分析了可再生能源在各国能源结构中的占比变化，并预测了未来十年可再生能源的发展前景。",
                    "source_url": "https://example.com/renewable-energy-breakthrough",
                    "source": "能源科技",
                    "relevance_score": 0.87
                },
                {
                    "title": "极端天气事件频发：气候变化的直接证据",
                    "summary": "近年来全球范围内极端天气事件频发，包括创纪录的高温、强降雨、干旱、台风等。科学家研究表明，这些极端事件与气候变化密切相关。本文收集了近年来主要极端天气事件的案例和数据，分析了其与气候变暖的关联，并探讨了城市应对极端天气的策略。",
                    "source_url": "https://example.com/extreme-weather-events",
                    "source": "气象学报",
                    "relevance_score": 0.85
                }
            ],
            "科技趋势": [
                {
                    "title": "2025年十大科技趋势预测",
                    "summary": "权威科技媒体发布2025年十大科技趋势预测，包括：1. 生成式AI的商业化应用加速；2. 量子计算进入实用阶段；3. Web3.0和去中心化应用崛起；4. 元宇宙与沉浸式体验融合；5. 自动驾驶技术成熟；6. 机器人流程自动化普及；7. 可持续科技投资增加；8. 数字孪生技术广泛应用；9. 生物科技与AI深度融合；10. 网络安全防护升级。",
                    "source_url": "https://example.com/tech-trends-2025",
                    "source": "科技展望",
                    "relevance_score": 0.93
                },
                {
                    "title": "量子计算：从实验室到商业应用",
                    "summary": "量子计算技术正在走出实验室，逐步进入商业应用阶段。IBM、Google、微软等科技巨头以及多家创业公司都在积极开发量子计算硬件和软件。本文介绍了量子计算的基本原理、当前发展阶段、主要技术路线以及潜在应用场景，并分析了量子计算可能带来的颠覆性影响。",
                    "source_url": "https://example.com/quantum-computing-applications",
                    "source": "计算科学",
                    "relevance_score": 0.89
                },
                {
                    "title": "Web3.0：去中心化互联网的构建",
                    "summary": "Web3.0代表着互联网的下一个发展阶段，其核心特征是去中心化、用户数据主权和代币经济。本文深入探讨了Web3.0的技术架构，包括区块链、智能合约、去中心化存储、去中心化身份等核心组件，以及DeFi、NFT、DAO等Web3.0应用场景的发展现状和未来趋势。",
                    "source_url": "https://example.com/web3-decentralized-internet",
                    "source": "区块链周刊",
                    "relevance_score": 0.86
                }
            ]
        }
        
        generic_template = [
            {
                "title": "{keyword}技术发展现状与未来趋势",
                "summary": "本文全面分析了{keyword}领域的最新发展动态。从技术演进的角度，梳理了关键技术突破和创新应用案例。通过对行业领先企业的研究，揭示了{keyword}技术在实际场景中的落地路径和价值创造方式。文章还探讨了当前技术发展面临的挑战和限制，并基于专家观点和行业数据，对{keyword}技术的未来发展趋势进行了预测和展望。",
                "source_url": "https://example.com/{keyword}-tech-overview",
                "source": "技术观察",
                "relevance_score": 0.85
            },
            {
                "title": "{keyword}行业应用案例深度解析",
                "summary": "随着{keyword}技术的不断成熟，其在各行业的应用正在加速扩展。本文精选了多个来自金融、医疗、零售、制造等领域的{keyword}应用案例，详细分析了每个案例的业务场景、技术架构、实施路径和业务成效。通过案例对比，总结了{keyword}应用的关键成功因素和常见陷阱，为有意向采用{keyword}技术的企业提供参考。",
                "source_url": "https://example.com/{keyword}-industry-cases",
                "source": "行业分析",
                "relevance_score": 0.82
            },
            {
                "title": "{keyword}市场规模与竞争格局分析",
                "summary": "{keyword}市场正在经历快速增长阶段。根据最新市场研究报告，全球{keyword}市场规模预计在未来五年内将保持25%以上的年复合增长率。本文基于公开数据和调研结果，分析了{keyword}市场的细分领域、主要参与企业、竞争格局和市场趋势。同时也探讨了影响市场发展的关键因素，包括技术进步、政策环境、资本投入等。",
                "source_url": "https://example.com/{keyword}-market-analysis",
                "source": "市场研究",
                "relevance_score": 0.80
            },
            {
                "title": "{keyword}基础入门：技术原理与核心概念",
                "summary": "对于初学者来说，理解{keyword}的核心概念是入门的第一步。本文以通俗易懂的方式介绍了{keyword}的基本原理、核心技术组件和关键概念。从历史发展脉络开始，梳理了{keyword}技术从诞生到成熟的演进过程。通过具体实例和类比，帮助读者建立对{keyword}技术的直观理解，为进一步深入学习奠定基础。",
                "source_url": "https://example.com/{keyword}-beginner-guide",
                "source": "技术入门",
                "relevance_score": 0.78
            },
            {
                "title": "{keyword}面临的挑战与未来发展方向",
                "summary": "尽管{keyword}技术发展迅速，但在实际应用中仍面临诸多挑战。本文深入分析了{keyword}在技术层面、业务层面、伦理层面和监管层面面临的主要挑战，包括技术可靠性、数据质量、人才短缺、隐私安全等问题。同时，基于行业专家的观点，本文也展望了{keyword}技术未来可能的发展方向和创新机会。",
                "source_url": "https://example.com/{keyword}-challenges-future",
                "source": "科技评论",
                "relevance_score": 0.75
            }
        ]
        
        mock_db["__template__"] = generic_template
        return mock_db
    
    def search(self, keyword: str, max_results: int = 5) -> List[Dict[str, Any]]:
        start_time = time.time()
        
        normalized_keyword = self._normalize_keyword(keyword)
        
        results = self._search_mock_database(normalized_keyword, max_results)
        
        elapsed_ms = int((time.time() - start_time) * 1000)
        time.sleep(random.uniform(0.1, 0.5))
        
        for i, result in enumerate(results):
            result["id"] = i + 1
            result["published_at"] = datetime.now() - timedelta(days=random.randint(1, 365))
        
        return results
    
    def _normalize_keyword(self, keyword: str) -> str:
        keyword = keyword.strip().lower()
        
        synonyms = {
            "ai": "人工智能",
            "artificial intelligence": "人工智能",
            "machine learning": "人工智能",
            "ml": "人工智能",
            "climate change": "气候变化",
            "global warming": "气候变化",
            "tech": "科技趋势",
            "technology": "科技趋势",
        }
        
        return synonyms.get(keyword, keyword)
    
    def _search_mock_database(self, keyword: str, max_results: int) -> List[Dict[str, Any]]:
        results = []
        
        for key, items in self.mock_data.items():
            if key == "__template__":
                continue
            
            if keyword in key or key in keyword:
                results.extend(items)
        
        if not results:
            for key, items in self.mock_data.items():
                if key != "__template__":
                    for item in items:
                        if keyword in item["title"].lower() or keyword in item["summary"].lower():
                            results.append(item)
        
        if not results:
            template = self.mock_data["__template__"]
            for item in template:
                results.append({
                    "title": item["title"].format(keyword=keyword),
                    "summary": item["summary"].format(keyword=keyword),
                    "source_url": item["source_url"].format(keyword=quote(keyword)),
                    "source": item["source"],
                    "relevance_score": item["relevance_score"]
                })
        
        results.sort(key=lambda x: x.get("relevance_score", 0), reverse=True)
        
        return results[:max_results]
    
    def fetch_web_content(self, url: str) -> Optional[Dict[str, Any]]:
        try:
            parsed_url = urlparse(url)
            if not parsed_url.scheme or not parsed_url.netloc:
                return None
            
            response = requests.get(url, headers=self.headers, timeout=15)
            response.raise_for_status()
            
            response.encoding = response.apparent_encoding
            soup = BeautifulSoup(response.text, "html.parser")
            
            for script in soup(["script", "style", "nav", "footer", "header", "aside"]):
                script.decompose()
            
            title = self._extract_title(soup)
            content = self._extract_main_content(soup)
            cleaned_content = self._clean_content(content)
            
            return {
                "url": url,
                "title": title,
                "content": content,
                "cleaned_content": cleaned_content,
                "word_count": len(cleaned_content.split()),
                "source_url": url
            }
        except Exception as e:
            print(f"Error fetching content from {url}: {e}")
            return None
    
    def _extract_title(self, soup: BeautifulSoup) -> str:
        title_tag = soup.find("title")
        if title_tag and title_tag.get_text():
            return title_tag.get_text(strip=True)
        
        h1_tag = soup.find("h1")
        if h1_tag and h1_tag.get_text():
            return h1_tag.get_text(strip=True)
        
        return "Untitled Content"
    
    def _extract_main_content(self, soup: BeautifulSoup) -> str:
        selectors = [
            "article",
            "[class*='article']",
            "[class*='content']",
            "[class*='post']",
            "[id*='article']",
            "[id*='content']",
            "[id*='post']",
            "main",
            "body"
        ]
        
        for selector in selectors:
            elements = soup.select(selector)
            for element in elements:
                text = element.get_text(separator="\n", strip=True)
                if len(text) > 200:
                    return text
        
        return soup.get_text(separator="\n", strip=True)
    
    def _clean_content(self, content: str) -> str:
        lines = [line.strip() for line in content.splitlines()]
        lines = [line for line in lines if line]
        
        lines = [line for line in lines if len(line) > 10 or line.strip().endswith((".", "。", "!", "！", "?", "？"))]
        
        cleaned = "\n\n".join(lines)
        
        import re
        cleaned = re.sub(r'\n{3,}', '\n\n', cleaned)
        cleaned = re.sub(r' {2,}', ' ', cleaned)
        
        return cleaned
    
    def prepare_contents_for_ai(self, search_results: List[Dict], max_total_chars: int = 8000) -> str:
        combined_text = ""
        
        for i, result in enumerate(search_results):
            section = f"\n=== 来源 {i+1}: {result.get('source', '未知来源')} ===\n"
            section += f"标题: {result.get('title', '无标题')}\n"
            section += f"链接: {result.get('source_url', '')}\n"
            section += f"内容摘要:\n{result.get('summary', '无摘要')}\n"
            
            if len(combined_text) + len(section) <= max_total_chars:
                combined_text += section
            else:
                remaining = max_total_chars - len(combined_text)
                if remaining > 100:
                    combined_text += section[:remaining]
                break
        
        return combined_text
