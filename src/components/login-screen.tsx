"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { OceanicEmblem, OceanicWordmark } from "@/components/brand-assets";

function FigmaUserIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="14" cy="8" r="7" stroke="#4A5568" strokeWidth="2" />
      <path
        d="M1 27C1 24.3478 2.36964 21.8043 4.80761 19.9289C7.24558 18.0536 10.5522 17 14 17C17.4478 17 20.7544 18.0536 23.1924 19.9289C25.6304 21.8043 27 24.3478 27 27"
        stroke="#4A5568"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FigmaLockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 26 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5 12H21C22.6569 12 24 13.3431 24 15V26C24 27.6569 22.6569 29 21 29H5C3.34315 29 2 27.6569 2 26V15C2 13.3431 3.34315 12 5 12Z"
        stroke="#4A5568"
        strokeWidth="2"
      />
      <path
        d="M7 12V7C7 5.4087 7.63214 3.88258 8.75736 2.75736C9.88258 1.63214 11.4087 1 13 1C14.5913 1 16.1174 1.63214 17.2426 2.75736C18.3679 3.88258 19 5.4087 19 7V12"
        stroke="#4A5568"
        strokeWidth="2"
      />
    </svg>
  );
}

function FigmaEyeIcon({
  hidden,
  className,
}: {
  hidden: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 11C11.3333 1.66667 20.6667 1.66667 30 11C20.6667 20.3333 11.3333 20.3333 2 11Z"
        stroke="#4A5568"
        strokeWidth="2"
      />
      <circle cx="16" cy="11" r="4" fill="#4A5568" />
      {hidden && (
        <line
          x1="4"
          y1="20"
          x2="28"
          y2="2"
          stroke="#4A5568"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function LoginScreen() {
  const router = useRouter();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId, password, rememberMe }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setErrorMessage(data.error ?? "Gagal masuk ke Panel Admin.");
        return;
      }

      try {
        sessionStorage.setItem("os_tab_active", "1");
      } catch {
        // Ignore storage restrictions and rely on server session cookie
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Tidak dapat terhubung");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-[#FFFFFF] relative overflow-x-hidden"
      style={
        {
          "--s": "min(calc(100vw / 1920), calc(100vh / 1200))",
        } as React.CSSProperties
      }
    >
      {/* DESKTOP PIXEL-EXACT FIGMA 1920x1200 PROPORTIONAL LAYOUT */}
      <div className="hidden lg:block w-screen h-screen relative overflow-hidden bg-[#FFFFFF]">
        {/* Left Blue Panel: x=0..971 (50.573%) */}
        <section
          aria-label="Identitas Oceanic Sails"
          className="absolute left-0 top-0 bottom-0 overflow-hidden"
          style={{
            width: "50.573%",
            background:
              "linear-gradient(149.04deg, #071B4D 0%, #0B3A9E 46.75%, #1B5BDB 85%)",
          }}
        >
          {/* Radial Glow Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0"
            style={{
              background:
                "radial-gradient(55% 55% at 50% 45%, rgba(76, 141, 255, 0.45) 0%, rgba(76, 141, 255, 0) 100%)",
            }}
          />

          {/* Batik Coral behind logo using exact uploaded blue PNG at opacity 0.1 */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-[9.33%] bottom-[11.27%] left-0 opacity-10"
            style={{ width: "93.82%" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ui/batik-login.png"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          {/* Centered Brand Stack inside visible 0..911px area (93.82% of 971px), aligned to exact Figma top=14.83% (178px) */}
          <div
            className="animate-fade-up relative z-10 h-full flex flex-col items-center justify-start text-center"
            style={{
              width: "93.82%",
              paddingTop: "calc(178 * var(--s))",
              paddingBottom: "calc(120 * var(--s))",
              paddingLeft: "calc(48 * var(--s))",
              paddingRight: "calc(48 * var(--s))",
              animationDelay: "40ms",
            }}
          >
            <OceanicEmblem size="calc(492 * var(--s))" white />

            <div style={{ marginTop: "calc(4 * var(--s))" }}>
              <OceanicWordmark
                width="calc(420 * var(--s))"
                height="calc(159 * var(--s))"
                white
              />
            </div>

            <p
              className="font-extrabold text-center text-[#E8C987]"
              style={{
                marginTop: "calc(28 * var(--s))",
                fontSize: "calc(20 * var(--s))",
                lineHeight: "calc(24 * var(--s))",
              }}
            >
              SISTEM MANAJEMEN PELABUHAN PERIKANAN
            </p>

            <p
              className="font-normal text-center text-[#C9D9FF]"
              style={{
                marginTop: "calc(13 * var(--s))",
                fontSize: "calc(18 * var(--s))",
                lineHeight: "calc(31 * var(--s))",
              }}
            >
              Pantau pelayaran, sinyal mercusuar apung, dan
              <br />
              laporan tangkapan dalam satu panel.
            </p>
          </div>
        </section>

        {/* Right White Panel: x=911..1920 (left: 47.448%, width: 52.552%) */}
        <section
          aria-label="Form Login Admin Pelabuhan"
          className="absolute top-0 bottom-0 right-0 bg-[#FFFFFF] flex items-start justify-center"
          style={{
            left: "47.448%",
            borderTopLeftRadius: "calc(44 * var(--s))",
            borderBottomLeftRadius: "calc(44 * var(--s))",
            paddingTop: "calc(178 * var(--s))",
            paddingBottom: "calc(120 * var(--s))",
            paddingLeft: "calc(48 * var(--s))",
            paddingRight: "calc(48 * var(--s))",
          }}
        >
          {/* Portrait Login Card: 580 x 834, radius 28, aligned to exact Figma top=14.83% (178px) */}
          <div
            className="animate-fade-up bg-[#FFFFFF] flex flex-col"
            style={{
              width: "calc(580 * var(--s))",
              minHeight: "calc(834 * var(--s))",
              borderRadius: "calc(28 * var(--s))",
              border: "1px solid rgba(0, 0, 0, 0.12)",
              boxShadow:
                "0px 4px 10px rgba(0, 0, 0, 0.10), inset 0px 1px 2px rgba(0, 0, 0, 0.06)",
              paddingLeft: "calc(56 * var(--s))",
              paddingRight: "calc(56 * var(--s))",
              paddingTop: "calc(69 * var(--s))",
              paddingBottom: "calc(51 * var(--s))",
              animationDelay: "110ms",
            }}
          >
            {/* Card Wordmark: 302 x 120 */}
            <div className="flex flex-col items-center">
              <OceanicWordmark
                width="calc(302 * var(--s))"
                height="calc(120 * var(--s))"
              />

              <p
                className="font-bold text-center text-[#DBAF00] uppercase"
                style={{
                  marginTop: "calc(38 * var(--s))",
                  fontSize: "calc(16 * var(--s))",
                  lineHeight: "calc(19 * var(--s))",
                }}
              >
                ADMIN PELABUHAN
              </p>
            </div>

            {/* Horizontal Divider */}
            <div
              className="w-full"
              style={{
                marginTop: "calc(27 * var(--s))",
                borderTop: "1px solid #E4E9F2",
              }}
            />

            {/* Greeting */}
            <p
              className="font-normal text-center text-[#6B7280]"
              style={{
                marginTop: "calc(18 * var(--s))",
                fontSize: "calc(16 * var(--s))",
                lineHeight: "calc(19 * var(--s))",
              }}
            >
              Selamat datang kembali di Panel Admin
            </p>

            {/* Form */}
            <form
              onSubmit={handleLogin}
              className="flex flex-col"
              style={{ marginTop: "calc(34 * var(--s))" }}
            >
              {/* ID Admin */}
              <label
                htmlFor="login-id-admin-desktop"
                className="block font-normal text-[#1A202C]"
                style={{
                  fontSize: "calc(17 * var(--s))",
                  lineHeight: "calc(21 * var(--s))",
                }}
              >
                ID Admin
              </label>
              <div
                className="relative w-full"
                style={{ marginTop: "calc(11 * var(--s))" }}
              >
                <span
                  className="absolute top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
                  style={{
                    left: "calc(18 * var(--s))",
                    width: "calc(24 * var(--s))",
                    height: "calc(24 * var(--s))",
                  }}
                >
                  <FigmaUserIcon className="w-full h-full" />
                </span>
                <input
                  id="login-id-admin-desktop"
                  name="adminId"
                  type="text"
                  autoComplete="username"
                  placeholder="Masukkan ID admin"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  className="w-full bg-[#FFFFFF] text-[#1A202C] placeholder:text-[#6B7280] focus:border-[#1A4B9B] focus:outline-none"
                  style={{
                    height: "calc(64 * var(--s))",
                    borderRadius: "calc(12 * var(--s))",
                    border: "1.5px solid #C7CEDB",
                    paddingLeft: "calc(56 * var(--s))",
                    paddingRight: "calc(18 * var(--s))",
                    fontSize: "calc(17 * var(--s))",
                    lineHeight: "calc(21 * var(--s))",
                  }}
                />
              </div>

              {/* Kata Sandi */}
              <label
                htmlFor="login-password-desktop"
                className="block font-normal text-[#1A202C]"
                style={{
                  marginTop: "calc(33 * var(--s))",
                  fontSize: "calc(17 * var(--s))",
                  lineHeight: "calc(21 * var(--s))",
                }}
              >
                Kata Sandi
              </label>
              <div
                className="relative w-full"
                style={{ marginTop: "calc(16 * var(--s))" }}
              >
                <span
                  className="absolute top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
                  style={{
                    left: "calc(19 * var(--s))",
                    width: "calc(21 * var(--s))",
                    height: "calc(26 * var(--s))",
                  }}
                >
                  <FigmaLockIcon className="w-full h-full" />
                </span>
                <input
                  id="login-password-desktop"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FFFFFF] text-[#1A202C] placeholder:text-[#6B7280] focus:border-[#1A4B9B] focus:outline-none"
                  style={{
                    height: "calc(64 * var(--s))",
                    borderRadius: "calc(12 * var(--s))",
                    border: "1.5px solid #C7CEDB",
                    paddingLeft: "calc(56 * var(--s))",
                    paddingRight: "calc(58 * var(--s))",
                    fontSize: "calc(17 * var(--s))",
                    lineHeight: "calc(21 * var(--s))",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute top-1/2 -translate-y-1/2 flex items-center justify-center"
                  style={{
                    right: "calc(22 * var(--s))",
                    width: "calc(26 * var(--s))",
                    height: "calc(20 * var(--s))",
                  }}
                >
                  <FigmaEyeIcon hidden={showPassword} className="w-full h-full" />
                </button>
              </div>

              {/* Ingat saya + Lupa kata sandi? */}
              <div
                className="flex items-center justify-between"
                style={{ marginTop: "calc(34 * var(--s))" }}
              >
                <label
                  className="inline-flex items-center font-normal text-[#4A5568] select-none"
                  style={{
                    gap: "calc(12 * var(--s))",
                    fontSize: "calc(15 * var(--s))",
                    lineHeight: "calc(18 * var(--s))",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#1A4B9B] bg-[#FFFFFF]"
                    style={{
                      width: "calc(20 * var(--s))",
                      height: "calc(20 * var(--s))",
                      borderRadius: "calc(4 * var(--s))",
                      border: "1.5px solid #6B7280",
                    }}
                  />
                  <span>Ingat saya</span>
                </label>

                <button
                  type="button"
                  onClick={() => setForgotNotice((v) => !v)}
                  className="font-bold text-[#0A6CFF] hover:underline text-right"
                  style={{
                    fontSize: "calc(15 * var(--s))",
                    lineHeight: "calc(18 * var(--s))",
                  }}
                >
                  Lupa kata sandi?
                </button>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA]"
                  style={{
                    marginTop: "calc(14 * var(--s))",
                    padding: "calc(10 * var(--s)) calc(14 * var(--s))",
                    borderRadius: "calc(10 * var(--s))",
                    fontSize: "calc(13 * var(--s))",
                  }}
                >
                  {errorMessage}
                </p>
              )}

              {forgotNotice && (
                <p
                  className="text-[#4A5568] bg-[#F8FAFC] border border-[#E4E9F2]"
                  style={{
                    marginTop: "calc(14 * var(--s))",
                    padding: "calc(10 * var(--s)) calc(14 * var(--s))",
                    borderRadius: "calc(10 * var(--s))",
                    fontSize: "calc(13 * var(--s))",
                  }}
                >
                  Silakan hubungi Super Admin pelabuhan untuk pemulihan kata
                  sandi.
                </p>
              )}

              {/* Masuk Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#1A4B9B] hover:bg-[#153D80] disabled:opacity-70 font-bold text-[#FFFFFF] text-center transition-colors"
                style={{
                  marginTop: "calc(42 * var(--s))",
                  height: "calc(68 * var(--s))",
                  borderRadius: "calc(14 * var(--s))",
                  fontSize: "calc(20 * var(--s))",
                  lineHeight: "calc(24 * var(--s))",
                }}
              >
                {submitting ? "Memverifikasi..." : "Masuk"}
              </button>
            </form>

            {/* Footer */}
            <p
              className="font-normal text-center text-[#6B7280]"
              style={{
                marginTop: "calc(27 * var(--s))",
                fontSize: "calc(15 * var(--s))",
                lineHeight: "calc(18 * var(--s))",
              }}
            >
              Kendala akses? Hubungi Super Admin
            </p>
          </div>
        </section>
      </div>

      {/* MOBILE / TABLET FALLBACK (< 1024px) */}
      <div className="lg:hidden min-h-screen flex flex-col bg-[#FFFFFF]">
        <section
          aria-label="Identitas Oceanic Sails Mobile"
          className="relative overflow-hidden px-6 py-10 flex flex-col items-center text-center"
          style={{
            background:
              "linear-gradient(149.04deg, #071B4D 0%, #0B3A9E 46.75%, #1B5BDB 85%)",
          }}
        >
          {/* Radial Glow Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0"
            style={{
              background:
                "radial-gradient(55% 55% at 50% 45%, rgba(76, 141, 255, 0.45) 0%, rgba(76, 141, 255, 0) 100%)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ui/batik-login.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-10"
          />
          <div className="relative z-10 flex flex-col items-center">
            <OceanicEmblem size={176} white />
            <OceanicWordmark width={210} height={80} white />
            <p className="mt-4 font-extrabold text-[15px] leading-[20px] text-[#E8C987]">
              SISTEM MANAJEMEN PELABUHAN PERIKANAN
            </p>
            <p className="mt-2 text-[13px] leading-[20px] text-[#C9D9FF] max-w-[300px]">
              Pantau pelayaran, sinyal mercusuar apung, dan laporan tangkapan
              dalam satu panel.
            </p>
          </div>
        </section>

        <section
          aria-label="Form Login Mobile"
          className="flex-1 flex items-center justify-center px-5 py-8 bg-[#FFFFFF]"
        >
          <div
            className="w-full max-w-[420px] rounded-[24px] bg-[#FFFFFF] px-7 py-8"
            style={{
              border: "1px solid rgba(0, 0, 0, 0.14)",
              boxShadow:
                "0px 4px 4px rgba(0, 0, 0, 0.25), inset 0px 4px 4px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div className="flex flex-col items-center">
              <OceanicWordmark width={186} height={74} />
              <p className="mt-3 text-[13px] font-bold text-[#DBAF00] uppercase">
                ADMIN PELABUHAN
              </p>
            </div>
            <div className="my-4 border-t border-[#E4E9F2]" />
            <p className="mb-5 text-center text-[13px] text-[#6B7280]">
              Selamat datang kembali di Panel Admin
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-id-admin-mobile"
                  className="block text-[14px] text-[#1A202C] mb-1.5"
                >
                  ID Admin
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none">
                    <FigmaUserIcon className="w-full h-full" />
                  </span>
                  <input
                    id="login-id-admin-mobile"
                    name="adminId"
                    type="text"
                    autoComplete="username"
                    placeholder="Masukkan ID admin"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    className="w-full h-[48px] pl-11 pr-3.5 rounded-[12px] border-[1.5px] border-[#C7CEDB] text-[14px] text-[#1A202C] placeholder:text-[#6B7280] focus:border-[#1A4B9B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password-mobile"
                  className="block text-[14px] text-[#1A202C] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[22px] pointer-events-none">
                    <FigmaLockIcon className="w-full h-full" />
                  </span>
                  <input
                    id="login-password-mobile"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-[48px] pl-11 pr-11 rounded-[12px] border-[1.5px] border-[#C7CEDB] text-[14px] text-[#1A202C] placeholder:text-[#6B7280] focus:border-[#1A4B9B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-4"
                  >
                    <FigmaEyeIcon hidden={showPassword} className="w-full h-full" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[13px] pt-1">
                <label className="inline-flex items-center gap-2 text-[#4A5568]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-[#1A4B9B]"
                  />
                  <span>Ingat saya</span>
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice((v) => !v)}
                  className="font-bold text-[#0A6CFF] hover:underline"
                >
                  Lupa kata sandi?
                </button>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="text-[12px] text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2"
                >
                  {errorMessage}
                </p>
              )}

              {forgotNotice && (
                <p className="text-[12px] text-[#4A5568] bg-[#F8FAFC] border border-[#E4E9F2] rounded-lg px-3 py-2">
                  Silakan hubungi Super Admin pelabuhan untuk pemulihan kata
                  sandi.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[50px] rounded-[12px] bg-[#1A4B9B] hover:bg-[#153D80] disabled:opacity-70 text-[#FFFFFF] text-[16px] font-bold transition-colors"
              >
                {submitting ? "Memverifikasi..." : "Masuk"}
              </button>
            </form>

            <p className="mt-5 text-center text-[13px] text-[#6B7280]">
              Kendala akses? Hubungi Super Admin
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
