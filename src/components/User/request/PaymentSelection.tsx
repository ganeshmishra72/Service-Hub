"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  FiArrowRight,
  FiLock,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiSmartphone,
  FiCreditCard,
  FiDollarSign,
  FiPackage,
  FiShield,
  FiAlertTriangle,
  FiRefreshCw,
} from "react-icons/fi";
import {
  MdOutlinePayment,
  MdAccountBalanceWallet,
} from "react-icons/md";
import { RiBankCard2Line } from "react-icons/ri";
import { FlowHeader } from "./FlowHeader";
import {
  useGatewayPublicConfig,
  useInitiatePayment,
  useConfirmPayment,
} from "@/hooks/PaymentHooks";
import toast from "react-hot-toast";

type PaymentMethod = "upi" | "card" | "wallet" | "cash";

interface UPIApp {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const UPI_APPS: UPIApp[] = [
  { id: "gpay", name: "Google Pay", icon: "🟢", color: "from-green-400 to-emerald-500" },
  { id: "phonepe", name: "PhonePe", icon: "🟣", color: "from-violet-500 to-purple-600" },
  { id: "paytm", name: "Paytm", icon: "🔵", color: "from-blue-400 to-sky-500" },
  { id: "bhim", name: "BHIM UPI", icon: "🟠", color: "from-orange-400 to-amber-500" },
  { id: "other", name: "Other UPI", icon: "🔗", color: "from-gray-400 to-slate-500" },
];

const WALLETS = [
  { id: "paytm-wallet", name: "Paytm Wallet", icon: "💙", balance: "₹1,240" },
  { id: "amazon-pay", name: "Amazon Pay", icon: "🟡", balance: "₹500" },
  { id: "mobikwik", name: "MobiKwik", icon: "🔵", balance: "₹0" },
];

declare global {
  interface Window {
    Razorpay?: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function PaymentSelectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingParam = searchParams.get("booking");
  const providerId = searchParams.get("provider") || "p1";
  const serviceId = searchParams.get("service") || "ac-service";
  const amount = parseInt(searchParams.get("amount") || "1029");

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("upi");
  const [selectedUPI, setSelectedUPI] = useState<string>("gpay");
  const [selectedWallet, setSelectedWallet] = useState<string>("paytm-wallet");
  const [upiId, setUpiId] = useState("");
  const [upiExpanded, setUpiExpanded] = useState(true);
  const [saveCard, setSaveCard] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [cardData, setCardData] = useState({ number: "", expiry: "", cvv: "", name: "" });

  const gatewayConfigQuery = useGatewayPublicConfig();
  const initiatePaymentMutation = useInitiatePayment();
  const confirmPaymentMutation = useConfirmPayment();

  const handlePay = async (simulateFailure = false) => {
    setProcessing(true);
    setPaymentError(null);
    const methodEnum = selectedMethod.toUpperCase() as "UPI" | "CARD" | "WALLET" | "CASH";
    const targetBookingId = bookingParam || "00000000-0000-0000-0000-000000000001";
    const publicKeyId = gatewayConfigQuery.data?.keyId || "rzp_test_servicehub_dev";

    try {
      const payment = await initiatePaymentMutation.mutateAsync({
        bookingId: targetBookingId,
        providerId: providerId.length === 36 ? providerId : undefined,
        amount,
        paymentMethod: methodEnum,
        idempotencyKey: `pay_${targetBookingId}_${Date.now()}`,
        serviceName: serviceId,
      });

      if (simulateFailure) {
        await confirmPaymentMutation.mutateAsync({
          id: payment.id,
          data: {
            transactionId: payment.transactionId || `TXN_FAIL_${Date.now()}`,
            status: "FAILED",
            failureReason: "Simulated test mode payment decline",
          },
        });
        setPaymentError("Payment declined in Test Mode. You can retry with any payment method.");
        toast.error("Payment failed (Test Mode)");
        return;
      }

      if (methodEnum !== "CASH") {
        // Only open Razorpay checkout popup when a real test/live key is configured (not fallback dev placeholder)
        const hasLiveOrDashboardTestKey = publicKeyId && !publicKeyId.includes("_dev");
        const scriptLoaded = hasLiveOrDashboardTestKey ? await loadRazorpayScript() : false;

        if (scriptLoaded && window.Razorpay && payment.gatewayOrderId) {
          const rzp = new window.Razorpay({
            key: publicKeyId,
            amount: amount * 100,
            currency: "INR",
            name: "Service HUB",
            description: `Payment for booking #${targetBookingId.slice(0, 8)}`,
            order_id: payment.gatewayOrderId.startsWith("order_") ? payment.gatewayOrderId : undefined,
            handler: async (resp: any) => {
              try {
                await confirmPaymentMutation.mutateAsync({
                  id: payment.id,
                  data: {
                    transactionId: resp.razorpay_payment_id || payment.transactionId,
                    status: "SUCCESS",
                    razorpayPaymentId: resp.razorpay_payment_id,
                    razorpayOrderId: resp.razorpay_order_id,
                    razorpaySignature: resp.razorpay_signature,
                    serviceName: serviceId,
                  },
                });
                router.push(
                  `/request/booking/success?booking=${targetBookingId}&payment=${payment.id}&provider=${providerId}&service=${serviceId}&amount=${amount}&method=${selectedMethod}`
                );
              } catch (err: any) {
                setPaymentError(err?.response?.data?.message || "Payment signature verification failed.");
                toast.error("Payment verification failed");
              } finally {
                setProcessing(false);
              }
            },
            modal: {
              ondismiss: () => setProcessing(false),
            },
            theme: { color: "#E3C56A" },
          });
          rzp.on("payment.failed", async (resp: any) => {
            const reason = resp?.error?.description || "Gateway payment failed";
            try {
              await confirmPaymentMutation.mutateAsync({
                id: payment.id,
                data: { status: "FAILED", failureReason: reason },
              });
            } catch {
              // ignore secondary logging failure
            }
            setPaymentError(reason);
            setProcessing(false);
          });
          rzp.open();
          return;
        }

        // Direct TEST MODE confirmation when using local sandbox without external Razorpay popup
        await confirmPaymentMutation.mutateAsync({
          id: payment.id,
          data: {
            transactionId: payment.transactionId || `TXN_${Date.now()}`,
            status: "SUCCESS",
            serviceName: serviceId,
          },
        });
      }

      toast.success("Payment verified & invoice generated!");
      router.push(
        `/request/booking/success?booking=${targetBookingId}&payment=${payment.id}&provider=${providerId}&service=${serviceId}&amount=${amount}&method=${selectedMethod}`
      );
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Payment could not be processed. Please try again.";
      setPaymentError(message);
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  };

  const paymentMethods = [
    {
      id: "upi" as PaymentMethod,
      label: "UPI",
      icon: <FiSmartphone size={20} />,
      iconColor: "text-green-600",
      bg: "bg-green-50",
      desc: "Pay instantly with any UPI app",
      popular: true,
    },
    {
      id: "card" as PaymentMethod,
      label: "Card",
      icon: <FiCreditCard size={20} />,
      iconColor: "text-blue-600",
      bg: "bg-blue-50",
      desc: "Credit or debit card",
      popular: false,
    },
    {
      id: "wallet" as PaymentMethod,
      label: "Wallet",
      icon: <MdAccountBalanceWallet size={20} />,
      iconColor: "text-violet-600",
      bg: "bg-violet-50",
      desc: "Paytm, Amazon Pay & more",
      popular: false,
    },
    {
      id: "cash" as PaymentMethod,
      label: "Cash",
      icon: <FiDollarSign size={20} />,
      iconColor: "text-amber-600",
      bg: "bg-amber-50",
      desc: "Pay after service is done",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 pb-40">
      <FlowHeader title="Payment" step={2} totalSteps={4} />

      {/* Amount Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4 bg-gradient-to-r from-[#B8860B] to-[#E3C56A] rounded-2xl p-5 text-white shadow-lg"
      >
        <p className="text-white/80 text-sm">Amount to Pay</p>
        <p className="text-4xl font-black mt-1">₹{amount.toLocaleString("en-IN")}</p>
        <div className="flex items-center gap-2 mt-3">
          <FiLock size={12} />
          <p className="text-white/80 text-xs">100% Secure Payment · SSL Encrypted</p>
        </div>
      </motion.div>

      {/* Sandbox mode notice & Payment Failure Alert */}
      <div className="mx-4 mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" role="note">
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold">
            Razorpay {gatewayConfigQuery.data?.mode === "live" ? "Live" : "Test Mode"} — Payment Service Active
          </p>
          <button
            type="button"
            onClick={() => handlePay(true)}
            disabled={processing}
            className="text-xs font-semibold text-rose-700 underline hover:text-rose-800 disabled:opacity-50"
          >
            Simulate Failure
          </button>
        </div>
        <p className="mt-1 text-emerald-700">
          Transactions are verified by backend HMAC signature checks, persisted with PDF invoices & Kafka events.
        </p>
      </div>

      {paymentError && (
        <div className="mx-4 mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          <div className="flex items-start gap-2.5">
            <FiAlertTriangle className="mt-0.5 shrink-0 text-rose-600" size={18} />
            <div className="flex-1">
              <p className="font-bold">Payment Failed</p>
              <p className="mt-0.5 text-xs text-rose-700">{paymentError}</p>
            </div>
            <button
              type="button"
              onClick={() => handlePay(false)}
              disabled={processing}
              className="flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
            >
              <FiRefreshCw size={12} />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Method Selector */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mx-4 mt-4 grid grid-cols-4 gap-2"
      >
        {paymentMethods.map((method, i) => (
          <motion.button
            key={method.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedMethod(method.id)}
            className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${
              selectedMethod === method.id
                ? "border-[#E3C56A] bg-[#FBF3DE] shadow-md"
                : "border-neutral-200 bg-white hover:border-neutral-300"
            }`}
          >
            {method.popular && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] bg-[#E3C56A] text-[#96730B] px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                Popular
              </span>
            )}
            <div className={`w-10 h-10 rounded-xl ${method.bg} flex items-center justify-center ${method.iconColor}`}>
              {method.icon}
            </div>
            <span className={`text-xs font-bold ${selectedMethod === method.id ? "text-[#96730B]" : "text-neutral-700"}`}>
              {method.label}
            </span>
            {selectedMethod === method.id && (
              <motion.div
                layoutId="check"
                className="absolute bottom-1.5 right-1.5 w-4 h-4 bg-[#E3C56A] rounded-full flex items-center justify-center"
              >
                <FiCheckCircle size={10} className="text-white" />
              </motion.div>
            )}
          </motion.button>
        ))}
      </motion.div>

      {/* Payment Method Detail Panel */}
      <AnimatePresence mode="wait">
        {/* UPI Panel */}
        {selectedMethod === "upi" && (
          <motion.div
            key="upi"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
          >
            {/* UPI Apps Grid */}
            <button
              onClick={() => setUpiExpanded(!upiExpanded)}
              className="w-full p-4 flex items-center justify-between hover:bg-neutral-50"
            >
              <div className="flex items-center gap-2">
                <FiSmartphone className="text-green-600" />
                <span className="font-bold text-neutral-900">Select UPI App</span>
              </div>
              {upiExpanded ? <FiChevronUp className="text-neutral-400" /> : <FiChevronDown className="text-neutral-400" />}
            </button>

            <AnimatePresence>
              {upiExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 grid grid-cols-5 gap-2">
                    {UPI_APPS.map((app, i) => (
                      <motion.button
                        key={app.id}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => setSelectedUPI(app.id)}
                        className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all ${
                          selectedUPI === app.id
                            ? "border-[#E3C56A] bg-[#FBF3DE]"
                            : "border-neutral-200 bg-neutral-50 hover:border-neutral-300"
                        }`}
                      >
                        <span className="text-2xl">{app.icon}</span>
                        <span className="text-[10px] font-semibold text-neutral-700 text-center leading-tight">{app.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* UPI ID Input */}
            <div className="px-4 pb-4 border-t border-neutral-100 pt-3">
              <p className="text-xs font-semibold text-neutral-500 mb-2">Or enter UPI ID</p>
              <div className="relative">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                  className="w-full border-2 border-neutral-200 rounded-xl px-4 py-3 text-sm focus:border-[#E3C56A] focus:outline-none transition-colors pr-20"
                />
                {upiId.length > 3 && (
                  <motion.button
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs bg-[#E3C56A] text-white px-3 py-1.5 rounded-lg font-bold"
                  >
                    Verify
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Card Panel */}
        {selectedMethod === "card" && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100"
          >
            <div className="p-4 border-b border-neutral-100 flex items-center gap-2">
              <RiBankCard2Line className="text-blue-500" size={20} />
              <span className="font-bold text-neutral-900">Card Details</span>
            </div>
            <div className="p-4 space-y-3">
              {/* Card Number */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">Card Number</label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardData.number}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 16);
                      setCardData({ ...cardData, number: val.replace(/(.{4})/g, "$1 ").trim() });
                    }}
                    placeholder="1234 5678 9012 3456"
                    className="w-full border-2 border-neutral-200 rounded-xl px-4 py-3 text-sm focus:border-[#E3C56A] focus:outline-none transition-colors"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                    <span className="text-base">💳</span>
                    <MdOutlinePayment className="text-neutral-400" size={16} />
                  </div>
                </div>
              </div>
              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">Name on Card</label>
                <input
                  type="text"
                  value={cardData.name}
                  onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full border-2 border-neutral-200 rounded-xl px-4 py-3 text-sm focus:border-[#E3C56A] focus:outline-none transition-colors"
                />
              </div>
              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">Expiry</label>
                  <input
                    type="text"
                    value={cardData.expiry}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, "").slice(0, 4);
                      if (val.length > 2) val = val.slice(0, 2) + "/" + val.slice(2);
                      setCardData({ ...cardData, expiry: val });
                    }}
                    placeholder="MM/YY"
                    className="w-full border-2 border-neutral-200 rounded-xl px-4 py-3 text-sm focus:border-[#E3C56A] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-500 mb-1.5 block">CVV</label>
                  <input
                    type="password"
                    value={cardData.cvv}
                    onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.slice(0, 3) })}
                    placeholder="•••"
                    className="w-full border-2 border-neutral-200 rounded-xl px-4 py-3 text-sm focus:border-[#E3C56A] focus:outline-none transition-colors"
                  />
                </div>
              </div>
              {/* Save card toggle */}
              <button
                onClick={() => setSaveCard(!saveCard)}
                className="flex items-center gap-3 w-full pt-2"
              >
                <div className={`w-10 h-6 rounded-full transition-all relative ${saveCard ? "bg-[#E3C56A]" : "bg-neutral-200"}`}>
                  <motion.div
                    layout
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                    animate={{ left: saveCard ? "calc(100% - 20px)" : "4px" }}
                  />
                </div>
                <span className="text-sm text-neutral-700 font-medium">Save card for future payments</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Wallet Panel */}
        {selectedMethod === "wallet" && (
          <motion.div
            key="wallet"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
          >
            <div className="p-4 border-b border-neutral-100 flex items-center gap-2">
              <MdAccountBalanceWallet className="text-violet-500" size={20} />
              <span className="font-bold text-neutral-900">Choose Wallet</span>
            </div>
            <div className="p-4 space-y-3">
              {WALLETS.map((wallet, i) => (
                <motion.button
                  key={wallet.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedWallet(wallet.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    selectedWallet === wallet.id
                      ? "border-[#E3C56A] bg-[#FBF3DE]"
                      : "border-neutral-200 hover:border-neutral-300"
                  }`}
                >
                  <span className="text-2xl">{wallet.icon}</span>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-neutral-900">{wallet.name}</p>
                    <p className="text-xs text-neutral-500">Balance: {wallet.balance}</p>
                  </div>
                  {selectedWallet === wallet.id && (
                    <FiCheckCircle className="text-[#B8860B]" size={20} />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Cash Panel */}
        {selectedMethod === "cash" && (
          <motion.div
            key="cash"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-neutral-100 p-6 text-center"
          >
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <FiPackage className="text-amber-500" size={28} />
            </div>
            <h3 className="font-bold text-neutral-900 text-lg mb-2">Pay After Service</h3>
            <p className="text-sm text-neutral-500 max-w-xs mx-auto">
              Pay in cash to the technician after the service is completed. You'll receive a digital receipt.
            </p>
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
              <p className="text-sm font-semibold text-amber-800 mb-1">Cash guidelines:</p>
              <ul className="text-xs text-amber-700 space-y-1">
                <li>• Keep exact change ready: ₹{amount.toLocaleString("en-IN")}</li>
                <li>• Pay only after work is complete & verified</li>
                <li>• Request digital receipt via SMS/email</li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secure Payment Badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mx-4 mt-4 flex items-center justify-center gap-4 text-xs text-neutral-400"
      >
        <div className="flex items-center gap-1.5">
          <FiLock size={12} />
          <span>256-bit SSL</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-neutral-300" />
        <div className="flex items-center gap-1.5">
          <FiShield className="text-neutral-400" size={12} />
          <span>RBI Compliant</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-neutral-300" />
        <span>PCI DSS Certified</span>
      </motion.div>

      {/* Sticky Pay Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 pb-8 z-50 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
        <div className="max-w-3xl mx-auto">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handlePay(false)}
            disabled={processing}
            className="w-full relative overflow-hidden group bg-gradient-to-r from-[#E3C56A] to-[#B8860B] text-white py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 disabled:opacity-80"
          >
            {processing ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
                Processing Payment...
              </>
            ) : (
              <>
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                <FiLock size={18} />
                Pay ₹{amount.toLocaleString("en-IN")} Securely
                <FiArrowRight size={18} />
              </>
            )}
          </motion.button>
          <p className="text-center text-xs text-neutral-400 mt-2">
            By paying you agree to our Terms & Service Policy
          </p>
        </div>
      </div>
    </div>
  );
}

export function PaymentSelection() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E3C56A]" /></div>}>
      <PaymentSelectionContent />
    </Suspense>
  );
}
