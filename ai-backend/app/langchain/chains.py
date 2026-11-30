import os
import logging
from typing import List, Optional, Dict
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.exceptions import OutputParserException

from app.core.config import settings
from app.langchain.prompts import CONTRADICTION_AND_DIAGNOSIS_PROMPT
from app.langchain.output_parser import LangChainDiagnosisOutput
from app.models.schemas import ServiceCategory, UrgencyLevel

logger = logging.getLogger(__name__)


class LangChainDiagnosticService:
    """
    LangChain integration service wrapping Gemini LLM for structured reasoning,
    contradiction resolution, and customer-facing explanation generation.
    """
    def __init__(self):
        self.api_key = settings.gemini_api_key
        # Use gemini-3.1-flash-lite or gemini-3.8-flash
        self.model_name = settings.gemini_model or "gemini-3.1-flash-lite"
        self._llm: Optional[ChatGoogleGenerativeAI] = None
        self._chain = None

    @property
    def chain(self):
        if self._chain is None:
            if not self.api_key:
                raise ValueError("GEMINI_API_KEY is not configured in settings or .env")

            # Initialize LangChain Google GenAI client
            self._llm = ChatGoogleGenerativeAI(
                model=self.model_name,
                google_api_key=self.api_key,
                temperature=0.1,
            )

            # Bind structured output schema (Pydantic)
            structured_llm = self._llm.with_structured_output(LangChainDiagnosisOutput)
            self._chain = CONTRADICTION_AND_DIAGNOSIS_PROMPT | structured_llm

        return self._chain

    def analyze_contradiction_and_reconcile(
        self,
        predicted_category: str,
        predicted_problem: str,
        cnn_confidence: float,
        customer_description: Optional[str] = None,
        alternatives: Optional[List[Dict[str, float]]] = None,
    ) -> LangChainDiagnosisOutput:
        """
        Executes LangChain chain to cross-examine CNN vision prediction with customer text.
        Detects contradictions and outputs a reconciled, structured diagnosis.
        """
        alt_str = ", ".join([f"{a.get('problem')}: {a.get('confidence'):.2f}" for a in (alternatives or [])])
        desc_str = customer_description.strip() if customer_description else "None provided"

        input_data = {
            "predicted_category": predicted_category,
            "predicted_problem": predicted_problem,
            "cnn_confidence": cnn_confidence,
            "alternatives": alt_str if alt_str else "None",
            "customer_description": desc_str,
        }

        try:
            result: LangChainDiagnosisOutput = self.chain.invoke(input_data)
            return result
        except Exception as e:
            logger.warning(f"Primary LangChain invocation failed: {e}. Attempting fallback model...")
            # Fallback to gemini-3.1-flash-lite if primary had 503 or quota limits
            fallback_llm = ChatGoogleGenerativeAI(
                model="gemini-3.1-flash-lite",
                google_api_key=self.api_key,
                temperature=0.1,
            )
            fallback_chain = CONTRADICTION_AND_DIAGNOSIS_PROMPT | fallback_llm.with_structured_output(LangChainDiagnosisOutput)
            return fallback_chain.invoke(input_data)


langchain_diagnostic_service = LangChainDiagnosticService()
