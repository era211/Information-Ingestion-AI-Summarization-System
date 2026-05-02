from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .database import engine, Base
from .routers import content_router, cluster_router, summary_router, tag_router, search_router, config_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="信息摄取与总结系统",
    description="一个支持信息采集、AI摘要、主题聚类、标签管理、周期性总结、关键词驱动智能搜索和大模型配置的智能系统",
    version="2.2.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(content_router.router)
app.include_router(cluster_router.router)
app.include_router(summary_router.router)
app.include_router(tag_router.router)
app.include_router(search_router.router)
app.include_router(config_router.router)


@app.get("/")
async def root():
    return {
        "message": "信息摄取与总结系统 API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
