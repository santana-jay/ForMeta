"""
Page Insights API module.

Handles:
  - Page views, follows, and engagement metrics  (GET /api/page-metrics)
  - Audience demographics (GET /api/audience)
"""

import requests
from fastapi import HTTPException

from config import BASE_URL, PAGE_ACCESS_TOKEN, PAGE_ID


def _get(endpoint: str, params: dict) -> dict:
    """Make an authenticated GET request to the Graph API."""
    params["access_token"] = PAGE_ACCESS_TOKEN
    response = requests.get(f"{BASE_URL}{endpoint}", params=params, timeout=30)
    data = response.json()
    if "error" in data:
        err = data["error"]
        raise HTTPException(
            status_code=response.status_code or 502,
            detail={"code": err.get("code"), "message": err.get("message")},
        )
    return data


async def get_page_metrics(since: str, until: str) -> list[dict]:
    """
    Fetch page-level metrics for a date range.

    Returns a list of daily data points with keys:
      date, page_views_total, page_follows, page_post_engagements
    """
    metrics = ["page_views_total", "page_follows", "page_post_engagements"]
    data = _get(
        f"/{PAGE_ID}/insights",
        {
            "metric": ",".join(metrics),
            "period": "day",
            "since": since,
            "until": until,
        },
    )

    # Pivot: { metric_name: { date: value } }
    pivot: dict[str, dict[str, int]] = {}
    for item in data.get("data", []):
        name = item["name"]
        pivot[name] = {v["end_time"][:10]: v["value"] for v in item.get("values", [])}

    # Collect all dates across all metrics
    all_dates: set[str] = set()
    for values in pivot.values():
        all_dates.update(values.keys())

    result = []
    for date in sorted(all_dates):
        result.append(
            {
                "date": date,
                "page_views_total": pivot.get("page_views_total", {}).get(date, 0),
                "page_follows": pivot.get("page_follows", {}).get(date, 0),
                "page_post_engagements": pivot.get("page_post_engagements", {}).get(
                    date, 0
                ),
            }
        )
    return result


async def get_audience() -> dict:
    """
    Fetch lifetime audience demographics.

    Returns a dict with keys: country, city, gender_age
    """
    metrics = ["page_fans_country", "page_fans_city", "page_fans_gender_age"]
    data = _get(
        f"/{PAGE_ID}/insights",
        {
            "metric": ",".join(metrics),
            "period": "lifetime",
        },
    )

    audience: dict = {}
    for item in data.get("data", []):
        name = item["name"]
        values = item.get("values", [])
        latest = values[-1]["value"] if values else {}

        if name == "page_fans_country":
            audience["country"] = [
                {"country": k, "fans": v} for k, v in latest.items()
            ]
        elif name == "page_fans_city":
            audience["city"] = [{"city": k, "fans": v} for k, v in latest.items()]
        elif name == "page_fans_gender_age":
            audience["gender_age"] = [
                {"segment": k, "fans": v} for k, v in latest.items()
            ]

    return audience
