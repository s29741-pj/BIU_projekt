# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


# 📚 Konspekt Bazy Danych - LearNow Server

## 📋 Przegląd ogólny

**LearNow** to platforma edukacyjna zbudowana na **Express.js** z bazą danych **SQLite** (node:sqlite). System zarządza kursami, użytkownikami, lekcjami i postępem w nauce.

---

## 🏗️ Architektura

```
┌─────────────────────────────────────────┐
│      Express API (routes)               │
├─────────────────────────────────────────┤
│  Middleware (autentykacja, CORS)        │
├─────────────────────────────────────────┤
│      SQLite Database (learnnow.db)      │
└─────────────────────────────────────────┘
```

---

## 📊 Schemat Bazy Danych

### 1️⃣ **Tabela: `users`** 👥
Przechowuje dane użytkowników platformy.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **email** | TEXT (UNIQUE) | Email (login) |
| **password_hash** | TEXT | Hasło zahaszowane (bcrypt) |
| **first_name** | TEXT | Imię |
| **last_name** | TEXT | Nazwisko |
| **role** | TEXT | `student` / `instructor` / `admin` |
| **avatar** | TEXT | URL do avatara |
| **created_at** | TEXT | Data rejestracji |

**Rola:**
- `student` — uczestnik kursu
- `instructor` — prowadzący kurs
- `admin` — administrator platformy

---

### 2️⃣ **Tabela: `refresh_tokens`** 🔐
Zarządza tokenami odświeżającymi do autoryzacji JWT.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **user_id** | INTEGER (FK) | Odniesienie do `users` |
| **token** | TEXT (UNIQUE) | Token JWT |
| **expires_at** | TEXT | Czas wygaśnięcia |
| **created_at** | TEXT | Data utworzenia |

---

### 3️⃣ **Tabela: `courses`** 🎓
Zawiera informacje o kursach edukacyjnych.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator kursu |
| **title** | TEXT | Nazwa kursu |
| **description** | TEXT | Opis kursu |
| **thumbnail** | TEXT | URL do miniaturki |
| **instructor_id** | INTEGER (FK) | Prowadzący kurs (z `users`) |
| **duration** | INTEGER | Czas trwania w minutach |
| **price** | REAL | Cena kursu (0 = darmowy) |
| **level** | TEXT | Poziom: `Początkujący` / `Średni` / `Ekspert` |
| **category** | TEXT | Kategoria: `Frontend` / `Backend` / `DevOps` itd. |
| **status** | TEXT | Status: `draft` / `pending` / `published` / `rejected` |
| **rating** | REAL | Średnia ocena (0-5) |
| **reviews_count** | INTEGER | Liczba opinii |
| **students_count** | INTEGER | Liczba uczestników |
| **revenue** | REAL | Przychód z kursu |
| **published_at** | TEXT | Data publikacji |
| **last_updated** | TEXT | Ostatnia aktualizacja |
| **created_at** | TEXT | Data utworzenia |

**Status kursu:**
- `draft` — roboczy, niedostępny
- `pending` — czekający na zatwierdzenie
- `published` — dostępny dla studentów
- `rejected` — odrzucony

---

### 4️⃣ **Tabela: `lessons`** 📖
Lekcje należące do kursów.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **course_id** | INTEGER (FK) | Kurs (z `courses`) |
| **type** | TEXT | Typ: `video` / `text` / `quiz` / `assignment` / `codelab` |
| **title** | TEXT | Nazwa lekcji |
| **content** | TEXT | Zawartość (URL wideo, tekst, itp.) |
| **duration** | INTEGER | Czas trwania w minutach |
| **order** | INTEGER | Kolejność w kursie |
| **extra_json** | TEXT | Dodatkowe dane (JSON) — dla quizów i zadań |

**Typy lekcji:**
- `video` — link do wideo (YouTube)
- `text` — zawartość tekstowa
- `quiz` — quiz z pytaniami i odpowiedziami
- `assignment` — zadanie do wykonania
- `codelab` — laboratorium programistyczne

---

### 5️⃣ **Tabela: `enrollments`** 📝
Rejestracja studentów na kursy (relacja wiele-do-wielu).

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **user_id** | INTEGER (FK) | Student (z `users`) |
| **course_id** | INTEGER (FK) | Kurs (z `courses`) |
| **enrolled_at** | TEXT | Data rejestracji |

**Ograniczenie:** jeden student nie może się zarejestrować na ten sam kurs dwa razy (UNIQUE).

---

### 6️⃣ **Tabela: `lesson_progress`** ✅
Postęp studenta w lekcjach.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **user_id** | INTEGER (FK) | Student |
| **course_id** | INTEGER (FK) | Kurs |
| **lesson_id** | INTEGER (FK) | Lekcja |
| **completed_at** | TEXT | Data ukończenia |

**Ograniczenie:** jedna lekcja może być ukończona raz przez studenta (UNIQUE).

---

### 7️⃣ **Tabela: `quiz_results`** 🎯
Wyniki quizów dla studentów.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **user_id** | INTEGER (FK) | Student |
| **course_id** | INTEGER (FK) | Kurs |
| **passed** | INTEGER | 1 = zdał, 0 = nie zdał |
| **completed_at** | TEXT | Data wykonania |

---

### 8️⃣ **Tabela: `support_tickets`** 🎫
Zgłoszenia wsparcia technicznego/pytania od użytkowników.

| Pole | Typ | Opis |
|------|-----|------|
| **id** | INTEGER (PK) | Unikalny identyfikator |
| **user_id** | INTEGER (FK) | Użytkownik |
| **subject** | TEXT | Temat zgłoszenia |
| **message** | TEXT | Treść wiadomości |
| **category** | TEXT | `general` / `technical` / `course` / `suggestion` |
| **priority** | TEXT | `low` / `medium` / `high` |
| **status** | TEXT | `open` / `in_progress` / `resolved` |
| **response** | TEXT | Odpowiedź supportu |
| **created_at** | TEXT | Data utworzenia |
| **updated_at** | TEXT | Data ostatniej aktualizacji |

---

## 🔄 Relacje między tabelami

```
users (1)
  ├─→ (N) refresh_tokens
  ├─→ (N) courses (instructor_id)
  ├─→ (N) enrollments (user_id)
  ├─→ (N) lesson_progress (user_id)
  ├─→ (N) quiz_results (user_id)
  └─→ (N) support_tickets (user_id)

courses (1)
  ├─→ (N) lessons
  ├─→ (N) enrollments
  ├─→ (N) lesson_progress
  └─→ (N) quiz_results

lessons (1)
  └─→ (N) lesson_progress
```

---

## 🚀 Przepływ danych - scenariusze

### Scenariusz 1️⃣: Student rejestruje się na kurs

1. **Student** loguje się → JWT token zapisywany w `refresh_tokens`
2. **Kliknięcie "Dołącz"** → nowy wiersz w `enrollments` (user_id, course_id)
3. **Licznik** `courses.students_count` zwiększa się

### Scenariusz 2️⃣: Student uczy się lekcji

1. Student przegląda `lessons` kursu (typ = video/text)
2. Po ukończeniu lekcji → zapis do `lesson_progress` (completed_at)
3. Postęp śledzony: ile lekcji ukończono / ile razem

### Scenariusz 3️⃣: Student rozwiązuje quiz

1. Quiz załadowany z `lessons` (type = quiz, extra_json zawiera pytania)
2. Student udziela odpowiedzi
3. Wynik zapisywany w `quiz_results` (passed = 1/0)

### Scenariusz 4️⃣: Instructor publikuje kurs

1. Instructor tworzy kurs (status = `draft`)
2. Dodaje lekcje (`lessons`)
3. Zmienia status na `published`
4. Kurs widoczny dla studentów

---

## 💾 Operacje na bazie

### Podstawowe operacje

```javascript
// Zapytania przygotowane (prepared statements) - bezpieczne
const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
stmt.get(userEmail);

// Dodawanie
db.prepare("INSERT INTO users (...) VALUES (...)").run(...);

// Aktualizacja
db.prepare("UPDATE courses SET status = ? WHERE id = ?").run('published', courseId);

// Usuwanie (kasady!)
db.prepare("DELETE FROM users WHERE id = ?").run(userId);
// → Automatycznie usuwa: enrollments, lesson_progress, support_tickets itp.
```

### Seedowanie (wstępne dane)

- **5 użytkowników** (studenci, instructorzy, admin)
- **6 kursów** (JavaScript, React, Python, Node.js, TypeScript, Docker)
- **~30 lekcji** do wszystkich kursów
- **Quizy** z pytaniami w `extra_json`

---

## 🔒 Bezpieczeństwo

| Mechanizm | Opis |
|-----------|------|
| **UNIQUE** | Email użytkownika, user_id + course_id w enrollments |
| **Hashe** | Hasła zahaszowane bcryptjs (10 rund soli) |
| **JWT** | Tokeny przechowywane w `refresh_tokens` |
| **FK + CASCADE** | Usunięcie użytkownika → usunięcie powiązanych danych |
| **CHECK** | Ograniczenia wartości (rola, status, itp.) |

---

## 📁 Plik bazy danych

```
learnnow.db  (SQLite)
├─ ~ 8 tabel
├─ ~ 1 MB (z danymi seedowanymi)
└─ Lokalizacja: ./learnnow.db (w repozytorium)
```

---

## 🛠️ Technologia

- **Baza:** SQLite (wbudowana w Node.js 22.5+)
- **Driver:** `node:sqlite` (natywny)
- **Haszowanie:** bcryptjs
- **Tokeny:** JWT (jsonwebtoken)
- **Framework:** Express.js

---

## ✨ Podsumowanie

LearNow to **relacyjna baza danych** tworząca **ekosystem edukacyjny**, gdzie:
- ✅ Instructorzy tworzą kursy z lekcjami
- ✅ Studenci rejestrują się i śledzą postęp
- ✅ Quizy testują wiedzę
- ✅ Support tickets wspomagają użytkowników
- ✅ Wszystko bezpieczne i zsynchronizowane
