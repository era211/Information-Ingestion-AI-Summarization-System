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
        
        additional_templates = [
            {
                "title": "{keyword}前沿技术：最新研究进展",
                "summary": "近年来，{keyword}领域的学术研究取得了显著进展。本文梳理了最近两年内发表在顶级会议和期刊上的{keyword}相关研究论文，提炼出关键的技术突破和创新思路。从算法优化、架构创新到应用扩展，全面呈现{keyword}技术的学术前沿动态。同时也邀请了多位知名学者对未来研究方向进行了展望。",
                "source_url": "https://example.com/{keyword}-research-advances",
                "source": "学术前沿",
                "relevance_score": 0.88
            },
            {
                "title": "{keyword}实战教程：从入门到精通",
                "summary": "想要系统学习{keyword}技术？本文提供了一套完整的学习路径和实战教程。从环境搭建开始，逐步介绍核心概念、常用工具、最佳实践，最后通过多个实际项目案例来巩固所学知识。每个章节都配有详细的代码示例和解释，适合不同层次的开发者参考学习。",
                "source_url": "https://example.com/{keyword}-hands-on-tutorial",
                "source": "开发者指南",
                "relevance_score": 0.83
            },
            {
                "title": "{keyword}最佳实践：企业落地指南",
                "summary": "企业在引入{keyword}技术时，如何避免踩坑？本文基于多家企业的成功和失败案例，总结出{keyword}技术落地的最佳实践。涵盖需求评估、技术选型、团队组建、项目管理、风险控制等多个维度。无论是首次尝试{keyword}的企业，还是希望优化现有方案的组织，都能从中获得有价值的参考。",
                "source_url": "https://example.com/{keyword}-best-practices",
                "source": "企业顾问",
                "relevance_score": 0.81
            },
            {
                "title": "{keyword}成本分析：投资回报评估",
                "summary": "投资{keyword}技术需要多少成本？能带来怎样的回报？本文提供了一个全面的成本效益分析框架。从基础设施投入、软件许可、人才招聘到持续维护，详细分解了{keyword}项目的各项成本。同时也探讨了如何量化{keyword}技术带来的业务价值，包括效率提升、成本节约、收入增长等方面。",
                "source_url": "https://example.com/{keyword}-cost-analysis",
                "source": "财经分析",
                "relevance_score": 0.79
            },
            {
                "title": "{keyword}安全与合规：风险防范指南",
                "summary": "在享受{keyword}技术便利的同时，安全和合规问题不容忽视。本文深入探讨了{keyword}应用中常见的安全风险，包括数据泄露、系统漏洞、隐私侵犯等。同时也梳理了相关的法律法规要求，提供了一套完整的安全防护和合规管理方案。无论您是开发者、管理者还是合规专员，都需要了解这些关键信息。",
                "source_url": "https://example.com/{keyword}-security-compliance",
                "source": "安全专家",
                "relevance_score": 0.77
            },
            {
                "title": "{keyword} vs 传统方案：技术对比",
                "summary": "为什么选择{keyword}而不是传统方案？本文从多个维度进行了深入对比分析。包括技术架构、性能表现、开发效率、运维成本、扩展性等方面。通过具体的场景案例，帮助读者理解{keyword}技术的优势和适用场景，以及何时应该继续使用传统方案。",
                "source_url": "https://example.com/{keyword}-vs-traditional",
                "source": "技术对比",
                "relevance_score": 0.76
            },
            {
                "title": "{keyword}生态系统：合作伙伴与产业链",
                "summary": "{keyword}技术的发展离不开完整的生态系统支持。本文梳理了{keyword}产业链的各个环节，包括核心技术提供商、云服务商、集成商、开发者社区等。分析了主要参与者的战略布局和竞争优势，以及生态系统的发展趋势。了解生态格局有助于企业做出更明智的技术选型和合作伙伴选择。",
                "source_url": "https://example.com/{keyword}-ecosystem",
                "source": "产业观察",
                "relevance_score": 0.74
            },
            {
                "title": "{keyword}人才需求与职业发展",
                "summary": "{keyword}技术的快速发展带来了大量的人才需求。本文分析了当前市场上{keyword}相关岗位的需求情况，包括岗位类型、技能要求、薪资水平等。同时也为想要进入{keyword}领域的求职者提供了学习路径和职业发展建议。无论是在校生还是职场人士，都能从中找到有用的参考信息。",
                "source_url": "https://example.com/{keyword}-career-guide",
                "source": "职业规划",
                "relevance_score": 0.73
            },
            {
                "title": "{keyword}开源项目精选：值得关注的仓库",
                "summary": "开源社区是{keyword}技术发展的重要驱动力。本文精选了多个高质量的{keyword}相关开源项目，涵盖框架、工具、示例等多个类别。每个项目都包含详细的介绍、特点分析和适用场景推荐。无论您是想学习{keyword}技术，还是寻找现成的解决方案，这些开源项目都值得关注。",
                "source_url": "https://example.com/{keyword}-open-source",
                "source": "开源社区",
                "relevance_score": 0.72
            },
            {
                "title": "{keyword}年度回顾与来年展望",
                "summary": "过去一年，{keyword}领域发生了哪些重要事件？未来一年又有哪些值得期待的发展？本文对{keyword}技术的年度发展进行了全面回顾，梳理了关键里程碑和重要突破。同时基于行业趋势和专家观点，对来年的发展方向进行了预测和展望，帮助读者把握技术脉搏。",
                "source_url": "https://example.com/{keyword}-year-review",
                "source": "年度报告",
                "relevance_score": 0.71
            },
            {
                "title": "{keyword}常见问题与解决方案",
                "summary": "在使用{keyword}技术的过程中，开发者经常会遇到各种问题。本文收集了{keyword}相关的常见问题（FAQ），并提供了详细的解决方案。从安装配置、性能调优、错误排查到最佳实践，覆盖了开发者日常工作中可能遇到的各种场景。本文将持续更新，建议收藏以备不时之需。",
                "source_url": "https://example.com/{keyword}-faq",
                "source": "技术支持",
                "relevance_score": 0.70
            },
            {
                "title": "{keyword}与其他技术的集成方案",
                "summary": "{keyword}技术很少孤立使用，往往需要与现有系统和其他技术进行集成。本文探讨了{keyword}与常见技术栈的集成方案，包括数据库、消息队列、缓存系统、微服务架构等。通过具体的架构设计和代码示例，展示如何实现无缝集成，发挥各技术的优势。",
                "source_url": "https://example.com/{keyword}-integration",
                "source": "架构设计",
                "relevance_score": 0.69
            },
            {
                "title": "{keyword}性能优化：从理论到实践",
                "summary": "性能是{keyword}应用成功的关键因素之一。本文深入探讨了{keyword}性能优化的各个方面，包括算法优化、资源管理、缓存策略、并行处理等。结合实际案例，展示如何系统性地进行性能分析和调优，让{keyword}应用发挥最佳性能。",
                "source_url": "https://example.com/{keyword}-performance",
                "source": "性能专家",
                "relevance_score": 0.68
            },
            {
                "title": "{keyword}测试策略与质量保证",
                "summary": "如何确保{keyword}应用的质量和可靠性？本文介绍了{keyword}相关的测试策略和最佳实践。包括单元测试、集成测试、端到端测试、性能测试等各个层级的测试方法。同时也探讨了{keyword}特有的测试挑战，以及如何建立有效的质量保证体系。",
                "source_url": "https://example.com/{keyword}-testing",
                "source": "质量保证",
                "relevance_score": 0.67
            },
            {
                "title": "{keyword}部署与运维：生产环境指南",
                "summary": "将{keyword}应用部署到生产环境并稳定运行是一个重要的课题。本文涵盖了{keyword}应用部署和运维的各个方面，包括容器化部署、CI/CD流程、监控告警、日志管理、故障排查等。帮助运维团队建立可靠的{keyword}应用运维体系。",
                "source_url": "https://example.com/{keyword}-devops",
                "source": "运维指南",
                "relevance_score": 0.66
            }
        ]
        
        mock_db["__additional__"] = additional_templates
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
            additional = self.mock_data.get("__additional__", [])
            
            all_templates = template + additional
            
            for item in all_templates[:max_results]:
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
