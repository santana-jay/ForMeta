"""
FastAPI application entry point.

Routes:
  GET /api/page-metrics   — page views, follows, engagements
  GET /api/audience       — demographics (country, city, gender/age)
  GET /api/posts          — post-level metrics
  GET /api/ad-performance — campaign-level ad metrics
"""

from datetime import date, timedelta

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from api.ad_metrics import get_ad_performance
from api.page_insights import get_audience, get_page_metrics
from api.post_metrics import get_posts

app = FastAPI(title="Facebook Analytics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _default_since() -> str:
    return (date.today() - timedelta(days=30)).isoformat()


def _default_until() -> str:
    return date.today().isoformat()


@app.get("/api/page-metrics")
async def page_metrics(
    since: str = Query(default_factory=_default_since),
    until: str = Query(default_factory=_default_until),
):
    return await get_page_metrics(since, until)


@app.get("/api/audience")
async def audience():
    return await get_audience()


@app.get("/api/posts")
async def posts(
    since: str = Query(default_factory=_default_since),
    until: str = Query(default_factory=_default_until),
):
    return await get_posts(since, until)


@app.get("/api/ad-performance")
async def ad_performance(
    since: str = Query(default_factory=_default_since),
    until: str = Query(default_factory=_default_until),
):
    return await get_ad_performance(since, until)
