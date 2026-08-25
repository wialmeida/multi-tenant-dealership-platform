import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      >
        <source src="/fundodelogin-boomerang.mp4" type="video/mp4" />
      </video>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "rgba(10,10,12,.55)" }} />

      <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl shadow-lg md:grid-cols-[42%_1fr]">
        <div
          className="relative hidden flex-col overflow-hidden p-8 md:flex"
          style={{ background: "linear-gradient(155deg, rgba(158,15,25,.8) 0%, rgba(14,14,16,.9) 65%)", minHeight: 400 }}
        >
          {/* Checkered-flag texture — racing motif tying back to the WAP Motors mark */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[-20%] bottom-[-15%] h-[60%]"
            style={{
              backgroundImage: "repeating-conic-gradient(#fff 0% 25%, transparent 0% 50%)",
              backgroundSize: "20px 20px",
              opacity: 0.16,
              transform: "rotate(-7deg)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[75%]"
            style={{ background: "linear-gradient(to top, var(--ink) 25%, rgba(14,14,16,.85) 60%, transparent 100%)" }}
          />

          <div className="relative flex flex-1 items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/wap-motors-logo.png" alt="WAP Motors" className="h-24 w-auto drop-shadow-sm" />
          </div>

          <div className="relative">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white [text-shadow:0_1px_6px_rgba(0,0,0,.6)]">
              No meio da correria...
            </p>
            <h1
              className="mt-2 font-display text-3xl font-extrabold leading-[1.1]"
              style={{ color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,.7), 0 4px 18px rgba(0,0,0,.5)" }}
            >
              Quem controla,
              <br />
              vende mais.
            </h1>
          </div>
        </div>

        <div className="flex flex-col justify-center bg-white p-8 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-text-strong">Entrar</h2>
          <p className="mt-1 text-sm text-text-muted">Acesse o painel de vendas da sua revenda.</p>

          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
