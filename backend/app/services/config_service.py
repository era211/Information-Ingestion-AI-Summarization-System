import json
import os
from typing import Optional, Dict, Any
from pydantic import BaseModel
from ..schemas.model_config import (
    ModelConfig, 
    ModelProvider, 
    ModelConfigResponse,
    TestConnectionResponse
)


class ConfigService:
    _instance = None
    _config: Optional[ModelConfig] = None
    _config_file: str = ""
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if self._config is None:
            self._init_config()
    
    def _init_config(self):
        data_dir = os.path.join(os.getcwd(), "data")
        if not os.path.exists(data_dir):
            os.makedirs(data_dir)
        
        self._config_file = os.path.join(data_dir, "model_config.json")
        
        self._load_config()
    
    def _load_config(self):
        if os.path.exists(self._config_file):
            try:
                with open(self._config_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self._config = ModelConfig(**data)
                    return
            except Exception as e:
                print(f"Error loading config: {e}")
        
        self._config = self._load_from_env()
    
    def _load_from_env(self) -> ModelConfig:
        from ..config import settings
        
        config = ModelConfig(
            provider=ModelProvider.OPENAI,
            api_key=settings.OPENAI_API_KEY,
            model_name=settings.OPENAI_MODEL,
            max_tokens=2000,
            temperature=0.7
        )
        
        return config
    
    def _save_config(self):
        if self._config is None:
            return
        
        try:
            with open(self._config_file, "w", encoding="utf-8") as f:
                json.dump(self._config.model_dump(), f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"Error saving config: {e}")
    
    def get_config(self) -> ModelConfig:
        if self._config is None:
            self._init_config()
        return self._config
    
    def get_config_response(self) -> ModelConfigResponse:
        config = self.get_config()
        
        return ModelConfigResponse(
            provider=config.provider.value,
            api_key_configured=config.api_key is not None and len(config.api_key.strip()) > 0,
            api_base_configured=config.api_base is not None and len(config.api_base.strip()) > 0,
            model_name=config.model_name,
            api_version=config.api_version,
            max_tokens=config.max_tokens,
            temperature=config.temperature
        )
    
    def update_config(self, updates: Dict[str, Any]) -> ModelConfig:
        config = self.get_config()
        
        update_data = config.model_dump()
        
        for key, value in updates.items():
            if value is not None and hasattr(config, key):
                update_data[key] = value
        
        self._config = ModelConfig(**update_data)
        self._save_config()
        
        return self._config
    
    def reset_to_default(self):
        self._config = self._load_from_env()
        if os.path.exists(self._config_file):
            os.remove(self._config_file)
        return self._config
    
    def test_connection(
        self,
        provider: Optional[ModelProvider] = None,
        api_key: Optional[str] = None,
        api_base: Optional[str] = None,
        model_name: Optional[str] = None,
        api_version: Optional[str] = None
    ) -> TestConnectionResponse:
        test_provider = provider or self.get_config().provider
        test_api_key = api_key or self.get_config().api_key
        
        if not test_api_key or not test_api_key.strip():
            return TestConnectionResponse(
                success=False,
                message="API密钥未配置，请先配置API密钥"
            )
        
        if test_provider == ModelProvider.OPENAI:
            return self._test_openai_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name
            )
        elif test_provider == ModelProvider.AZURE:
            return self._test_azure_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name,
                api_version=api_version or self.get_config().api_version
            )
        elif test_provider == ModelProvider.ANTHROPIC:
            return self._test_anthropic_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name
            )
        elif test_provider == ModelProvider.DEEPSEEK:
            return self._test_deepseek_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name
            )
        elif test_provider == ModelProvider.QWEN:
            return self._test_qwen_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name
            )
        elif test_provider == ModelProvider.ERNIE:
            return self._test_ernie_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name
            )
        elif test_provider == ModelProvider.CUSTOM:
            return self._test_custom_connection(
                api_key=test_api_key,
                api_base=api_base or self.get_config().api_base,
                model_name=model_name or self.get_config().model_name
            )
        
        return TestConnectionResponse(
            success=False,
            message=f"不支持的模型提供商: {test_provider}"
        )
    
    def _test_openai_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str
    ) -> TestConnectionResponse:
        try:
            from openai import OpenAI
            
            client_kwargs = {"api_key": api_key}
            if api_base and api_base.strip():
                client_kwargs["base_url"] = api_base
            
            client = OpenAI(**client_kwargs)
            
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": "Hi"}],
                max_tokens=10
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"连接成功！模型 {model_name} 正常工作",
                model_info={
                    "model": model_name,
                    "response_id": response.id,
                    "usage": {
                        "prompt_tokens": response.usage.prompt_tokens,
                        "completion_tokens": response.usage.completion_tokens,
                        "total_tokens": response.usage.total_tokens
                    }
                }
            )
        except Exception as e:
            error_msg = str(e)
            if "401" in error_msg or "authentication" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message="API密钥无效，请检查API密钥是否正确"
                )
            elif "404" in error_msg or "model" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message=f"模型 '{model_name}' 不存在，请检查模型名称是否正确"
                )
            elif "rate limit" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message="请求过于频繁，请稍后重试（速率限制）"
                )
            else:
                return TestConnectionResponse(
                    success=False,
                    message=f"连接失败: {error_msg[:200]}"
                )
    
    def _test_azure_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str,
        api_version: Optional[str]
    ) -> TestConnectionResponse:
        if not api_base or not api_base.strip():
            return TestConnectionResponse(
                success=False,
                message="Azure OpenAI 需要配置 API 基础URL"
            )
        
        try:
            from openai import AzureOpenAI
            
            client_kwargs = {
                "api_key": api_key,
                "azure_endpoint": api_base,
                "api_version": api_version or "2024-02-15-preview"
            }
            
            client = AzureOpenAI(**client_kwargs)
            
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": "Hi"}],
                max_tokens=10
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"Azure OpenAI 连接成功！部署 '{model_name}' 正常工作",
                model_info={
                    "deployment": model_name,
                    "endpoint": api_base,
                    "response_id": response.id
                }
            )
        except Exception as e:
            return TestConnectionResponse(
                success=False,
                message=f"Azure 连接失败: {str(e)[:200]}"
            )
    
    def _test_anthropic_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str
    ) -> TestConnectionResponse:
        try:
            import anthropic
            
            client_kwargs = {"api_key": api_key}
            if api_base and api_base.strip():
                client_kwargs["base_url"] = api_base
            
            client = anthropic.Anthropic(**client_kwargs)
            
            response = client.messages.create(
                model=model_name,
                max_tokens=10,
                messages=[{"role": "user", "content": "Hi"}]
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"Anthropic 连接成功！模型 {model_name} 正常工作",
                model_info={
                    "model": model_name,
                    "usage": {
                        "input_tokens": response.usage.input_tokens,
                        "output_tokens": response.usage.output_tokens
                    }
                }
            )
        except ImportError:
            return TestConnectionResponse(
                success=False,
                message="Anthropic SDK 未安装，请运行: pip install anthropic"
            )
        except Exception as e:
            return TestConnectionResponse(
                success=False,
                message=f"Anthropic 连接失败: {str(e)[:200]}"
            )
    
    def _test_custom_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str
    ) -> TestConnectionResponse:
        if not api_base or not api_base.strip():
            return TestConnectionResponse(
                success=False,
                message="自定义端点需要配置 API 基础URL"
            )
        
        try:
            from openai import OpenAI
            
            client_kwargs = {
                "api_key": api_key or "dummy",
                "base_url": api_base
            }
            
            client = OpenAI(**client_kwargs)
            
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": "Hi"}],
                max_tokens=10
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"自定义端点连接成功！模型 {model_name} 正常工作",
                model_info={
                    "model": model_name,
                    "endpoint": api_base,
                    "response_id": response.id
                }
            )
        except Exception as e:
            return TestConnectionResponse(
                success=False,
                message=f"自定义端点连接失败: {str(e)[:200]}"
            )
    
    def _test_deepseek_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str
    ) -> TestConnectionResponse:
        try:
            from openai import OpenAI
            
            client_kwargs = {
                "api_key": api_key,
                "base_url": api_base or "https://api.deepseek.com"
            }
            
            client = OpenAI(**client_kwargs)
            
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": "Hi"}],
                max_tokens=10
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"DeepSeek 连接成功！模型 {model_name} 正常工作",
                model_info={
                    "model": model_name,
                    "endpoint": client_kwargs["base_url"],
                    "response_id": response.id
                }
            )
        except Exception as e:
            error_msg = str(e)
            if "401" in error_msg or "authentication" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message="API密钥无效，请检查DeepSeek API密钥是否正确"
                )
            elif "404" in error_msg or "model" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message=f"模型 '{model_name}' 不存在，DeepSeek常用模型: deepseek-chat, deepseek-coder"
                )
            else:
                return TestConnectionResponse(
                    success=False,
                    message=f"DeepSeek 连接失败: {error_msg[:200]}"
                )
    
    def _test_qwen_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str
    ) -> TestConnectionResponse:
        try:
            from openai import OpenAI
            
            client_kwargs = {
                "api_key": api_key,
                "base_url": api_base or "https://dashscope.aliyuncs.com/compatible-mode/v1"
            }
            
            client = OpenAI(**client_kwargs)
            
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": "Hi"}],
                max_tokens=10
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"通义千问 (Qwen) 连接成功！模型 {model_name} 正常工作",
                model_info={
                    "model": model_name,
                    "endpoint": client_kwargs["base_url"],
                    "response_id": response.id
                }
            )
        except Exception as e:
            error_msg = str(e)
            if "401" in error_msg or "authentication" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message="API密钥无效，请检查阿里云Dashscope API密钥是否正确"
                )
            elif "404" in error_msg or "model" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message=f"模型 '{model_name}' 不存在，通义千问常用模型: qwen-turbo, qwen-plus, qwen-max, qwen2.5-72b-instruct"
                )
            else:
                return TestConnectionResponse(
                    success=False,
                    message=f"通义千问连接失败: {error_msg[:200]}"
                )
    
    def _test_ernie_connection(
        self,
        api_key: str,
        api_base: Optional[str],
        model_name: str
    ) -> TestConnectionResponse:
        try:
            from openai import OpenAI
            
            client_kwargs = {
                "api_key": api_key,
                "base_url": api_base or "https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop"
            }
            
            client = OpenAI(**client_kwargs)
            
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": "Hi"}],
                max_tokens=10
            )
            
            return TestConnectionResponse(
                success=True,
                message=f"文心一言 (ERNIE) 连接成功！模型 {model_name} 正常工作",
                model_info={
                    "model": model_name,
                    "endpoint": client_kwargs["base_url"],
                    "response_id": response.id
                }
            )
        except Exception as e:
            error_msg = str(e)
            if "401" in error_msg or "authentication" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message="API密钥无效，请检查百度文心一言API密钥是否正确。注意：文心一言可能需要使用Access Token而非API Key"
                )
            elif "404" in error_msg or "model" in error_msg.lower():
                return TestConnectionResponse(
                    success=False,
                    message=f"模型 '{model_name}' 不存在，文心一言常用模型: ernie-4.0, ernie-3.5, ernie-speed"
                )
            else:
                return TestConnectionResponse(
                    success=False,
                    message=f"文心一言连接失败: {error_msg[:200]}"
                )
