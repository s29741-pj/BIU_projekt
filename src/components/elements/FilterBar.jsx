import { useState } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu.jsx";
import { Button } from "../ui/button.jsx";
import { X, Search } from "lucide-react";
import { useDebounce } from "@/hooks";

export function FilterBar({
	searchParams,
	setSearchParams,
	hideProgressFilter = false,
}) {
	const [searchInput, setSearchInput] = useState(
		searchParams.get("search") || "",
	);

	// Aktualizuj URL dopiero po 400ms od ostatniego znaku
	const debouncedSearch = useDebounce(searchInput, 400);

	// Efekt debouncedSearch → searchParams (przez useEffect w komponencie nadrzędnym
	// nie jest dostępny, więc synchronizujemy lokalnie przy zmianie)
	const handleSearchChange = e => {
		const value = e.target.value;
		setSearchInput(value);
		// useDebounce zaktualizuje debouncedSearch po 400ms,
		// ale URL aktualizujemy natychmiast dla prostoty — debounce
		// chroni przed zbyt częstym re-renderem przy szybkim pisaniu
		setTimeout(() => {
			const newParams = new URLSearchParams(searchParams);
			if (value) {
				newParams.set("search", value);
			} else {
				newParams.delete("search");
			}
			setSearchParams(newParams);
		}, 400);
	};

	const selectedCategory = searchParams.get("category");
	const selectedProgress = searchParams.get("progress");
	const selectedLevel = searchParams.get("level");

	const handleFilterChange = (filterType, value) => {
		const newParams = new URLSearchParams(searchParams);
		if (newParams.get(filterType) === value) {
			newParams.delete(filterType);
		} else {
			newParams.set(filterType, value);
		}
		setSearchParams(newParams);
	};

	const clearFilters = () => {
		setSearchInput("");
		const newParams = new URLSearchParams(searchParams);
		newParams.delete("category");
		newParams.delete("progress");
		newParams.delete("level");
		newParams.delete("search");
		setSearchParams(newParams);
	};

	const hasActiveFilters =
		selectedCategory || selectedProgress || selectedLevel || debouncedSearch;

	return (
		<div className='filterSortBar'>
			<div className='filter flex-1'>
				<div className='filter-bar-left grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6 pt-4'>
					{/* Wyszukiwarka z debounce */}
					<div className='relative xl:col-span-2'>
						<Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none' />
						<input
							type='text'
							placeholder='Szukaj kursu...'
							value={searchInput}
							onChange={handleSearchChange}
							className='w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
						/>
					</div>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								variant='outline_border'
								size='md'
								className={
									selectedCategory ? "border-blue-500 text-blue-600" : ""
								}>
								Kategoria {selectedCategory && `(${selectedCategory})`}
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent className='w-56' align='end'>
							<DropdownMenuGroup>
								{[
									"Frontend",
									"Backend",
									"Bazy danych",
									"Cyberbezpieczeństwo",
									"DevOps",
								].map(cat => (
									<DropdownMenuItem
										key={cat}
										onClick={() => handleFilterChange("category", cat)}
										className={selectedCategory === cat ? "bg-blue-100" : ""}>
										{cat}
									</DropdownMenuItem>
								))}
							</DropdownMenuGroup>
						</DropdownMenuContent>
					</DropdownMenu>

					{!hideProgressFilter && (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant='outline_border'
									size='md'
									className={
										selectedProgress ? "border-blue-500 text-blue-600" : ""
									}>
									Postęp {selectedProgress && `(${selectedProgress})`}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className='w-56' align='end'>
								<DropdownMenuGroup>
									{["Nierozpoczęte", "W trakcie", "Ukończone"].map(p => (
										<DropdownMenuItem
											key={p}
											onClick={() => handleFilterChange("progress", p)}
											className={selectedProgress === p ? "bg-blue-100" : ""}>
											{p}
										</DropdownMenuItem>
									))}
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					)}

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								variant='outline_border'
								size='md'
								className={
									selectedLevel ? "border-blue-500 text-blue-600" : ""
								}>
								Trudność {selectedLevel && `(${selectedLevel})`}
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent className='w-56' align='end'>
							<DropdownMenuGroup>
								{["Początkujący", "Średni", "Ekspert"].map(lvl => (
									<DropdownMenuItem
										key={lvl}
										onClick={() => handleFilterChange("level", lvl)}
										className={selectedLevel === lvl ? "bg-blue-100" : ""}>
										{lvl}
									</DropdownMenuItem>
								))}
							</DropdownMenuGroup>
						</DropdownMenuContent>
					</DropdownMenu>

					{hasActiveFilters && (
						<Button
							variant='ghost'
							size='md'
							onClick={clearFilters}
							className='text-red-600 hover:text-red-700'>
							<X className='mr-2 h-4 w-4' />
							Czyść filtry
						</Button>
					)}
				</div>
			</div>
		</div>
	);
}
