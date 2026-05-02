from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class ModelProvider(str, Enum):
    OPENAI = "openai"
    AZURE = "azure"
    ANTHROPIC = "anthropic"
    DEEPSEEK = "deepseek"
    QWEN = "qwen"
    ERNIE = "ernie"
    CUSTOM = "custom"


class ModelConfig(BaseModel):
    provider: ModelProvider = Field(ModelProvider.OPENAI, description="模型提供商")
    api_key: Optional[str] = Field(None, description="API密钥")
    api_base: Optional[str] = Field(None, description="API基础URL（用于自定义端点或Azure）")
    model_name: str = Field("gpt-3.5-turbo", description="模型名称")
    api_version: Optional[str] = Field(None, description="API版本（主要用于Azure）")
    max_tokens: int = Field(2000, description="最大token数")
    temperature: float = Field(0.7, description="温度参数")


class ModelConfigResponse(BaseModel):
    provider: str
    api_key_configured: bool
    api_base_configured: bool
    model_name: str
    api_version: Optional[str]
    max_tokens: int
    temperature: float


class ModelConfigUpdate(BaseModel):
    provider: Optional[ModelProvider] = None
    api_key: Optional[str] = None
    api_base: Optional[str] = None
    model_name: Optional[str] = None
    api_version: Optional[str] = None
    max_tokens: Optional[int] = None
    temperature: Optional[float] = None


class TestConnectionRequest(BaseModel):
    provider: Optional[ModelProvider] = None
    api_key: Optional[str] = None
    api_base: Optional[str] = None
    model_name: Optional[str] = None
    api_version: Optional[str] = None


class TestConnectionResponse(BaseModel):
    success: bool
    message: str
    model_info: Optional[dict] = None
