import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq

load_dotenv()


class GeminiWithGroqFallback:
    """Calls Gemini first and automatically falls back to Groq on any error or quota limit."""

    def __init__(self, gemini_model: str, groq_model: str, temperature: float = 0.2, max_tokens: int | None = None):
        self.gemini_model = gemini_model
        self.groq_model = groq_model
        self.temperature = temperature
        self.max_tokens = max_tokens

    def _build_gemini(self) -> ChatGoogleGenerativeAI:
        kwargs = {
            "model": self.gemini_model,
            "temperature": self.temperature,
            "max_retries": 1,
        }
        if self.max_tokens is not None:
            kwargs["max_tokens"] = self.max_tokens
        return ChatGoogleGenerativeAI(**kwargs)

    def _build_groq(self) -> ChatGroq:
        kwargs = {
            "model": self.groq_model,
            "temperature": self.temperature,
            "max_retries": 2,
        }
        if self.max_tokens is not None:
            kwargs["max_tokens"] = self.max_tokens
        return ChatGroq(**kwargs)

    def invoke(self, *args, **kwargs):
        google_key = os.environ.get("GOOGLE_API_KEY", "").strip()
        groq_key = os.environ.get("GROQ_API_KEY", "").strip()

        if google_key:
            try:
                return self._build_gemini().invoke(*args, **kwargs)
            except Exception as e:
                if not groq_key:
                    raise
                print(f"[LLM Fallback] Gemini ({self.gemini_model}) failed: {e}. Falling back to Groq ({self.groq_model})...")
                return self._build_groq().invoke(*args, **kwargs)

        if groq_key:
            print(f"[LLM Fallback] GOOGLE_API_KEY not set. Using Groq ({self.groq_model})...")
            return self._build_groq().invoke(*args, **kwargs)

        raise RuntimeError("Neither GOOGLE_API_KEY nor GROQ_API_KEY is configured.")


llm_flash = GeminiWithGroqFallback(
    gemini_model="gemini-3.5-flash-lite",
    groq_model="llama-3.1-8b-instant",
    temperature=0,
)

llm_pro = GeminiWithGroqFallback(
    gemini_model="gemini-3.5-flash-lite",
    groq_model="llama-3.3-70b-versatile",
    temperature=0.2,
    max_tokens=8192,
)

llm_light = GeminiWithGroqFallback(
    gemini_model="gemini-3.5-flash-lite",
    groq_model="llama-3.3-70b-versatile",
    temperature=0.2,
)
