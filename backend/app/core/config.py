from dotenv import load_dotenv
import os

load_dotenv()

class Settings:

    APP_NAME = "Assessly AI"
    APP_VERSION = "1.0.0"

    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    DATABASE_URL = os.getenv("DATABASE_URL")


settings = Settings()