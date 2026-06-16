import { Tooltip } from "@/components/portal/Tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default {
	title: "Portal/Tooltip",
	component: Tooltip,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component: "Tooltip renderowany przez React Portal — nie jest blokowany przez overflow:hidden elementów nadrzędnych.",
			},
		},
	},
};

export const NadPrzyciskiem = {
	name: "Nad przyciskiem",
	render: () => (
		<Tooltip content="Kliknij żeby zapisać zmiany">
			<Button>Zapisz</Button>
		</Tooltip>
	),
};

export const NadOdznaka = {
	name: "Nad odznaką",
	render: () => (
		<div className="flex gap-3">
			<Tooltip content="Ukończ pierwszą lekcję">
				<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 cursor-default">
					<span>🎯</span>
					<span className="text-xs font-medium text-blue-700">Pierwszy krok</span>
				</div>
			</Tooltip>
			<Tooltip content="Zablokowane: Ukończ 10 lekcji">
				<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 opacity-40 cursor-default">
					<span className="grayscale">📚</span>
					<span className="text-xs font-medium text-gray-500">Czytelnik</span>
				</div>
			</Tooltip>
		</div>
	),
};

export const KrotkyDelay = {
	name: "Krótki delay (100ms)",
	render: () => (
		<Tooltip content="Pojawia się szybko" delay={100}>
			<Badge>Najedź na mnie</Badge>
		</Tooltip>
	),
};
