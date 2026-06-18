# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


# 📚 LearnOw - Konspekt Aplikacji

## 📋 Spis Treści
1. [Przegląd Ogólny](#przegląd-ogólny)
2. [Architektura](#architektura)
3. [Autoryzacja i Uwierzytelnianie](#autoryzacja-i-uwierzytelnianie)
4. [Struktura Routingu](#struktura-routingu)
5. [Główne Moduły](#główne-moduły)
6. [Przepływ Danych](#przepływ-danych)
7. [Role Użytkowników](#role-użytkowników)
8. [Kluczowe Funkcjonalności](#kluczowe-funkcjonalności)

---

## 🎯 Przegląd Ogólny

**LearnOw** to platforma edukacyjna zbudowana w React, umożliwiająca:
- 📖 Tworzenie i edycję kursów
- 👥 Zarządzanie użytkownikami w różnych rolach
- 🎓 Śledzenie postępu w kursach
- 🎮 Gamifikację (system punktów, odznaki)
- ✅ Quizy i zadania
- 💬 Komentarze i dyskusję
- 📊 Analitykę dla administratorów

---

## 🏗️ Architektura

### Stack Technologiczny
```
Frontend: React 19.1 + Vite
Routing: React Router DOM 7.9
Styling: Tailwind CSS 4.1 + shadcn/ui
API: Axios + React Query
State: React Context API
Testowanie: Vitest + React Testing Library
Mockowanie: Mock Service Worker (MSW)
```

### Struktura Folderów
```
src/
├── components/        # Komponenty reutilizowalne
│   ├── auth/         # Komponenty autentykacji
│   ├── elements/     # Elementy UI (karty, quizy, itp.)
│   ├── hoc/          # Higher Order Components
│   ├── layouts/      # Layouty (Public, Auth)
│   ├── portal/       # Portale (dialogi, tooltips)
│   └── ui/           # Komponenty UI (button, input, itp.)
├── pages/            # Strony aplikacji
├── api/              # Integracja z backendem
├── context/          # React Context (autentykacja)
├── hooks/            # Niestandardowe hooki
├── utils/            # Funkcje pomocnicze
├── mocks/            # MSW handlers do testowania
└── styles/           # Style SCSS
```

---

## 🔐 Autoryzacja i Uwierzytelnianie

### AuthContext
- Zarządza stanem zalogowania użytkownika
- Przechowuje dane użytkownika (email, rola, imię, nazwisko)
- Obsługuje token JWT

### Przepływ Logowania
1. Użytkownik wpisuje email i hasło
2. `authService.login()` wysyła żądanie do API
3. Backend zwraca token + dane użytkownika
4. Token jest przechowywany (localStorage)
5. Context aktualizuje stan autentykacji
6. Użytkownik jest przekierowywany na dashboard

### Ochrona tras
- `ProtectedRoute` - wymagana autentykacja
- `PublicRoute` - dostępne bez logowania
- `RoleRoute` - dostęp na podstawie roli użytkownika

---

## 🛣️ Struktura Routingu

### Publiczne Trasy (bez logowania)
```
/               → Strona główna
/login          → Logowanie
/register       → Rejestracja
```

### Chronione Trasy - Student
```
/dashboard      → Kokpit (postępy, gry)
/library        → Biblioteka kursów
/course/:id/watch → Odtwarzacz kursu
```

### Chronione Trasy - Admin/Instruktor
```
/admin          → Panel administratora (stats, użytkownicy)
/author         → Panel autora (moje kursy)
/author/courses/:id/edit → Edytor kursu
/author/courses/new      → Tworzenie kursu
```

### Chronione Trasy - Wspólne
```
/profile        → Profil użytkownika
/settings       → Ustawienia
/support        → Kontakt wsparcia
```

---

## 📦 Główne Moduły

### 1. Moduł Autentykacji (`context/` + `api/authService`)
**Usługi:**
- `login()` - Logowanie
- `register()` - Rejestracja
- `logout()` - Wylogowanie
- `getCurrentUser()` - Pobranie danych bieżącego użytkownika
- `changePassword()` - Zmiana hasła
- `forgotPassword()` / `resetPassword()` - Reset hasła

### 2. Moduł Kursów (`pages/`, `api/coursesService`)
**Usługi:**
- `getAll()` - Lista wszystkich kursów
- `getEnrolled()` - Kursy, na które się zapisałem
- `getLibrary()` - Publiczna biblioteka kursów
- `getMine()` - Moje kursy (instruktor/admin)
- `create()` - Tworzenie kursu
- `update()` - Edycja kursu
- `enroll()` - Zapisanie się na kurs
- `approve()` / `reject()` - Zatwierdzanie kursów (admin)

### 3. Moduł Lekcji (`api/lessonsService`)
**Usługi:**
- `getByCourse()` - Lekcje w kursie
- `create()` / `update()` / `delete()` - Zarządzanie lekcjami
- `markComplete()` - Oznaczenie lekcji jako ukończonej
- `reorder()` - Zmiana kolejności lekcji

### 4. Moduł Zadań (`api/assignmentsService`)
**Usługi:**
- `submit()` - Wysłanie zadania
- `review()` - Ocena zadania
- `getFile()` - Pobieranie pliku zadania

### 5. Moduł Komentarzy (`api/commentsService`)
**Usługi:**
- `getByLesson()` - Komentarze do lekcji
- `create()` - Dodanie komentarza
- `toggleLike()` - Polubienie komentarza
- `proposeNote()` / `approveNote()` - Zatwierdzanie notek

### 6. Moduł Postępu (`api/progressService`)
**Usługi:**
- `getCourseProgress()` - Postęp w kursie
- `submitQuizResult()` - Wynik quizu

### 7. Moduł Gamifikacji
- System punktów za ukończone lekcje
- System odznak za osiągnięcia
- Poziom użytkownika
- Ranking (TBD)

---

## 🔄 Przepływ Danych

### 1. Client-Server Communication
```
React Component
    ↓
API Service (Axios)
    ↓
Mock Service Worker (MSW) / Backend API
    ↓
Response → React Query Cache
    ↓
Component State Update → Re-render
```

### 2. State Management
```
React Context (AuthContext)
    ↓ Dla danych użytkownika
    
React Query (@tanstack/react-query)
    ↓ Dla danych z API (kursy, lekcje, itp.)
    
Component State (useState)
    ↓ Dla lokalnego UI state
```

### 3. Error Handling
- `ErrorBoundary` - Pękanie komponentów
- Sonner - Notyfikacje (toast)
- Fallback UI przy błędach

---

## 👥 Role Użytkowników

### 1. **Student**
- Dostęp do publicznej biblioteki kursów
- Zapisywanie się na kursy
- Śledzenie postępu
- Wysyłanie zadań
- Uczestnictwo w quizach
- Komentowanie lekcji
- Gamifikacja (punkty, odznaki)

### 2. **Instruktor (Author)**
- Tworzenie i edycja własnych kursów
- Dodawanie lekcji z kodem (Monaco Editor)
- Tworzenie quizów i zadań
- Przesyłanie kursu do zatwierdzenia
- Przeglądanie odzieży od studentów
- Ocenianie zadań

### 3. **Admin**
- Zarządzanie wszystkimi kursami (zatwierdzanie/odrzucanie)
- Zarządzanie użytkownikami
- Podgląd analityki
- Statystyki platform (liczba kursów, studentów, itp.)

---

## ✨ Kluczowe Funkcjonalności

### 📖 **Edytor Kursów** (`CourseEditor`)
- WYSIWYG edytor kursu
- Monaco Editor do kodu
- Zarządzanie lekcjami (drag & drop)
- Dodawanie quizów i zadań
- Preview kursu

### 🎬 **Odtwarzacz Kursu** (`CoursePlayerPage`)
- Wyświetlanie lekcji
- Śledzenie postępu
- Quiz po lekcji
- Sekcja komentarzy
- Przycisk do wysłania zadania

### 📊 **Panel Administratora** (`AdminPanel`)
- Analityka: liczba kursów, studentów
- Zarządzanie użytkownikami
- Statystyki платформы
- Wykresy (Recharts)

### 🎮 **Gamifikacja** (`GamificationPanel`)
- Wyświetlanie punktów
- Poziom użytkownika
- Osiągnięcia
- Ranking (TBD)

### 🔎 **Filtrowanie i Wyszukiwanie** (`FilterBar`)
- Wyszukiwanie kursów po nazwie
- Filtrowanie po kategorii
- Sortowanie (najnowsze, popularność, itp.)

### 📱 **Responsywny Design**
- Tailwind CSS breakpoints
- Mobile-first approach
- Testowanie na różnych rozdzielczościach

---

## 🔗 Komponenty Wspólne

### Layouts
- `PublicLayout` - Nagłówek publiczny + treść + stopka
- `AuthLayout` - Nawigacja + treść

### Komponenty UI
- Button, Input, Card, Badge, Dialog
- Z biblioteki shadcn/ui

### HOC (Higher Order Components)
- `withRole()` - Ochrona na podstawie roli
- `DataFetcher()` - Ładowanie danych

### Custom Hooks
- `useAuthContext()` - Dostęp do kontekstu auth
- `useCountdown()` - Licznik do quizu
- `useCourseProgress()` - Postęp kursu
- `useDebounce()` - Debouncing dla wyszukiwania
- `useGamificationStats()` - Statystyka gamifikacji
- `useLocalStorage()` - Przechowywanie w localStorage
- `useMediaQuery()` - Responsywne media queries

---

## 🧪 Testowanie

### Konfiguracja
- **Framework:** Vitest
- **Biblioteka:** React Testing Library
- **Mockowanie:** Mock Service Worker (MSW)

### Testy
- `Login.test.jsx` - Testowanie logowania
- `GamificationPanel.test.jsx` - Testowanie gamifikacji
- `useCountdown.test.js` - Testowanie hooka
- `useGamificationStats.test.js` - Testowanie statystyk

### Storybook
- Katalog komponenty
- Dokumentacja komponenty
- Wizualna regresja (Chromatic)

---

## 🚀 Uruchamianie Aplikacji

### Polecenia
```bash
# Instalacja zależności
npm install

# Uruchomienie dev serwera
npm run dev

# Build produkcyjny
npm run build

# Testy
npm run test          # Watch mode
npm run test:run      # Jednorazowe uruchomienie

# Storybook
npm run storybook

# Linting
npm run lint
```

### URL
- Dev: `http://localhost:5173`
- Storybook: `http://localhost:6006`

---

## 📝 Notatki

### Bezpieczeństwo
- JWT tokens przechowywane w localStorage
- HttpOnly cookies (TBD dla produkcji)
- CORS headers skonfigurowane

### Performance
- Lazy loading stron (React.lazy)
- Code splitting na trasat
- React Query caching
- Debouncing dla wyszukiwania

### Dostępność
- Semantic HTML
- ARIA labels
- Keyboard navigation
- Contrast ratios (AA)

### Uwagi Kod
- ES modules
- Path aliases (`@/`) dla importów
- Error boundaries dla resiliencji
- Suspense dla async komponenty

---

## 🔮 Możliwe Rozszerzenia

- [ ] System notyfikacji w czasie rzeczywistym (WebSocket)
- [ ] Międzyśćwiczeniowe (live coding)
- [ ] AI asystent (ChatGPT integration)
- [ ] Eksport kursu (PDF, EPUB)
- [ ] Mobile app (React Native)
- [ ] Certyfikaty
- [ ] Integracja z Payment Gateway
- [ ] Analytics zaawansowana
- [ ] Drukowanie postępu

---

## 📚 Zmienne Środowiskowe

Patrz `env.example`:
```bash
VITE_API_URL=http://localhost:3001/api
VITE_MOCK_API=true  # Używa MSW zamiast real API
```

---

## 🎓 Podsumowanie

LearnOw to nowoczesna platforma edukacyjna z:
- ✅ Rolami użytkowników (student, instruktor, admin)
- ✅ Pełnym cyklem życia kursu (tworzenie → publikacja → uczenie)
- ✅ Zaawansowanym edytorem kodu (Monaco Editor)
- ✅ Systemem gamifikacji
- ✅ Responsywnym designem
- ✅ Gotowością do testowania i rozwijania

Idealna do nauki programowania z elementami interaktywności i motywacji! 🚀
