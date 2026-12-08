# Vistula Task Manager Extended

**Student ID:** YOUR_STUDENT_ID

**Live application:** https://bairus0308-star.github.io/vistula-task-manager-extended/

Other pages:
- Statistics: https://bairus0308-star.github.io/vistula-task-manager-extended/statistics.html
- App info: https://bairus0308-star.github.io/vistula-task-manager-extended/info.json

## Database structure

The data is stored in Supabase (PostgreSQL). The SQL to create everything is in `database.sql`.

**categories**

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | Primary key, generated automatically |
| name | TEXT | Required |

**tasks**

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | Primary key, generated automatically |
| title | TEXT | Required |
| description | TEXT | Optional |
| completed | BOOLEAN | Default `false` |
| category_id | BIGINT | Foreign key referencing `categories.id` |

## Relationship between tasks and categories

This is a one-to-many relationship. Each task belongs to one category, and one category can contain many tasks. The link is the foreign key `tasks.category_id → categories.id`. Because of it, Supabase can return a task together with its category name in a single request.

## Row Level Security

RLS is enabled on both tables. Policies allow public read, insert, update and delete so the demo app can work with the publishable key. Only the publishable key is in this repository. No secret or service role keys are used.

## Example REST API requests

Base URL: `https://wgthpcbuppfenkksbfol.supabase.co/rest/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories?select=*` | Retrieve all categories |
| POST | `/categories` | Create a category |
| GET | `/tasks?select=*,categories(name)` | Retrieve tasks with category names |
| GET | `/tasks?category_id=eq.1` | Retrieve tasks from category 1 |
| GET | `/tasks?completed=eq.false` | Retrieve incomplete tasks |
| PATCH | `/tasks?id=eq.1` | Update a task, including its category |

Example body for `POST /categories`: `{ "name": "Hobbies" }`

Example body for `PATCH /tasks?id=eq.1`: `{ "category_id": 2 }`

## Pull Requests

- Partner's statistics page merged into my repository: PASTE_PR_LINK_HERE
- My statistics page merged into my partner's repository: PASTE_PR_LINK_HERE
