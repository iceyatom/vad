import LoginForm from "./components/LoginForm";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <nav className="flex items-center justify-between border-b border-white/[0.06] px-8 py-4">
        <span className="text-sm font-semibold tracking-widest text-white uppercase">
          VAD
        </span>
        <a
          href="#login"
          className="text-sm text-zinc-400 transition hover:text-white"
        >
          Sign in
        </a>
      </nav>

      <section className="flex flex-1 flex-col items-center justify-center px-8 py-24 text-center">
        <p className="mb-4 text-xs font-medium tracking-widest text-zinc-500 uppercase">
          Vercel · AWS · Docker
        </p>
        <h1 className="max-w-2xl text-5xl font-bold tracking-tight text-white sm:text-6xl">
          Your infrastructure,{" "}
          <span className="text-zinc-400">one dashboard.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-zinc-500">
          Manage deployments, cloud resources, and containers from a single
          unified interface.
        </p>
        <div className="mt-10 flex gap-4">
          <a
            href="#login"
            className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
          >
            Get started
          </a>
          <a
            href="#features"
            className="rounded-lg border border-white/10 px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/20 hover:text-white"
          >
            Learn more
          </a>
        </div>
      </section>

      <section id="login" className="flex justify-center px-8 pb-24">
        <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8">
          <h2 className="mb-1 text-xl font-semibold text-white">Sign in</h2>
          <p className="mb-6 text-sm text-zinc-500">
            Access your dashboard to manage deployments.
          </p>
          <LoginForm />
        </div>
      </section>
    </div>
  );
}
