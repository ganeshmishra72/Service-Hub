import os
import sys
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

# Colors
C_PRIMARY = colors.HexColor("#1E3A8A")     # Deep Blue
C_SECONDARY = colors.HexColor("#0F172A")   # Slate 900
C_ACCENT = colors.HexColor("#2563EB")      # Blue 600
C_TEAL = colors.HexColor("#0D9488")        # Teal 600
C_TEXT = colors.HexColor("#334155")        # Slate 700
C_MUTED = colors.HexColor("#64748B")       # Slate 500
C_BG_LIGHT = colors.HexColor("#F8FAFC")    # Slate 50
C_BORDER = colors.HexColor("#E2E8F0")      # Slate 200
C_CARD_BG = colors.HexColor("#F1F5F9")     # Slate 100


class NumberedCanvas(canvas.Canvas):
    """Two-pass canvas to dynamically compute and draw total page numbers."""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, total_pages):
        self.saveState()
        # Top Header (Only on page > 1)
        if self._pageNumber > 1:
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(C_MUTED)
            self.drawString(36, 11 * inch - 26, "SERVICE HUB — AI DIAGNOSTIC MICROSERVICE")
            self.setFont("Helvetica", 8)
            self.drawRightString(8.5 * inch - 36, 11 * inch - 26, "PROJECT REPORT & VIVA GUIDE")
            self.setStrokeColor(C_BORDER)
            self.setLineWidth(0.5)
            self.line(36, 11 * inch - 30, 8.5 * inch - 36, 11 * inch - 30)

        # Bottom Footer
        self.setFont("Helvetica", 8)
        self.setFillColor(C_MUTED)
        self.drawString(36, 24, "Confidential — Member 3 Microservice Architecture (FastAPI • PyTorch • LangChain • Gemini)")
        page_str = f"Page {self._pageNumber} of {total_pages}"
        self.drawRightString(8.5 * inch - 36, 24, page_str)
        self.setStrokeColor(C_BORDER)
        self.setLineWidth(0.5)
        self.line(36, 34, 8.5 * inch - 36, 34)
        self.restoreState()


def build_pdf(filename: Path):
    doc = SimpleDocTemplate(
        str(filename),
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=42,
        bottomMargin=42
    )

    styles = getSampleStyleSheet()

    # Custom typography styles
    style_title = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=C_PRIMARY,
        spaceAfter=4
    )
    style_subtitle = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=C_ACCENT,
        spaceAfter=12
    )
    style_h1 = ParagraphStyle(
        'SectionHeading1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=17,
        textColor=C_PRIMARY,
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )
    style_h2 = ParagraphStyle(
        'SectionHeading2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=C_SECONDARY,
        spaceBefore=8,
        spaceAfter=4,
        keepWithNext=True
    )
    style_body = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=C_TEXT,
        spaceAfter=6
    )
    style_bullet = ParagraphStyle(
        'Bullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=C_TEXT,
        leftIndent=12,
        spaceAfter=3
    )
    style_qa_q = ParagraphStyle(
        'QAQuestion',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=13,
        textColor=C_PRIMARY,
        spaceBefore=6,
        spaceAfter=2,
        keepWithNext=True
    )
    style_qa_a = ParagraphStyle(
        'QAAnswer',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=C_TEXT,
        spaceAfter=6
    )
    style_table_header = ParagraphStyle(
        'TH',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white
    )
    style_table_cell = ParagraphStyle(
        'TD',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=10.5,
        textColor=C_TEXT
    )
    style_table_cell_bold = ParagraphStyle(
        'TDBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10.5,
        textColor=C_SECONDARY
    )

    story = []

    # =========================================================================
    # TITLE & HEADER
    # =========================================================================
    story.append(Paragraph("Service HUB — AI Diagnostic Microservice", style_title))
    story.append(Paragraph("Complete Technical Project Report, Architecture Breakdown & Viva Guide", style_subtitle))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_ACCENT, spaceBefore=0, spaceAfter=8))

    # Meta banner table
    meta_data = [
        [
            Paragraph("<b>Domain:</b> Multi-Modal AI & Computer Vision", style_table_cell),
            Paragraph("<b>Architecture:</b> 3-Tier Hybrid AI Pipeline", style_table_cell),
            Paragraph("<b>Backend:</b> FastAPI ASGI (Python 3.11)", style_table_cell)
        ],
        [
            Paragraph("<b>Vision Model:</b> PyTorch MobileNetV2 (3.5M Params)", style_table_cell),
            Paragraph("<b>LLM Engine:</b> Gemini 3.1 Flash-Lite + LangChain", style_table_cell),
            Paragraph("<b>Client Contract:</b> Spring Boot WebClient (Java)", style_table_cell)
        ]
    ]
    meta_table = Table(meta_data, colWidths=[2.5 * inch, 2.7 * inch, 2.3 * inch])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), C_CARD_BG),
        ('BOX', (0, 0), (-1, -1), 0.5, C_BORDER),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, C_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 8))

    # =========================================================================
    # SECTION 1: EXECUTIVE PROJECT SUMMARY
    # =========================================================================
    story.append(Paragraph("1. Executive Project Summary & System Architecture", style_h1))
    story.append(Paragraph(
        "<b>The Problem:</b> In on-demand home service platforms (plumbing, electrical, AC, carpentry, cleaning), "
        "homeowners frequently misdiagnose issues during booking. A homeowner describing a 'leaking AC' may actually have "
        "a simple dirty filter causing condensation, or a cracked drainage pipe. Misdiagnoses cause wrong tools to be dispatched, "
        "30-40% cancellation rates, and inflated operational costs. Relying purely on cloud LLM vision APIs for every request is "
        "prohibitively expensive, slow (1-2s latency), and vulnerable to cloud API rate limits.",
        style_body
    ))
    story.append(Paragraph(
        "<b>The Solution — 3-Tiered Hybrid Intelligence:</b> Service HUB introduces an intelligent multi-tiered AI decision pipeline "
        "that dynamically balances cost, latency, and reasoning depth:",
        style_body
    ))

    tier_data = [
        [Paragraph("Tier", style_table_header), Paragraph("Decision Threshold", style_table_header), Paragraph("Underlying Engine", style_table_header), Paragraph("Latency & Cost", style_table_header), Paragraph("Operational Action", style_table_header)],
        [
            Paragraph("<b>Tier 1: Fast CNN</b>", style_table_cell_bold),
            Paragraph("Confidence >= 0.80<br/>(ACCEPTED)", style_table_cell),
            Paragraph("Local MobileNetV2 CNN<br/>(In-Memory PyTorch)", style_table_cell),
            Paragraph("Sub-30ms CPU<br/><b>$0 Cloud Cost</b>", style_table_cell),
            Paragraph("Immediate provider dispatch with matched skill tags.", style_table_cell)
        ],
        [
            Paragraph("<b>Tier 2: LangChain</b>", style_table_cell_bold),
            Paragraph("0.50 <= Conf < 0.80<br/>(NEEDS_CONFIRMATION)", style_table_cell),
            Paragraph("LangChain + Gemini<br/>Structured Output", style_table_cell),
            Paragraph("~400ms<br/>Low Token Usage", style_table_cell),
            Paragraph("Reconciles text-image contradictions; generates follow-up questions.", style_table_cell)
        ],
        [
            Paragraph("<b>Tier 3: Cloud Vision</b>", style_table_cell_bold),
            Paragraph("Confidence < 0.50<br/>(LOW_CONFIDENCE)", style_table_cell),
            Paragraph("Google Gemini 3.1 Flash-Lite<br/>Multimodal Vision API", style_table_cell),
            Paragraph("~1.0s - 1.2s<br/>Cloud API Call", style_table_cell),
            Paragraph("Deep visual analysis on complex, ambiguous, or rare problems.", style_table_cell)
        ],
    ]
    t_tier = Table(tier_data, colWidths=[1.3 * inch, 1.4 * inch, 1.6 * inch, 1.2 * inch, 2.0 * inch])
    t_tier.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), C_PRIMARY),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, C_CARD_BG]),
        ('GRID', (0, 0), (-1, -1), 0.5, C_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 3),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_tier)
    story.append(Spacer(1, 10))

    # =========================================================================
    # SECTION 2: CODEBASE DIRECTORY BREAKDOWN
    # =========================================================================
    story.append(Paragraph("2. Detailed Folder & File Functionalities", style_h1))
    story.append(Paragraph("The codebase adheres to strict modular design patterns, clean architecture, and enterprise separation of concerns:", style_body))

    folder_data = [
        [Paragraph("Directory / File", style_table_header), Paragraph("Key Modules Inside", style_table_header), Paragraph("Technical Purpose & Functionality", style_table_header)],
        [
            Paragraph("<b>app/api/</b>", style_table_cell_bold),
            Paragraph("routes/analysis.py<br/>routes/health.py<br/>deps.py", style_table_cell),
            Paragraph("FastAPI endpoints: POST /analyze (hybrid gateway), POST /cnn/analyze (fast path), POST /assist (clarification), GET /routing/stats, and deps.py for inter-service auth verification.", style_table_cell)
        ],
        [
            Paragraph("<b>app/ml/</b>", style_table_cell_bold),
            Paragraph("model_loader.py<br/>inference.py<br/>preprocessing.py", style_table_cell),
            Paragraph("Local Machine Learning engine. Implements ModelLoader singleton (thread-safe, memory caching), CNNInferenceService (Softmax probabilities, top-3 candidates), and ImageNet transforms.", style_table_cell)
        ],
        [
            Paragraph("<b>app/langchain/</b>", style_table_cell_bold),
            Paragraph("chains.py<br/>prompts.py<br/>output_parser.py", style_table_cell),
            Paragraph("Orchestrates cross-modal reasoning. Uses ChatGoogleGenerativeAI with Pydantic structured output (LangChainDiagnosisOutput) to resolve customer description vs. image conflicts.", style_table_cell)
        ],
        [
            Paragraph("<b>app/models/</b>", style_table_cell_bold),
            Paragraph("schemas.py", style_table_cell),
            Paragraph("Core Pydantic data schemas: AnalysisResponse, PredictionResult, ServiceRecommendation, ServiceCategory (Enum), UrgencyLevel (Enum), and evaluate_confidence_threshold().", style_table_cell)
        ],
        [
            Paragraph("<b>app/services/</b>", style_table_cell_bold),
            Paragraph("recommendation_service.py<br/>gemini_service.py<br/>image_service.py", style_table_cell),
            Paragraph("Service layer. RecommendationService executes the 3-tiered routing tree and telemetry; GeminiAnalyzerService handles cloud vision calls; image_service handles EXIF/resizing.", style_table_cell)
        ],
        [
            Paragraph("<b>app/contracts/</b>", style_table_cell_bold),
            Paragraph("AiDiagnosticClient.java", style_table_cell),
            Paragraph("Production-ready Spring Boot WebClient for upstream Java Booking Service. Features non-blocking Mono responses, X-Service-Auth headers, configurable timeouts, and circuit breaker fallbacks.", style_table_cell)
        ],
        [
            Paragraph("<b>frontend/</b>", style_table_cell_bold),
            Paragraph("index.html<br/>style.css<br/>app.js", style_table_cell),
            Paragraph("Modern web UI mounted at root (/). Provides drag-and-drop file uploads, real-time animated confidence meters, urgency tags, and interactive follow-up clarification assistant chat.", style_table_cell)
        ],
        [
            Paragraph("<b>training/</b>", style_table_cell_bold),
            Paragraph("train.py, config.yaml<br/>evaluate.py<br/>prepare_dataset.py", style_table_cell),
            Paragraph("ML development pipeline. Includes dataset splitting (70/15/15), data augmentation, MobileNetV2 transfer learning with StepLR scheduler, and confusion matrix visualization generation.", style_table_cell)
        ],
        [
            Paragraph("<b>models/</b>", style_table_cell_bold),
            Paragraph("models/service_classifier/v1/", style_table_cell),
            Paragraph("Production model repository containing best_model.pth (14MB weights), labels.json (taxonomy index mapping), metadata.json (versioning, training hyperparams), and confusion_matrix.png.", style_table_cell)
        ],
        [
            Paragraph("<b>tests/</b>", style_table_cell_bold),
            Paragraph("test_module19_integration.py<br/>mock_java_booking_service.py<br/>test_hybrid_recommendation.py", style_table_cell),
            Paragraph("Comprehensive automated quality assurance: 21 pytest integration tests verifying image guards, CNN inference, LangChain chains, hybrid routing, auth tokens, and full Java booking flow.", style_table_cell)
        ],
    ]
    t_folder = Table(folder_data, colWidths=[1.2 * inch, 1.8 * inch, 4.5 * inch])
    t_folder.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), C_PRIMARY),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, C_CARD_BG]),
        ('GRID', (0, 0), (-1, -1), 0.5, C_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 3),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_folder)
    story.append(Spacer(1, 10))

    # =========================================================================
    # SECTION 3: KEY TECHNICAL DEFINITIONS
    # =========================================================================
    story.append(Paragraph("3. Key Technical Terms & Conceptual Glossary", style_h1))

    terms = [
        ("Transfer Learning", "A deep learning technique where a model pre-trained on a massive dataset (ImageNet with 1.4M images) is re-purposed for a specialized target domain (home repair classification). We freeze the feature extraction layers and train a custom dense linear classifier head, achieving rapid convergence with limited domain data."),
        ("MobileNetV2 & Inverted Residuals", "A lightweight convolutional neural network designed by Google for edge/mobile devices. Uses depthwise separable convolutions and inverted residual linear bottlenecks to drastically reduce parameter count (3.5M vs ResNet-50's 25M) and compute operations, enabling sub-30ms inference on standard CPUs."),
        ("LangChain Structured Output", "A framework pattern that binds a strict Pydantic model schema to an LLM (Gemini). The LLM is constrained to output deterministic, type-safe JSON objects rather than free-form conversational text, preventing hallucinations and schema parsing errors."),
        ("Softmax & Calibrated Confidence", "The Softmax activation converts the raw logit scores from the neural network's final layer into a probability distribution summing to 1.0. We use the highest probability as the primary confidence score and the remaining values to extract ranked alternative candidates."),
        ("FastAPI Lifespan & Singleton Pattern", "FastAPI's @asynccontextmanager lifespan event preloads the PyTorch model and weights into RAM once during server startup. Subsequent HTTP requests access the singleton model in memory with zero load latency, avoiding costly disk re-reads."),
        ("Circuit Breaker & Graceful Fallback", "A microservice resiliency pattern implemented in AiDiagnosticClient.java. If the Python AI service times out or becomes unreachable, the client catches the exception and immediately returns a predefined safe fallback recommendation (FALLBACK_RECOVERY) so booking never fails."),
        ("Data Augmentation", "Generating synthetic variations of training images on the fly (random rotations, horizontal flips, color jitter, affine transforms) to increase dataset diversity, combat class imbalance, and prevent neural network overfitting."),
        ("Top-1 vs. Top-3 Accuracy", "Top-1 accuracy measures whether the single highest probability class is correct. Top-3 accuracy measures whether the correct class is present within the model's top three highest predictions (crucial for multi-modal alternative recommendations).")
    ]

    for term, definition in terms:
        story.append(Paragraph(f"• <b>{term}:</b> {definition}", style_body))
    story.append(Spacer(1, 6))

    # =========================================================================
    # SECTION 4: IMPORTANT EXAMINATION POINTS
    # =========================================================================
    story.append(Paragraph("4. Important Examination & Evaluation Points", style_h1))
    story.append(Paragraph("When presenting or defending this project in academic or industrial evaluations, emphasize these key highlights:", style_body))

    points = [
        "<b>Architectural Novelty:</b> Most student and prototype projects are naive wrappers around an OpenAI or Gemini API. Service HUB is a true <i>hybrid AI engineering system</i> that uses edge ML for routine classification and reserves LLM calls only for ambiguous or conflicting cases.",
        "<b>Latency & Cost Optimization:</b> Demonstrates tangible engineering trade-offs. Local CNN runs in ~25ms at $0 cost; cloud vision runs in ~1.2s at ongoing API costs. The routing algorithm reduces cloud API expenditure by up to 80%.",
        "<b>Contradiction Resolution:</b> Demonstrates advanced agentic reasoning. If a customer writes 'water is dripping from tap' but uploads a photo of an electrical panel, LangChain detects the cross-modal conflict and flags it with clear rationale.",
        "<b>Production Enterprise Integration:</b> Full decoupling between the Python AI diagnostic service and the Java Spring Boot booking system using standard RESTful contracts, mutual token authentication (X-Service-Auth), and reactive WebClient.",
        "<b>Robust DevOps & Testing:</b> All 19 modules are accompanied by 21 automated pytest checks and a production multi-stage Docker container utilizing CPU PyTorch wheels."
    ]
    for pt in points:
        story.append(Paragraph(f"✓ {pt}", style_body))
    story.append(Spacer(1, 10))

    # =========================================================================
    # SECTION 5: EXTERNAL VIVA QUESTIONS & MODEL ANSWERS
    # =========================================================================
    story.append(Paragraph("5. Potential External Examiner Questions & Model Answers", style_h1))
    story.append(Paragraph("Use these exact model explanations during your project presentation or viva examination:", style_body))

    viva_qa = [
        (
            "Q1: Why did you build a hybrid architecture instead of simply sending every photo directly to Gemini?",
            "<b>Answer:</b> 'A pure cloud LLM architecture has three major production flaws: latency, cost, and rate limit vulnerability. Google Gemini Vision takes approximately 1.0 to 1.5 seconds per query and incurs recurring API token fees. By training a local MobileNetV2 CNN, we can classify standard, clear images in under 30 milliseconds right on the server's CPU with zero cloud costs. We only route to Gemini when the local model's confidence falls below 50% or when complex customer descriptions require structured reasoning. This gives our microservice sub-second average response times and cuts cloud expenses by up to 80%.'"
        ),
        (
            "Q2: Why did you select MobileNetV2 over larger architectures like ResNet-50 or VGG-16?",
            "<b>Answer:</b> 'MobileNetV2 was specifically designed for edge and CPU efficiency using Inverted Residual blocks and Depthwise Separable Convolutions. It achieves strong ImageNet feature extraction with only 3.5 million parameters and a 14MB model checkpoint, compared to ResNet-50's 25.6 million parameters (~100MB) or VGG-16's 138 million parameters (~500MB). In a containerized microservice running on CPU instances, MobileNetV2 guarantees low memory footprint and sub-30ms inference without needing expensive GPU hardware.'"
        ),
        (
            "Q3: What happens if a homeowner's text description contradicts what is seen in the uploaded photo?",
            "<b>Answer:</b> 'This is handled by our Tier 2 LangChain reasoning chain in app/langchain/chains.py. We pass both the visual classifier's top predictions and the raw customer description to Gemini 3.1 Flash-Lite with a strict Pydantic schema (LangChainDiagnosisOutput). The LLM cross-examines both modalities. If a contradiction is detected (is_contradiction=True), it prioritizes safety (for instance, an electrical burning smell reported over an ambiguous photo), logs the discrepancy rationale, adjusts the urgency level, and formulates targeted clarifying questions for the homeowner.'"
        ),
        (
            "Q4: How does your system prevent model reloading overhead on every incoming HTTP request?",
            "<b>Answer:</b> 'We implement the Singleton Design Pattern via app/ml/model_loader.py combined with FastAPI's async lifespan context manager. During application startup, the lifespan event calls service_model_loader.load(), which loads the MobileNetV2 weights into memory, moves them to eval() mode, and executes a dummy warmup tensor pass. All subsequent HTTP worker threads share this single in-memory model reference, ensuring zero disk read overhead during requests.'"
        ),
        (
            "Q5: How is this microservice integrated into the broader Service HUB platform developed in Java Spring Boot?",
            "<b>Answer:</b> 'We decoupled the AI diagnosis service as an independent RESTful microservice. In app/contracts/AiDiagnosticClient.java, we created a Spring Boot WebClient component that sends multipart image and text payloads to our POST /api/v1/ai/analyze endpoint. It includes mutual authentication via an X-Service-Auth header, a 12-second non-blocking timeout, and an onErrorResume circuit breaker fallback that returns a safe FALLBACK_RECOVERY DTO so that the Java booking service never fails if the AI engine is temporarily unreachable.'"
        ),
        (
            "Q6: How did you optimize Docker image size given that PyTorch is typically very large?",
            "<b>Answer:</b> 'Standard PyTorch packages include complete NVIDIA CUDA and cuDNN binaries, causing Docker images to exceed 2.5 to 3.0 GB. In our multi-stage Dockerfile, we explicitly install CPU-only PyTorch wheels using pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu. This reduces the PyTorch bundle to ~160MB. We also use python:3.11-slim, copy only trained weights, and isolate execution under a non-root system user.'"
        ),
        (
            "Q7: How do you handle class imbalance in your dataset?",
            "<b>Answer:</b> 'In training/prepare_dataset.py and dataset_summary.py, we implement automated class distribution audits. We employ real-time data augmentation (rotations, horizontal flips, color jitter, perspective zoom) on minority classes during training to ensure the network does not bias toward majority classes. Additionally, our evaluation metrics report per-class precision, recall, and F1-scores rather than just macro accuracy.'"
        ),
        (
            "Q8: If you had 6 more months on this project, what would be your next engineering milestone?",
            "<b>Answer:</b> 'I would pursue three primary enhancements: First, convert the PyTorch model to ONNX Runtime and INT8 quantized formats to achieve sub-10ms latency. Second, integrate WebRTC live video streaming so homeowners can point their phone camera around the room with real-time AR bounding box diagnostics. Third, build an Active Learning loop where completed service job data from technicians automatically flags difficult edge cases for periodic model retraining.'"
        )
    ]

    for q, a in viva_qa:
        story.append(Paragraph(q, style_qa_q))
        story.append(Paragraph(a, style_qa_a))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"[SUCCESS] PDF generated successfully: {filename}")


if __name__ == "__main__":
    out_pdf = Path(r"D:\Projects\gemini-service-hub\Service_HUB_AI_Project_Report_and_Viva_Guide.pdf")
    build_pdf(out_pdf)
