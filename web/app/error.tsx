"use client";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-surface p-8 shadow-xl sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
          Error
        </p>

        <h1 className="mt-4 text-4xl font-bold text-foreground sm:text-5xl">
          Algo deu errado nesta pagina
        </h1>

        <p className="mt-4 text-base text-muted sm:text-lg">
          Tente novamente agora. Se o problema continuar, volte mais tarde.
        </p>

        {error.message ? (
          <p className="mt-4 rounded-2xl bg-surface-muted px-4 py-3 text-sm text-muted">
            {error.message}
          </p>
        ) : null}

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    </div>
  );
}