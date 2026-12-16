# API reference

All routes use JSON except static frontend requests.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/config` | Returns configured welcome message |
| GET | `/api/students?search=&course=` | List, search, and filter students |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create a student; returns 201 |
| PUT | `/api/students/:id` | Replace editable student fields |
| DELETE | `/api/students/:id` | Delete; returns 204 |
| GET | `/api/courses` | Return distinct course names |
| GET | `/api/stats` | Return student and course counts |
| GET | `/health` | Check PostgreSQL connectivity |

Student JSON uses `full_name`, `email`, `course`, and `semester`. Invalid fields return 400; duplicate email returns 409; missing records return 404. IDs must be positive integers. Database errors are logged and returned as a generic 500 response.

Example create body: `{"full_name":"Asha Sharma","email":"asha@example.com","course":"Computer Engineering","semester":7}`.
