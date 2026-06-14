import { http, HttpResponse, delay } from "msw";
import { courses, getCourseById, getEnrolledCourses, getLibraryCourses } from "./data/courses";
import { getLessonsByCourseId } from "./data/lessons";

const BASE = "http://localhost:8081/api";

export const handlers = [
	// ─── Auth ────────────────────────────────────────────────────────────────
	http.post(`${BASE}/auth/login`, async ({ request }) => {
		await delay(400);
		const { email, password } = await request.json();

		if (!email || !password) {
			return HttpResponse.json(
				{ message: "Podaj e-mail i hasło" },
				{ status: 400 }
			);
		}

		return HttpResponse.json({
			accessToken: "mock-jwt-token-" + Date.now(),
			user: {
				id: 1,
				email,
				firstName: "Jan",
				lastName: "Kowalski",
				role: "student",
				avatar: "https://i.pravatar.cc/150?img=12",
			},
		});
	}),

	http.post(`${BASE}/auth/register`, async ({ request }) => {
		await delay(600);
		const body = await request.json();

		if (!body.email || !body.password) {
			return HttpResponse.json(
				{ message: "Wypełnij wszystkie pola" },
				{ status: 400 }
			);
		}

		return HttpResponse.json({ success: true });
	}),

	http.post(`${BASE}/auth/logout`, async () => {
		await delay(200);
		return HttpResponse.json({ success: true });
	}),

	http.get(`${BASE}/auth/me`, () => {
		const token = true; // w prawdziwej aplikacji walidujemy token z nagłówka
		if (!token) {
			return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
		}
		return HttpResponse.json({
			id: 1,
			email: "jan@example.com",
			firstName: "Jan",
			lastName: "Kowalski",
			role: "student",
			avatar: "https://i.pravatar.cc/150?img=12",
		});
	}),

	// ─── Kursy ───────────────────────────────────────────────────────────────
	http.get(`${BASE}/courses`, async ({ request }) => {
		await delay(300);
		const url = new URL(request.url);
		const enrolled = url.searchParams.get("enrolled");
		const category = url.searchParams.get("category");
		const level = url.searchParams.get("level");

		let result = enrolled === "true"
			? getEnrolledCourses()
			: enrolled === "false"
			? getLibraryCourses()
			: [...courses];

		if (category) result = result.filter(c => c.category === category);
		if (level) result = result.filter(c => c.level === level);

		return HttpResponse.json(result);
	}),

	http.get(`${BASE}/courses/:courseId`, async ({ params }) => {
		await delay(250);
		const course = getCourseById(params.courseId);

		if (!course) {
			return HttpResponse.json(
				{ message: "Kurs nie istnieje" },
				{ status: 404 }
			);
		}

		return HttpResponse.json(course);
	}),

	// ─── Lekcje ──────────────────────────────────────────────────────────────
	http.get(`${BASE}/courses/:courseId/lessons`, async ({ params }) => {
		await delay(300);
		const lessons = getLessonsByCourseId(params.courseId);
		return HttpResponse.json(lessons);
	}),

	http.post(
		`${BASE}/courses/:courseId/lessons/:lessonId/complete`,
		async ({ params }) => {
			await delay(200);
			return HttpResponse.json({
				courseId: Number(params.courseId),
				lessonId: Number(params.lessonId),
				completed: true,
			});
		}
	),

	// ─── Postęp kursu ────────────────────────────────────────────────────────
	http.get(`${BASE}/courses/:courseId/progress`, async ({ params }) => {
		await delay(200);
		const course = getCourseById(params.courseId);
		if (!course) return HttpResponse.json({ progress: 0 });

		return HttpResponse.json({ progress: course.progress ?? 0 });
	}),

	// ─── Użytkownicy (admin) ─────────────────────────────────────────────────
	http.get(`${BASE}/admin/users`, async () => {
		await delay(400);
		return HttpResponse.json([
			{ id: 1, name: "Jan Kowalski", email: "jan@example.com", role: "student", status: "active" },
			{ id: 2, name: "Anna Nowak", email: "anna@example.com", role: "instructor", status: "active" },
			{ id: 3, name: "Piotr Zieliński", email: "piotr@example.com", role: "admin", status: "active" },
			{ id: 4, name: "Maria Lewandowska", email: "maria@example.com", role: "student", status: "inactive" },
		]);
	}),

	http.post(`${BASE}/admin/users`, async ({ request }) => {
		await delay(400);
		const body = await request.json();
		return HttpResponse.json({ id: Date.now(), ...body }, { status: 201 });
	}),

	http.put(`${BASE}/admin/users/:userId`, async ({ request }) => {
		await delay(300);
		const body = await request.json();
		return HttpResponse.json(body);
	}),

	// ─── Support ─────────────────────────────────────────────────────────────
	http.post(`${BASE}/support/tickets`, async () => {
		await delay(500);
		return HttpResponse.json({ success: true, ticketId: Date.now() });
	}),

	http.post(`${BASE}/admin/support/:ticketId/respond`, async () => {
		await delay(400);
		return HttpResponse.json({ success: true });
	}),
];
