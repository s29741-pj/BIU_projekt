import { Component } from "react";

export class ErrorBoundary extends Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error) {
		return { hasError: true, error };
	}

	componentDidCatch(error, info) {
		console.error("[ErrorBoundary]", error, info.componentStack);
	}

	handleReset = () => {
		this.setState({ hasError: false, error: null });
		this.props.onReset?.();
	};

	render() {
		if (!this.state.hasError) {
			return this.props.children;
		}

		if (this.props.fallback) {
			return this.props.fallback;
		}

		return (
			<div className="flex flex-col items-center justify-center min-h-[400px] px-4 text-center">
				<div className="text-5xl mb-4">⚠️</div>
				<h2 className="text-xl font-semibold text-gray-900 mb-2">
					Coś poszło nie tak
				</h2>
				<p className="text-gray-500 text-sm mb-6 max-w-md">
					{this.state.error?.message || "Nieoczekiwany błąd aplikacji."}
				</p>
				<div className="flex gap-3">
					<button
						onClick={this.handleReset}
						className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
						Spróbuj ponownie
					</button>
					<button
						onClick={() => window.location.assign("/")}
						className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
						Strona główna
					</button>
				</div>
			</div>
		);
	}
}
