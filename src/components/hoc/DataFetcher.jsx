import { useState, useEffect, useCallback } from "react";
import { PageLoader } from "@/components/PageLoader";

/**
 * Render prop — odpowiada za cykl życia zapytania (loading/error/data)
 * i przekazuje wynik do dzieci przez funkcję.
 *
 * @example
 * <DataFetcher fetchFn={() => coursesService.getAll()}>
 *   {({ data, refetch }) => (
 *     <ul>{data.map(c => <li key={c.id}>{c.title}</li>)}</ul>
 *   )}
 * </DataFetcher>
 */
export function DataFetcher({
	fetchFn,
	children,
	loadingFallback = <PageLoader />,
	errorFallback,
}) {
	const [state, setState] = useState({
		data: null,
		isLoading: true,
		error: null,
	});

	const load = useCallback(async () => {
		setState(s => ({ ...s, isLoading: true, error: null }));
		try {
			const result = await fetchFn();
			setState({ data: result?.data ?? result, isLoading: false, error: null });
		} catch (err) {
			setState({ data: null, isLoading: false, error: err });
		}
	}, [fetchFn]);

	useEffect(() => { load(); }, [load]);

	if (state.isLoading) return loadingFallback;

	if (state.error) {
		if (errorFallback) return errorFallback(state.error);
		return (
			<div className="text-center py-12 text-red-500">
				Błąd: {state.error.message ?? "Nie udało się pobrać danych"}
			</div>
		);
	}

	// Render prop — przekazuje dane i funkcję odświeżania do dzieci
	return children({ data: state.data, refetch: load });
}
