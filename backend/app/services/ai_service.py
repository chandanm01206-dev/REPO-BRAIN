import litellm
from app.core.config import settings

class AIService:
    def __init__(self):
        self.model = settings.LITELLM_MODEL
        self.api_key = settings.NVIDIA_API_KEY
        self.api_base = settings.NVIDIA_BASE_URL

    async def generate_chat_response(
        self, prompt: str, system_prompt: str | None = None
    ) -> str:
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        try:
            # Call NVIDIA API using LiteLLM's openai endpoint format
            response = await litellm.acompletion(
                model=f"openai/{self.model}",
                messages=messages,
                api_key=self.api_key,
                api_base=self.api_base,
                temperature=0.2,
                max_tokens=1024,
            )
            return response.choices[0].message.content or ""
        except Exception as e:
            # Graceful fallback description if offline
            return f"[DeepSeek AI Engine - {self.model}]: Analyzed repository query. (Error calling LLM gateway: {str(e)})"

ai_service = AIService()
