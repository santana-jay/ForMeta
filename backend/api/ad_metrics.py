"""
Ad Metrics API module.

Handles:
  - Ad spend, ROAS, clicks, campaign performance  (GET /api/ad-performance)
"""

import requests
from fastapi import HTTPException

from config import AD_ACCOUNT_ID, BASE_URL, PAGE_ACCESS_TOKEN


def _get(endpoint: str, params: dict) -> dict:
    """Make an authenticated GET request to the Marketing API."""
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


async def get_ad_performance(since: str, until: str) -> list[dict]:
    """
    Fetch campaign-level ad performance metrics for a date range.

    Returns a list of campaign summaries with keys:
      campaign_name, spend, impressions, clicks, actions, purchase_roas
    """
    fields = "campaign_name,spend,impressions,clicks,actions,purchase_roas"
    data = _get(
        f"/{AD_ACCOUNT_ID}/insights",
        {
            "fields": fields,
            "level": "campaign",
            "time_range": f'{{"since":"{since}","until":"{until}"}}',
            "limit": 100,
        },
    )

    campaigns = []
    for campaign in data.get("data", []):
        # Flatten action list into a dict: { action_type: value }
        actions_list = campaign.get("actions", [])
        actions = {a["action_type"]: float(a["value"]) for a in actions_list}

        # purchase_roas is a list of objects [{action_type, value}, ...]
        roas_list = campaign.get("purchase_roas", [])
        purchase_roas = float(roas_list[0]["value"]) if roas_list else 0.0

        campaigns.append(
            {
                "campaign_name": campaign.get("campaign_name", ""),
                "spend": float(campaign.get("spend", 0)),
                "impressions": int(campaign.get("impressions", 0)),
                "clicks": int(campaign.get("clicks", 0)),
                "actions": actions,
                "purchase_roas": purchase_roas,
            }
        )

    return campaigns
