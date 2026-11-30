package com.servicehub.booking.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Service HUB - Member 3 AI Diagnostic Microservice Client
 * Production-ready Spring Boot WebClient with mutual auth, timeouts, and fallback resilience.
 */
@Component
public class AiDiagnosticClient {

    private final WebClient webClient;
    private final String authSecret;
    private final Duration requestTimeout;

    public AiDiagnosticClient(
            WebClient.Builder builder,
            @Value("${servicehub.ai.base-url:http://localhost:8000}") String baseUrl,
            @Value("${servicehub.ai.auth-secret:servicehub-internal-secret-2026}") String authSecret,
            @Value("${servicehub.ai.timeout-seconds:12}") int timeoutSeconds) {
        
        this.authSecret = authSecret;
        this.requestTimeout = Duration.ofSeconds(timeoutSeconds);
        this.webClient = builder
                .baseUrl(baseUrl)
                .defaultHeader("X-Service-Auth", authSecret)
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    /**
     * Primary Hybrid AI Diagnostic Endpoint: POST /api/v1/ai/analyze
     * Dynamic 3-tiered routing (Local CNN -> LangChain Reasoning -> Gemini Multimodal Fallback)
     */
    public Mono<AnalysisResponse> analyzeProblem(byte[] imageBytes, String filename, String description) {
        MultipartBodyBuilder bodyBuilder = new MultipartBodyBuilder();
        bodyBuilder.part("image", new ByteArrayResource(imageBytes) {
            @Override
            public String getFilename() {
                return (filename != null && !filename.isBlank()) ? filename : "problem_upload.jpg";
            }
        }).contentType(MediaType.IMAGE_JPEG);

        if (description != null && !description.isBlank()) {
            bodyBuilder.part("description", description);
        }

        return webClient.post()
                .uri("/api/v1/ai/analyze")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(bodyBuilder.build()))
                .retrieve()
                .bodyToMono(AnalysisResponse.class)
                .timeout(requestTimeout)
                .onErrorResume(throwable -> {
                    System.err.println("[AiDiagnosticClient] Error communicating with AI service: " + throwable.getMessage());
                    return Mono.just(createFallbackResponse("AI service timeout or connection refusal. Fallback inspection scheduled."));
                });
    }

    /**
     * Ultra-Low Latency CNN-Only Endpoint: POST /api/v1/ai/cnn/analyze
     * Direct local MobileNetV2 execution (sub-50ms latency)
     */
    public Mono<AnalysisResponse> analyzeWithCnnOnly(byte[] imageBytes, String filename, String description) {
        MultipartBodyBuilder bodyBuilder = new MultipartBodyBuilder();
        bodyBuilder.part("image", new ByteArrayResource(imageBytes) {
            @Override
            public String getFilename() {
                return (filename != null && !filename.isBlank()) ? filename : "problem_upload.jpg";
            }
        }).contentType(MediaType.IMAGE_JPEG);

        if (description != null && !description.isBlank()) {
            bodyBuilder.part("description", description);
        }

        return webClient.post()
                .uri("/api/v1/ai/cnn/analyze")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(bodyBuilder.build()))
                .retrieve()
                .bodyToMono(AnalysisResponse.class)
                .timeout(Duration.ofSeconds(4))
                .onErrorResume(throwable -> Mono.just(createFallbackResponse("CNN inference timed out.")));
    }

    /**
     * Interactive Clarification Endpoint: POST /api/v1/ai/assist
     * Resolves ambiguous diagnoses through conversational follow-ups.
     */
    public Mono<ClarificationResponse> assistClarification(ClarificationRequest request) {
        return webClient.post()
                .uri("/api/v1/ai/assist")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(ClarificationResponse.class)
                .timeout(requestTimeout)
                .onErrorResume(throwable -> Mono.just(new ClarificationResponse(
                        request.requestId(),
                        "Clarification service currently busy. A dispatch agent will contact you shortly.",
                        false,
                        null,
                        null,
                        "NEEDS_MORE_INFO"
                )));
    }

    /**
     * Graceful fallback response when Python microservice is unavailable.
     */
    private AnalysisResponse createFallbackResponse(String rationale) {
        return new AnalysisResponse(
                "fallback-" + System.currentTimeMillis(),
                Instant.now(),
                "NEEDS_CONFIRMATION",
                new PredictionResult("OTHER", "unspecified_problem", 0.35, List.of()),
                new ServiceRecommendation("GENERAL_MAINTENANCE_INSPECTION", "MEDIUM", 60, List.of("general_technician")),
                rationale,
                "Please describe the issue in detail to assist our dispatch technician.",
                "Dispatched to general inspection pool due to AI service fallback.",
                "FALLBACK_RECOVERY"
        );
    }

    // =========================================================================
    // Data Transfer Objects (DTO Records) matching Python Pydantic Schemas
    // =========================================================================

    public record AnalysisResponse(
            String requestId,
            Instant timestamp,
            String status,
            PredictionResult prediction,
            ServiceRecommendation recommendation,
            String explanation,
            String followUpQuestion,
            String actionMessage,
            String executionPath
    ) {}

    public record PredictionResult(
            String category,
            String problem,
            Double confidence,
            List<AlternativePrediction> alternatives
    ) {}

    public record AlternativePrediction(
            String problem,
            Double confidence
    ) {}

    public record ServiceRecommendation(
            String service,
            String urgency,
            Integer estimatedDurationMinutes,
            List<String> skillsRequired
    ) {}

    public record ChatMessage(
            String role,
            String content
    ) {}

    public record ClarificationRequest(
            String requestId,
            String category,
            String previousProblem,
            String customerMessage,
            List<ChatMessage> history
    ) {}

    public record ClarificationResponse(
            String requestId,
            String replyMessage,
            Boolean isResolved,
            PredictionResult updatedPrediction,
            ServiceRecommendation updatedRecommendation,
            String nextAction
    ) {}
}
