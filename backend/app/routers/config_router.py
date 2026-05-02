from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any
from ..schemas.model_config import (
    ModelConfig,
    ModelConfigResponse,
    ModelConfigUpdate,
    TestConnectionRequest,
    TestConnectionResponse
)
from ..services.config_service import ConfigService

router = APIRouter(prefix="/api/config", tags=["config"])


@router.get("/model", response_model=ModelConfigResponse)
def get_model_config():
    config_service = ConfigService()
    return config_service.get_config_response()


@router.put("/model", response_model=ModelConfigResponse)
def update_model_config(updates: ModelConfigUpdate):
    config_service = ConfigService()
    
    update_dict = updates.model_dump(exclude_none=True)
    
    if not update_dict:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="没有提供要更新的配置项"
        )
    
    config_service.update_config(update_dict)
    
    return config_service.get_config_response()


@router.delete("/model")
def reset_model_config():
    config_service = ConfigService()
    config_service.reset_to_default()
    
    return {"message": "配置已重置为默认值"}


@router.post("/model/test", response_model=TestConnectionResponse)
def test_connection(request: TestConnectionRequest):
    config_service = ConfigService()
    
    result = config_service.test_connection(
        provider=request.provider,
        api_key=request.api_key,
        api_base=request.api_base,
        model_name=request.model_name,
        api_version=request.api_version
    )
    
    return result


@router.get("/model/providers")
def get_available_providers():
    return {
        "providers": [
            {
                "value": "openai",
                "label": "OpenAI",
                "description": "使用官方 OpenAI API",
                "required_fields": ["api_key", "model_name"],
                "optional_fields": ["api_base"],
                "default_model": "gpt-3.5-turbo",
                "popular_models": ["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo", "gpt-4o", "gpt-4o-mini"]
            },
            {
                "value": "deepseek",
                "label": "DeepSeek (深度求索)",
                "description": "使用 DeepSeek API，高性价比国产大模型",
                "required_fields": ["api_key", "model_name"],
                "optional_fields": ["api_base"],
                "default_model": "deepseek-chat",
                "popular_models": ["deepseek-chat", "deepseek-reasoner", "deepseek-coder", "deepseek-v3"]
            },
            {
                "value": "qwen",
                "label": "通义千问 (阿里云)",
                "description": "使用阿里云 Dashscope 通义千问 API",
                "required_fields": ["api_key", "model_name"],
                "optional_fields": ["api_base"],
                "default_model": "qwen-turbo",
                "popular_models": ["qwen-turbo", "qwen-plus", "qwen-max", "qwen2.5-72b-instruct", "qwen2.5-14b-instruct"]
            },
            {
                "value": "ernie",
                "label": "文心一言 (百度)",
                "description": "使用百度文心一言 API",
                "required_fields": ["api_key", "model_name"],
                "optional_fields": ["api_base"],
                "default_model": "ernie-3.5-8k",
                "popular_models": ["ernie-4.0", "ernie-3.5-8k", "ernie-speed", "ernie-lite"]
            },
            {
                "value": "azure",
                "label": "Azure OpenAI",
                "description": "使用 Microsoft Azure OpenAI 服务",
                "required_fields": ["api_key", "api_base", "model_name", "api_version"],
                "optional_fields": [],
                "default_model": "gpt-35-turbo",
                "popular_models": ["gpt-35-turbo", "gpt-4", "gpt-4-turbo"]
            },
            {
                "value": "anthropic",
                "label": "Anthropic Claude",
                "description": "使用 Anthropic Claude API",
                "required_fields": ["api_key", "model_name"],
                "optional_fields": ["api_base"],
                "default_model": "claude-3-sonnet-20240229",
                "popular_models": ["claude-3-opus-20240229", "claude-3-sonnet-20240229", "claude-3-haiku-20240307", "claude-3-5-sonnet-20240620"]
            },
            {
                "value": "custom",
                "label": "自定义端点",
                "description": "使用兼容 OpenAI API 格式的自定义端点",
                "required_fields": ["api_base", "model_name"],
                "optional_fields": ["api_key"],
                "default_model": "custom-model",
                "popular_models": []
            }
        ]
    }
