"""
Post Metrics API module.

Handles:
  - Post-level reach, reactions, shares  (GET /api/posts)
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


async def get_posts(since: str, until: str) -> list[dict]:
    """
    Fetch posts and their engagement metrics for a date range.

    Returns a list of posts with keys:
      id, message, story, created_time, full_picture,
      impressions, reactions (dict), clicks
    """
    fields = (
        "message,story,created_time,full_picture,"
        "insights.metric(post_impressions,post_reactions_by_type_total,post_clicks)"
    )

    data = _get(
        f"/{PAGE_ID}/posts",
        {
            "fields": fields,
            "since": since,
            "until": until,
            "limit": 100,
        },
    )

    posts = []
    for post in data.get("data", []):
        insights_data = post.get("insights", {}).get("data", [])
        insights: dict = {}
        for insight in insights_data:
            name = insight["name"]
            values = insight.get("values", [])
            insights[name] = values[0]["value"] if values else 0

        posts.append(
            {
                "id": post.get("id"),
                "message": post.get("message", post.get("story", "")),
                "created_time": post.get("created_time"),
                "full_picture": post.get("full_picture"),
                "impressions": insights.get("post_impressions", 0),
                "reactions": insights.get("post_reactions_by_type_total", {}),
                "clicks": insights.get("post_clicks", 0),
            }
        )

    return posts
