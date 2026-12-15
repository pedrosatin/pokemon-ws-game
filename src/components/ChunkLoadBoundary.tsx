import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  fallbackTitle?: string;
};

type State = {
  error: Error | null;
};

export class ChunkLoadBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("chunk/render failure", error, info.componentStack);
  }

  private retry = () => {
    this.setState({ error: null });
  };

  private reload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    const title = this.props.fallbackTitle ?? "Não foi possível carregar a partida";
    return (
      <section
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
        role="alert"
      >
        <p className="text-sm font-semibold text-slate-200">{title}</p>
        <p className="mt-1 text-sm text-slate-400">
          A conexão falhou ou o app foi atualizado. Tente de novo ou recarregue a página.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={this.retry}
            className="min-h-12 rounded-xl bg-amber-400 px-4 text-base font-semibold text-slate-950"
          >
            Tentar de novo
          </button>
          <button
            type="button"
            onClick={this.reload}
            className="min-h-12 rounded-xl border border-slate-600 px-4 text-base font-semibold"
          >
            Recarregar
          </button>
        </div>
      </section>
    );
  }
}
