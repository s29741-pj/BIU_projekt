import { CourseCard } from "@/components/elements/CourseCard";

export default {
	title: "Elements/CourseCard",
	component: CourseCard,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component: "Karta kursu używana w Dashboard i Bibliotece. Obsługuje różne stany: nowy, w trakcie, ukończony.",
			},
		},
	},
	argTypes: {
		progress: { control: { type: "range", min: 0, max: 100 } },
		price: { control: "number" },
		level: {
			control: "select",
			options: ["Początkujący", "Średni", "Ekspert"],
		},
	},
};

const baseCourse = {
	id: 1,
	title: "Kompletny kurs JavaScript od podstaw do zaawansowanych",
	description: "Naucz się JavaScript od zera. Obejmuje ES6+, asynchroniczność i wiele więcej.",
	thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800&h=450&fit=crop",
	instructor: "Jan Kowalski",
	instructorAvatar: "https://i.pravatar.cc/150?img=12",
	duration: 720,
	studentsCount: 15420,
	rating: 4.8,
	reviewsCount: 3241,
	price: 199,
	level: "Średni",
	category: "Frontend",
	lessonsCount: 156,
};

export const Nowy = {
	args: {
		...baseCourse,
		isEnrolled: true,
		progress: 0,
	},
};

export const WTrakcie = {
	args: {
		...baseCourse,
		isEnrolled: true,
		progress: 45,
	},
};

export const Ukończony = {
	args: {
		...baseCourse,
		isEnrolled: true,
		progress: 100,
	},
};

export const Darmowy = {
	args: {
		...baseCourse,
		price: 0,
		isEnrolled: false,
		progress: 0,
	},
};

export const BezThumbnail = {
	args: {
		...baseCourse,
		thumbnail: null,
		isEnrolled: true,
		progress: 30,
	},
};

export const Poczatkujacy = {
	args: {
		...baseCourse,
		level: "Początkujący",
		price: 0,
		isEnrolled: false,
		progress: 0,
	},
};
