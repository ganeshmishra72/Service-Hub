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

# Palette
C_PRIMARY = colors.HexColor("#0F172A")    # Slate 900
C_HEADER_BG = colors.HexColor("#1E3A8A")  # Deep Blue
C_ACCENT = colors.HexColor("#2563EB")     # Blue 600
C_CYAN = colors.HexColor("#0284C7")       # Light Blue / Cyan
C_TEXT = colors.HexColor("#334155")       # Slate 700
C_MUTED = colors.HexColor("#64748B")      # Slate 500
C_BORDER = colors.HexColor("#CBD5E1")     # Slate 300
C_ROW_ALT = colors.HexColor("#F8FAFC")    # Slate 50
C_BOX_BG = colors.HexColor("#F1F5F9")     # Slate 100


class NumberedCanvas(canvas.Canvas):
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
            self.draw_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_decorations(self, total_pages):
        self.saveState()
        if self._pageNumber > 1:
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(C_MUTED)
            self.drawString(36, 11 * inch - 26, "SERVICE HUB AI MICROSERVICE — CODEBASE & VIVA GUIDE")
            self.setFont("Helvetica", 8)
            self.drawRightString(8.5 * inch - 36, 11 * inch - 26, "COMPLETE PROJECT & FILE EXPLANATION")
            self.setStrokeColor(C_BORDER)
            self.setLineWidth(0.5)
            self.line(36, 11 * inch - 30, 8.5 * inch - 36, 11 * inch - 30)

        # Footer
        self.setFont("Helvetica", 8)
        self.setFillColor(C_MUTED)
        self.drawString(36, 22, "Service HUB (Member 3) • FastAPI + PyTorch MobileNetV2 + LangChain + Gemini Vision")
        page_str = f"Page {self._pageNumber} of {total_pages}"
        self.drawRightString(8.5 * inch - 36, 22, page_str)
        self.setStrokeColor(C_BORDER)
        self.setLineWidth(0.5)
        self.line(36, 32, 8.5 * inch - 36, 32)
        self.restoreState()


def build_pdf(filename: Path):
    doc = SimpleDocTemplate(
        str(filename),
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()

    s_title = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=C_HEADER_BG,
        spaceAfter=3
    )
    s_sub = ParagraphStyle(
        'DocSub',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=C_ACCENT,
        spaceAfter=8
    )
    s_h1 = ParagraphStyle(
        'Heading1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12.5,
        leading=16,
        textColor=C_HEADER_BG,
        spaceBefore=10,
        spaceAfter=5,
        keepWithNext=True
    )
    s_h2 = ParagraphStyle(
        'Heading2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=13,
        textColor=C_PRIMARY,
        spaceBefore=7,
        spaceAfter=3,
        keepWithNext=True
    )
    s_body = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11.5,
        textColor=C_TEXT,
        spaceAfter=4
    )
    s_th = ParagraphStyle(
        'TH',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white
    )
    s_td = ParagraphStyle(
        'TD',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.8,
        leading=10.5,
        textColor=C_TEXT
    )
    s_td_bold = ParagraphStyle(
        'TDBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7.8,
        leading=10.5,
        textColor=C_PRIMARY
    )
    s_qa_q = ParagraphStyle(
        'QAQ',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.8,
        leading=12,
        textColor=C_HEADER_BG,
        spaceBefore=5,
        spaceAfter=2,
        keepWithNext=True
    )
    s_qa_a = ParagraphStyle(
        'QAA',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.2,
        leading=11.5,
        textColor=C_TEXT,
        spaceAfter=5
    )

    story = []

    # Title Banner
    story.append(Paragraph("Service HUB — AI Diagnostic Microservice", s_title))
    story.append(Paragraph("Complete Codebase & Viva Guide: Every Folder, Every File & Examiner Answers in Simple Words", s_sub))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_ACCENT, spaceBefore=0, spaceAfter=8))

    # =========================================================================
    # PART 1: THE 2-MINUTE ELEVATOR PITCH (HOW TO EXPLAIN IN SIMPLE WORDS)
    # =========================================================================
    story.append(Paragraph("Part 1: The 2-Minute Project Pitch (What is this project in simple words?)", s_h1))
    pitch_text = (
        "<b>How to explain to the Examiner:</b><br/>"
        "<i>\"Sir/Ma'am, in simple words, our project is an <b>AI-powered problem diagnoser</b> for home services like Plumbing, Electrical, AC, Carpentry, and Cleaning. "
        "When a user opens our app, they don't have to guess what is wrong. They simply take a photo of the problem (like a leaking tap or broken socket) and optionally write a line about it. "
        "Our system looks at the image, identifies the exact problem, tells how urgent it is, and recommends which specialist technician to send.<br/><br/>"
        "What makes our project special is our <b>3-Tier Hybrid AI Pipeline</b>:<br/>"
        "• <b>Tier 1 (Fast & Free):</b> We trained our own local lightweight AI model (MobileNetV2) using PyTorch. If the image is clear and confident (>= 80%), our local model answers in <b>0.03 seconds</b> on our laptop for <b>$0 cost</b>.<br/>"
        "• <b>Tier 2 (Smart Reasoning):</b> If confidence is moderate (50% to 79%), or if what the user wrote contradicts what is in the photo (e.g. photo is an outlet but text says leaking pipe), we use <b>LangChain with Gemini</b> to solve the confusion and ask polite follow-up questions.<br/>"
        "• <b>Tier 3 (Cloud Vision):</b> If the image is very strange, rare, or low-confidence (< 50%), we send it to <b>Google Gemini Multimodal Vision API</b> for deep visual analysis.<br/>"
        "Once solved, our Python service sends a clean JSON result directly to our teammate's <b>Java Spring Boot Booking Service</b> to complete the booking.\"</i>"
    )
    story.append(Paragraph(pitch_text, s_body))
    story.append(Spacer(1, 6))

    # =========================================================================
    # PART 2: COMPLETE FOLDER & FILE-BY-FILE BREAKDOWN
    # =========================================================================
    story.append(Paragraph("Part 2: Every Folder & Every File Explained (What each file does & How to explain it)", s_h1))
    story.append(Paragraph("Below is the complete walkthrough of every directory and file in the repository:", s_body))

    # Table of Core Files
    file_records = [
        ("app/main.py", "Main Server Entrypoint", "The front door of our Python microservice. It initializes FastAPI, mounts CORS, loads the AI model into memory at startup using lifespan, and registers all API routes."),
        ("app/api/routes/analysis.py", "Core API Endpoints", "Defines POST /api/v1/ai/analyze (the primary hybrid route), POST /api/v1/ai/cnn/analyze (fast local route), POST /api/v1/ai/assist (clarification), and GET /api/v1/ai/routing/stats."),
        ("app/api/routes/health.py", "Healthcheck Probe", "Defines GET /health. Used by Docker and Kubernetes to verify if the server is running and the AI model is ready in memory."),
        ("app/api/deps.py", "Inter-Service Security", "Verifies the secret password token (X-Service-Auth header) between the Java Booking Service and our Python service so unauthorized outsiders cannot call our AI."),
        ("app/core/config.py", "Settings & Environment", "Reads environment variables from the .env file (Gemini API key, model choice gemini-3.1-flash-lite, secret auth token, and model path)."),
        ("app/exceptions/handlers.py", "Global Error Handling", "Catches unhandled errors or invalid inputs and returns friendly, clean JSON error responses instead of crashing."),
        ("app/ml/preprocessing.py", "Image Cleaning & Resizing", "Takes raw customer photos and resizes them to 224x224 pixels, converts to RGB, and normalizes colors with ImageNet mean/std so the PyTorch model can read them."),
        ("app/ml/model_loader.py", "In-Memory Model Loader", "Loads our trained MobileNetV2 model into RAM once at startup (Singleton pattern) and runs a dummy warmup pass so requests run in 25ms with zero disk loading delay."),
        ("app/ml/inference.py", "Local CNN Inference Engine", "Feeds the preprocessed image into MobileNetV2, calculates Softmax probabilities, picks the top problem class, extracts top-3 alternatives, and maps to service recommendations."),
        ("app/langchain/prompts.py", "Prompt Engineering", "Contains the carefully designed prompt instructions for Gemini that explain our 12 home service classes and tell the LLM how to resolve text vs image contradictions."),
        ("app/langchain/output_parser.py", "Pydantic Output Schema", "Forces Gemini to return clean, strictly typed JSON matching our LangChainDiagnosisOutput schema instead of writing unstructured conversational paragraphs."),
        ("app/langchain/chains.py", "LangChain Reasoning Chain", "Connects Gemini 3.1 Flash-Lite with our prompt and output parser. Cross-examines customer text and image prediction to detect discrepancies."),
        ("app/models/schemas.py", "Data Contracts & Enums", "Defines our Pydantic data models: AnalysisResponse, PredictionResult, ServiceRecommendation, ServiceCategory, UrgencyLevel, and confidence thresholds (>=0.80, 0.50-0.79, <0.50)."),
        ("app/services/recommendation_service.py", "The Hybrid Traffic Router", "The central brain. Evaluates CNN confidence: if >=80% uses local CNN, if 50-79% calls LangChain, if <50% calls Gemini Cloud Vision. Logs the execution path for every request."),
        ("app/services/gemini_service.py", "Google Gemini Vision Client", "Directly interacts with Google Gemini Multimodal Vision API using the official google-genai SDK. Includes automatic fallback if a model is busy."),
        ("app/services/image_service.py", "Image Validation & EXIF", "Validates image size (max 15MB) and MIME formats (JPEG, PNG, WebP), and fixes photo orientation (EXIF rotation) when taken sideways on phones."),
        ("app/contracts/AiDiagnosticClient.java", "Java Integration Client", "The ready-to-use Spring Boot WebClient file we give to our Java team. It includes non-blocking reactive calls, auth tokens, timeouts, and a fallback circuit breaker."),
        ("frontend/index.html", "Web UI Structure", "The modern web interface with drag-and-drop image upload, preview cards, interactive chat boxes, and animated results."),
        ("frontend/style.css", "Web UI Styling & Animations", "CSS stylesheet providing glassmorphism design, responsive layouts, urgency badges, and animated confidence meters."),
        ("frontend/app.js", "Web UI Frontend Logic", "JavaScript that captures the uploaded photo, sends it to POST /api/v1/ai/analyze via fetch API, renders diagnostic results, and handles follow-up chat."),
        ("training/config.yaml", "Training Hyperparameters", "Configuration file setting epochs (10), batch size (16), learning rate (0.001), model backbone (mobilenet_v2), and dataset split paths."),
        ("training/generate_mock_dataset.py", "Mock Dataset Generator", "Generates realistic synthetic visual samples across all 12 problem classes for initial local training and pipeline validation."),
        ("training/prepare_dataset.py", "70/15/15 Dataset Splitter", "Organizes raw images, removes corrupt files, and splits data into 70% Train, 15% Validation, and 15% Test sets without data leakage."),
        ("training/dataset_summary.py", "Dataset Audit & Imbalance Check", "Counts images per class and prints tables flagging class imbalance so we know which classes need more samples."),
        ("training/train.py", "Transfer Learning Script", "Loads ImageNet-pretrained MobileNetV2, replaces the final classification head with our 12 classes, trains with Adam optimizer and StepLR, and saves the best model."),
        ("training/evaluate.py", "Model Evaluation & Metrics", "Tests the trained model on unseen test images, calculates Top-1 and Top-3 accuracy, precision, recall, and generates the confusion matrix plot."),
        ("training/test_augmentation_visual.py", "Augmentation Visualizer", "Creates visual montages showing how images look after random rotations, flips, zoom, and color jitter to verify training augmentations."),
        ("models/.../best_model.pth", "Trained AI Model Weights", "The saved PyTorch weights file (only 14MB) containing the learned neural network parameters for all 12 home service problem classes."),
        ("models/.../labels.json", "Class Index Mapping", "JSON dictionary mapping numeric neural network output indices (0 to 11) to readable problem names like plumbing_pipe_leak."),
        ("models/.../metadata.json", "Model Version Metadata", "Records model architecture (MobileNetV2), input dimensions (224x224), accuracy metrics, and version (v1.0.0)."),
        ("models/.../confusion_matrix.png", "Confusion Matrix Plot", "Heatmap visual showing which problem classes the model classifies accurately and where it gets confused."),
        ("Dockerfile", "Production Docker Recipe", "Multi-stage Docker build recipe using python:3.11-slim, installing lightweight CPU PyTorch (~160MB vs 2GB CUDA), copying models, and running as a secure non-root user."),
        ("requirements.txt", "Project Dependencies", "List of required Python libraries: fastapi, uvicorn, torch, torchvision, google-genai, langchain-core, langchain-google-genai, pillow, pytest."),
        (".env", "Environment Secrets", "Stores secrets locally (not committed to git), such as GEMINI_API_KEY and INTERNAL_SERVICE_KEY."),
        ("README.md", "Documentation & Architecture", "Complete documentation featuring the Mermaid architecture diagram, API docs, curl examples, and Docker run commands.")
    ]

    t_data = [
        [Paragraph("File Path", s_th), Paragraph("Role", s_th), Paragraph("Simple Explanation & What it Does", s_th)]
    ]
    for path, role, desc in file_records:
        t_data.append([
            Paragraph(f"<b>{path}</b>", s_td_bold),
            Paragraph(role, s_td),
            Paragraph(desc, s_td)
        ])

    table_files = Table(t_data, colWidths=[1.8 * inch, 1.4 * inch, 4.3 * inch])
    table_files.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), C_HEADER_BG),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, C_ROW_ALT]),
        ('GRID', (0, 0), (-1, -1), 0.5, C_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 2.5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(table_files)
    story.append(Spacer(1, 10))

    # =========================================================================
    # PART 3: KEY TECHNICAL TERMS IN SIMPLE WORDS
    # =========================================================================
    story.append(Paragraph("Part 3: Key Technical Terms Defined in Simple Everyday Words", s_h1))
    terms = [
        ("Transfer Learning", "Taking an AI model that already knows how to see basic shapes and textures (because it was trained on millions of general photos) and teaching it our specific 12 home problems. It saves weeks of training time."),
        ("MobileNetV2", "A lightweight, super-fast neural network designed by Google. It has only 3.5 million parameters (very small) so it runs in 0.03 seconds directly on a normal laptop CPU without needing expensive graphics cards."),
        ("Softmax Activation", "A mathematical formula at the end of the neural network that turns raw numbers into percentages (probabilities that add up to 100%). The highest percentage is our confidence score."),
        ("LangChain", "A framework that helps us connect Google Gemini to structured logic. It acts like a manager that gives the LLM instructions, checks its output, and forces it to give clean JSON instead of random conversational text."),
        ("Pydantic", "A Python tool that enforces data rules. If a model expects an integer or a specific word like 'PLUMBING', Pydantic makes sure the data strictly matches, preventing runtime bugs."),
        ("FastAPI ASGI", "A modern, asynchronous Python web framework. It handles multiple user requests concurrently with extreme speed, automatic data validation, and built-in interactive Swagger documentation."),
        ("Circuit Breaker Pattern", "A safety mechanism in our Java client. If the Python AI server goes down or has internet problems, the Java app doesn't crash; it catches the timeout and safely books a general inspection."),
        ("Data Augmentation", "Slightly rotating, flipping, or zooming training images to create realistic variations so our AI doesn't memorize one exact photo angle.")
    ]
    for term, definition in terms:
        story.append(Paragraph(f"• <b>{term}:</b> {definition}", s_body))
    story.append(Spacer(1, 8))

    # =========================================================================
    # PART 4: TOP 10 EXAMINER QUESTIONS & HOW TO ANSWER
    # =========================================================================
    story.append(Paragraph("Part 4: Top 10 Viva / Examiner Questions & Exact Word-for-Word Answers", s_h1))
    story.append(Paragraph("Memorize these simple, direct answers for your viva examination:", s_body))

    viva_qa = [
        (
            "1. Why didn't you just send every photo to Google Gemini API?",
            "<b>How to Answer:</b> \"Sir/Ma'am, sending every single image to a cloud LLM is slow and expensive. Gemini takes about 1.2 seconds and charges per API call. By using our own local MobileNetV2 model, we answer clear photos in <b>0.03 seconds</b> right on our laptop CPU for <b>$0 cost</b>. We only use Gemini when the local model is unsure (<50%) or when text contradicts the image. This saves up to 80% on cloud costs and makes the app feel instant.\""
        ),
        (
            "2. Why did you choose MobileNetV2 instead of ResNet or VGG?",
            "<b>How to Answer:</b> \"MobileNetV2 was built specifically for mobile devices and CPUs. It only has 3.5 million parameters and its saved file is just 14 megabytes, whereas ResNet-50 is 100MB and VGG is 500MB. MobileNetV2 gives us fast sub-30ms CPU inference without needing expensive GPUs.\""
        ),
        (
            "3. What happens if the customer writes 'Leaking tap' but uploads a picture of a burned electrical socket?",
            "<b>How to Answer:</b> \"That is handled by our Tier 2 LangChain chain. LangChain passes both the photo prediction (burned socket) and the customer's text (leaking tap) to Gemini. Gemini detects the conflict (is_contradiction=True), prioritizes safety (electrical danger), warns the system, and asks the customer to clarify before dispatching a technician.\""
        ),
        (
            "4. How does your model avoid reloading from disk on every HTTP request?",
            "<b>How to Answer:</b> \"We use the <b>Singleton Pattern</b> in app/ml/model_loader.py combined with FastAPI lifespan startup. When the server starts up, it loads the model weights into RAM once and runs a warmup pass. All incoming requests share that same loaded model in memory, taking zero reload time.\""
        ),
        (
            "5. How does this Python service connect with the Java Booking microservice?",
            "<b>How to Answer:</b> \"Through RESTful JSON APIs. We provided AiDiagnosticClient.java to the Java team. When a user books in Java, Java sends the photo and text via HTTP POST to our /analyze endpoint. We return a clean JSON response containing the category, urgency, and required technician skills.\""
        ),
        (
            "6. What happens if the AI service goes down or times out? Will the Java booking app crash?",
            "<b>How to Answer:</b> \"No, Sir/Ma'am. In AiDiagnosticClient.java, we built a <b>Circuit Breaker Fallback</b>. If our Python service times out after 12 seconds or has a network drop, Java automatically creates a safe fallback booking for a General Inspection. The user is never blocked from booking.\""
        ),
        (
            "7. Why is your Docker container so lightweight?",
            "<b>How to Answer:</b> \"Standard PyTorch includes huge GPU CUDA files that make containers over 2.5GB. In our Dockerfile, we explicitly installed the CPU-only PyTorch wheels (torch --index-url https://download.pytorch.org/whl/cpu), which is only ~160MB, keeping our container small and fast to deploy.\""
        ),
        (
            "8. How did you test your project to prove it works?",
            "<b>How to Answer:</b> \"We wrote <b>21 automated pytest tests</b> covering image validation, model accuracy, LangChain reasoning, and hybrid routing. All 21 tests pass with 100% success. We also ran mock_java_booking_service.py which simulates the entire Java-to-Python booking flow end-to-end.\""
        ),
        (
            "9. How do you prevent unauthorized users from abusing your AI API?",
            "<b>How to Answer:</b> \"In app/api/deps.py, we created mutual token security. The Java service sends a secret header (X-Service-Auth). If someone tries to call our endpoint without the secret token when auth is enabled, the server rejects them with HTTP 401 Unauthorized.\""
        ),
        (
            "10. If you have 6 months to improve this project, what will you add?",
            "<b>How to Answer:</b> \"First, I will convert the model to ONNX Runtime for under 10ms execution on mobile phones. Second, I will add real-time video diagnosis using WebRTC so users can point their camera and see live bounding boxes. Third, I will add voice note diagnosis in regional languages.\""
        )
    ]

    for q, a in viva_qa:
        story.append(Paragraph(q, s_qa_q))
        story.append(Paragraph(a, s_qa_a))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"[SUCCESS] Complete Guide PDF generated successfully: {filename}")


if __name__ == "__main__":
    out_file = Path(r"D:\Projects\gemini-service-hub\Service_HUB_Complete_Project_and_Codebase_Guide.pdf")
    build_pdf(out_file)
