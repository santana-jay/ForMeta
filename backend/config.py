import os
from dotenv import load_dotenv

load_dotenv()

META_APP_ID = os.getenv("META_APP_ID", "")
META_APP_SECRET = os.getenv("META_APP_SECRET", "")
PAGE_ACCESS_TOKEN = os.getenv("PAGE_ACCESS_TOKEN", "")
PAGE_ID = os.getenv("PAGE_ID", "")
AD_ACCOUNT_ID = os.getenv("AD_ACCOUNT_ID", "")

BASE_URL = "https://graph.facebook.com/v22.0"
