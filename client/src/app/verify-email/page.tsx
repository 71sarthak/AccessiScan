"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Link from "next/link";

function VerifyEmailContent() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email...");
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setStatus("error");
        setMessage("No verification token provided.");
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/api/auth/verify-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();

        if (res.ok) {
          setStatus("success");
          setMessage("Email verified successfully. You can now log in.");
        } else {
          setStatus("error");
          setMessage(data.error || "Failed to verify email.");
        }
      } catch (err) {
        setStatus("error");
        setMessage("An error occurred during verification.");
      }
    };

    verifyToken();
  }, [searchParams]);

  return (
    <div className="max-w-md w-full bg-[#121214] border border-zinc-800 rounded-2xl p-8 text-center shadow-2xl">
      {status === "loading" && (
        <div className="flex flex-col items-center">
          <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-6" />
          <h2 className="text-2xl font-bold mb-2">Verifying...</h2>
          <p className="text-zinc-400">{message}</p>
        </div>
      )}

      {status === "success" && (
        <div className="flex flex-col items-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mb-6" />
          <h2 className="text-2xl font-bold mb-2">Success!</h2>
          <p className="text-zinc-400 mb-8">{message}</p>
          <Link 
            href="/"
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg transition-colors w-full"
          >
            Return to Home
          </Link>
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center">
          <XCircle className="w-16 h-16 text-red-500 mb-6" />
          <h2 className="text-2xl font-bold mb-2">Verification Failed</h2>
          <p className="text-zinc-400 mb-8">{message}</p>
          <Link 
            href="/"
            className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-8 rounded-lg transition-colors w-full"
          >
            Return to Home
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-4">
      <Suspense fallback={<Loader2 className="w-16 h-16 text-purple-500 animate-spin" />}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
