

## Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install django djangorestframework
python manage.py migrate
python manage.py runserver
```

## API Endpoints

Base URL: `http://127.0.0.1:8000/api/`

### 1. Task API

| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | `/api/tasks/`    | List all tasks       |
| POST   | `/api/tasks/`    | Create a new task    |
| GET    | `/api/tasks/{id}/` | Get a specific task |
| PUT    | `/api/tasks/{id}/` | Update a task       |
| DELETE | `/api/tasks/{id}/` | Delete a task       |

### 2. Dependency API

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | `/api/dependencies/`  | List all dependencies    |
| POST   | `/api/dependencies/`  | Create a new dependency  |
| GET    | `/api/dependencies/{id}/` | Get a specific dependency |
| DELETE | `/api/dependencies/{id}/` | Delete a dependency     |

## API Flow

### Step 1: Create Tasks

```bash
# Create Task A
curl -X POST http://127.0.0.1:8000/api/tasks/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Task A", "description": "First task"}'

# Response: {"id": 1, "name": "Task A", "description": "First task"}

# Create Task B
curl -X POST http://127.0.0.1:8000/api/tasks/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Task B", "description": "Second task"}'

# Response: {"id": 2, "name": "Task B", "description": "Second task"}
```

### Step 2: Add Dependencies

```bash
# Task B depends on Task A (B cannot start until A is done)
curl -X POST http://127.0.0.1:8000/api/dependencies/ \
  -H "Content-Type: application/json" \
  -d '{"task": 2, "depends_on": 1}'

# Response: {"id": 1, "task": 2, "depends_on": 1}
```

### Step 3: Cycle Detection (DFS)

If you try to create a circular dependency, the API will reject it:

```bash
# Try: Task A depends on Task B (would create A -> B -> A cycle)
curl -X POST http://127.0.0.1:8000/api/dependencies/ \
  -H "Content-Type: application/json" \
  -d '{"task": 1, "depends_on": 2}'

# Response: 400 Bad Request
# {
#   "error": "This dependency would create a cycle.",
#   "cycle": "Task A -> Task B -> Task A"
# }
```

## How Cycle Detection Works

The system uses **Depth-First Search (DFS)** to detect cycles:

```
1. Build a graph of all existing dependencies
2. Add the proposed new dependency to the graph
3. Run DFS from each unvisited node
4. Track nodes in the current path
5. If we visit a node already in the current path = CYCLE FOUND
6. If cycle found, reject the dependency
```

### Example

Existing: `B depends on A`, `C depends on B`

```
A -> B -> C
```

If we try to add `A depends on C`:

```
A -> B -> C -> A  (CYCLE!)
```

The DFS will detect that A is already in the current path when we try to visit it again.

## Data Models

### Task
| Field       | Type    | Description              |
|-------------|---------|--------------------------|
| id          | Integer | Auto-generated ID        |
| name        | String  | Unique task name         |
| description | String  | Optional description     |

### Dependency
| Field      | Type    | Description                    |
|------------|---------|--------------------------------|
| id         | Integer | Auto-generated ID              |
| task       | Integer | Task that has the dependency   |
| depends_on | Integer | Task that must be completed first |

## Folder Responsibilities (MVC Pattern)

| Folder           | Layer      | What It Does                                      |
|------------------|------------|---------------------------------------------------|
| `models/`        | Model      | Defines database tables (Task, Dependency)        |
| `views/`         | View       | Handles HTTP requests (GET, POST, DELETE, etc.)   |
| `serializers/`   | Controller | Validates data + checks for cycles                |
| `utils/`         | Utility    | Helper functions (DFS cycle detection)            |

## Key Files

| File                              | Purpose                                    |
|-----------------------------------|--------------------------------------------|
| `models/task.py`                  | Task database table definition             |
| `models/dependency.py`            | Dependency database table definition       |
| `views/task_view.py`              | Task CRUD API endpoints                    |
| `views/dependency_view.py`        | Dependency CRUD API endpoints              |
| `serializers/task_serializer.py`  | Task data validation                       |
| `serializers/dependency_serializer.py` | Dependency validation + cycle check   |
| `utils/cycle_detector.py`         | DFS algorithm for cycle detection          |
| `urls.py`                         | Maps URLs to views                         |
