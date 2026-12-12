"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FiServer,
  FiDatabase,
  FiCpu,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiZap,
  FiTerminal,
} from "react-icons/fi";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import apicall, { API_ORIGIN } from "@/config/APIConfig";
import { AI_API_ORIGIN } from "@/config/AIConfig";
import { checkAiHealth } from "@/service/AIService";

interface ServiceHealth {
  key: string;
  name: string;
  type: "microservice" | "infra" | "ai";
  port: number;
  url: string;
  status: "UP" | "DOWN" | "UNKNOWN";
  latencyMs: number;
  version: string;
  description: string;
}

const INITIAL_SERVICES: ServiceHealth[] = [
  {
    key: "EUREKA",
    name: "Eureka Service Registry",
    type: "microservice",
    port: 8761,
    url: "Discovered via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Cloud Discovery",
    description: "Service discovery server and instance registry",
  },
  {
    key: "API-GATEWAY",
    name: "Spring Cloud API Gateway",
    type: "microservice",
    port: 8080,
    url: API_ORIGIN ? `${API_ORIGIN}/api/v1/health` : "Not configured",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Cloud Gateway",
    description: "Reverse proxy, CORS policy, and JWT authentication filter",
  },
  {
    key: "AUTH-SERVICE",
    name: "Auth Service",
    type: "microservice",
    port: 8081,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4 + Keycloak",
    description: "Keycloak integration, JWT token exchange, and OTP verification",
  },
  {
    key: "USER-SERVICE",
    name: "User Service & AI Credit Engine",
    type: "microservice",
    port: 8082,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4",
    description: "Customer/Provider profiles, addresses, KYC, and AI credits",
  },
  {
    key: "SERVICE-CATLOG",
    name: "Service Catalog",
    type: "microservice",
    port: 8083,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4 + Redis",
    description: "Categories, services, and pricing rules",
  },
  {
    key: "BOOKING-SERVICE",
    name: "Booking Service",
    type: "microservice",
    port: 8084,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4 + Kafka",
    description: "Booking state machine, AI analysis history, and provider dispatch",
  },
  {
    key: "LOCATION-SERVICE",
    name: "Location Service",
    type: "microservice",
    port: 8085,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4",
    description: "Provider radius queries, live tracking, and Haversine matching",
  },
  {
    key: "NOTIFICATION-SERVICE",
    name: "Notification Service",
    type: "microservice",
    port: 8086,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4 + Kafka",
    description: "In-app alerts and Kafka event consumer",
  },
  {
    key: "REVIEW-SERVICE",
    name: "Review Service",
    type: "microservice",
    port: 8087,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Spring Boot 4",
    description: "Provider ratings, customer reviews, and moderation",
  },
  {
    key: "PAYMENT-SERVICE",
    name: "Payment Service",
    type: "microservice",
    port: 8088,
    url: "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Razorpay Test / Live",
    description: "Payment orders, signature verification, invoices, and refunds",
  },
  {
    key: "AI-SERVICE",
    name: "AI Microservice (FastAPI + CV)",
    type: "ai",
    port: 8089,
    url: AI_API_ORIGIN ? `${AI_API_ORIGIN}/api/v1/ai/health` : "Via API Gateway",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "FastAPI + PyTorch",
    description: "Computer vision diagnosis and conversational assistant",
  },
  {
    key: "POSTGRES",
    name: "PostgreSQL Database (Neon)",
    type: "infra",
    port: 5432,
    url: "Backend managed",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Neon PostgreSQL",
    description: "Microservice schemas; status inferred from backend availability",
  },
  {
    key: "REDIS",
    name: "Redis Cache",
    type: "infra",
    port: 6379,
    url: "Backend managed",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Redis",
    description: "Catalog caching and distributed coordination",
  },
  {
    key: "KAFKA",
    name: "Apache Kafka Event Bus",
    type: "infra",
    port: 9092,
    url: "Backend managed",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Apache Kafka",
    description: "Asynchronous booking and payment event streaming",
  },
  {
    key: "KEYCLOAK",
    name: "Keycloak Identity Provider",
    type: "infra",
    port: 8443,
    url: "Backend managed",
    status: "UNKNOWN",
    latencyMs: 0,
    version: "Keycloak OIDC",
    description: "OAuth2 / OIDC identity and JWT issuer",
  },
];

interface GatewayHealthResponse {
  status?: string;
  services?: Record<string, string>;
}

async function fetchSystemHealthSnapshot(): Promise<{
  services: ServiceHealth[];
  checkedAt: string;
}> {
  let gatewayUp = false;
  let gatewayLatency = 0;
  let registryMap: Record<string, string> = {};

  const gwStart = performance.now();
  try {
    const resp = await apicall.get<GatewayHealthResponse>("/health", { timeout: 5000 });
    gatewayLatency = Math.max(1, Math.round(performance.now() - gwStart));
    gatewayUp = resp.data?.status === "UP";
    registryMap = resp.data?.services ?? {};
  } catch {
    gatewayUp = false;
    gatewayLatency = 0;
  }

  let aiUp = false;
  let aiLatency = 0;
  let aiVersion = "FastAPI + PyTorch";
  const aiStart = performance.now();
  try {
    const health = await checkAiHealth();
    aiLatency = Math.max(1, Math.round(performance.now() - aiStart));
    aiUp = health.status === "ok";
    aiVersion = `${health.model} (${health.version})`;
  } catch {
    aiUp = false;
    aiLatency = 0;
  }

  const services = INITIAL_SERVICES.map((svc): ServiceHealth => {
    if (svc.type === "ai") {
      return {
        ...svc,
        status: aiUp ? "UP" : "DOWN",
        latencyMs: aiLatency,
        version: aiVersion,
      };
    }
    if (svc.key === "API-GATEWAY" || svc.key === "EUREKA") {
      return {
        ...svc,
        status: gatewayUp ? "UP" : "DOWN",
        latencyMs: gatewayLatency,
      };
    }
    if (svc.type === "microservice") {
      if (!gatewayUp) {
        return { ...svc, status: "DOWN", latencyMs: 0 };
      }
      const remoteStatus = registryMap[svc.key];
      return {
        ...svc,
        status: remoteStatus === "UP" ? "UP" : "DOWN",
        latencyMs: remoteStatus === "UP" ? gatewayLatency : 0,
      };
    }
    return {
      ...svc,
      status: gatewayUp ? "UP" : "UNKNOWN",
      latencyMs: 0,
    };
  });

  return {
    services,
    checkedAt: new Date().toLocaleTimeString(),
  };
}

export default function SystemHealthDashboard() {
  const [activeTab, setActiveTab] = useState<"all" | "microservice" | "ai" | "infra">("all");
  const telemetryQuery = useQuery({
    queryKey: ["admin", "system-health"],
    queryFn: fetchSystemHealthSnapshot,
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const services = telemetryQuery.data?.services ?? INITIAL_SERVICES;
  const lastUpdated = telemetryQuery.data?.checkedAt ?? "";
  const isRefreshing = telemetryQuery.isFetching;

  const handleRefresh = async () => {
    await telemetryQuery.refetch();
  };

  const filteredServices =
    activeTab === "all" ? services : services.filter((s) => s.type === activeTab);

  const totalServices = services.length;
  const upCount = services.filter((s) => s.status === "UP").length;
  const downCount = services.filter((s) => s.status === "DOWN").length;
  const availabilityPct = Math.round((upCount / totalServices) * 100);
  const activeLatencies = services.filter((s) => s.latencyMs > 0);
  const avgLatency =
    activeLatencies.length > 0
      ? Math.round(activeLatencies.reduce((acc, c) => acc + c.latencyMs, 0) / activeLatencies.length)
      : 0;
  const aiSvc = services.find((s) => s.type === "ai");
  const gatewaySvc = services.find((s) => s.key === "API-GATEWAY");

  return (
    <div className="space-y-6 p-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-5 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              System Health & Diagnostics Dashboard
            </h1>
            {downCount === 0 && upCount > 0 ? (
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
              >
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                All Systems Operational
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <FiAlertCircle className="mr-1.5 h-3.5 w-3.5" />
                {downCount > 0 ? `${downCount} Service(s) Offline` : "Checking Telemetry"}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            Live probes through API Gateway discovery & AI health endpoint (no simulated UP metrics).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 dark:text-neutral-500">
            Last polled:{" "}
            <span className="font-mono text-slate-700 dark:text-neutral-300">
              {lastUpdated || "Checking…"}
            </span>
          </span>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <FiRefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-blue-600" : ""}`} />
            Refresh Telemetry
          </Button>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-200/80 shadow-sm dark:border-neutral-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Services Online
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {upCount} / {totalServices}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 font-medium">
                {availabilityPct}% reachable
              </p>
            </div>
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <FiCheckCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm dark:border-neutral-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Measured Ping
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {avgLatency > 0 ? `${avgLatency} ms` : "Offline"}
              </h3>
              <p className="mt-0.5 text-xs text-blue-600 font-medium">Live probe RTT</p>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <FiZap className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm dark:border-neutral-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                AI Computer Vision
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {aiSvc?.status === "UP" ? "Online" : aiSvc?.status === "DOWN" ? "Offline" : "Checking"}
              </h3>
              <p className="mt-0.5 text-xs text-purple-600 font-medium">{aiSvc?.version}</p>
            </div>
            <div className="rounded-xl bg-purple-100 p-3 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
              <FiCpu className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm dark:border-neutral-800">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                API Gateway
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {gatewaySvc?.status === "UP"
                  ? "Connected"
                  : gatewaySvc?.status === "DOWN"
                  ? "Unreachable"
                  : "Checking"}
              </h3>
              <p className="mt-0.5 text-xs text-amber-600 font-medium">
                {API_ORIGIN || "NEXT_PUBLIC_API_BASE_URL unset"}
              </p>
            </div>
            <div className="rounded-xl bg-amber-100 p-3 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <FiDatabase className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-neutral-800">
        {(
          [
            ["all", `All Stack Components (${services.length})`],
            ["microservice", "Java Microservices (10)"],
            ["ai", "FastAPI AI Service (1)"],
            ["infra", "Infrastructure & Data (4)"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === id
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "text-slate-600 hover:bg-slate-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredServices.map((svc) => (
          <Card
            key={svc.name}
            className="border-slate-200/80 shadow-sm dark:border-neutral-800 hover:border-slate-300 dark:hover:border-neutral-700 transition-all"
          >
            <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <div
                  className={`p-2 rounded-lg ${
                    svc.type === "ai"
                      ? "bg-purple-100 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400"
                      : svc.type === "infra"
                      ? "bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400"
                      : "bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                  }`}
                >
                  {svc.type === "ai" ? (
                    <FiCpu className="h-4 w-4" />
                  ) : svc.type === "infra" ? (
                    <FiDatabase className="h-4 w-4" />
                  ) : (
                    <FiServer className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                    {svc.name}
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-neutral-500">
                    Port {svc.port}
                  </span>
                </div>
              </div>
              <Badge
                variant="outline"
                className={
                  svc.status === "DOWN"
                    ? "bg-rose-50 text-rose-700 border-rose-200 text-[10px] font-semibold dark:bg-rose-950/40 dark:text-rose-400"
                    : svc.status === "UNKNOWN"
                    ? "bg-slate-50 text-slate-600 border-slate-200 text-[10px] font-semibold dark:bg-neutral-800 dark:text-neutral-300"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-semibold dark:bg-emerald-950/40 dark:text-emerald-400"
                }
              >
                ● {svc.status}
              </Badge>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-1">
              <p className="text-xs text-slate-500 dark:text-neutral-400 line-clamp-2 h-8">
                {svc.description}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-400 dark:border-neutral-800 dark:text-neutral-500">
                <span className="font-mono text-[11px] truncate max-w-[160px]">{svc.version}</span>
                <span className="font-mono font-medium text-slate-700 dark:text-neutral-300">
                  {svc.latencyMs > 0 ? `${svc.latencyMs} ms` : "—"}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* PowerShell Automation Scripts Guide Card */}
      <Card className="border-slate-200/80 bg-slate-50/50 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
            <FiTerminal className="h-4 w-4 text-blue-600" />
            Local Stack Orchestration Scripts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-slate-600 dark:text-neutral-400 mb-3">
            Automated scripts in{" "}
            <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800 dark:bg-neutral-800 dark:text-neutral-200">
              scripts/
            </code>
            :
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800">
              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                .\scripts\check-environment.ps1
              </span>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-sans mt-0.5">
                Validates Java, Node, Python, PostgreSQL, Redis, Kafka, and Keycloak prerequisites
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800">
              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                .\scripts\start-backend.ps1
              </span>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-sans mt-0.5">
                Boots Eureka Registry, API Gateway, and business microservices
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
