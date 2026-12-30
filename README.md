# B-Tree Indexing for Employee Records

![Status](https://img.shields.io/badge/status-frontend_development-blue)
![Database](https://img.shields.io/badge/topic-data_warehousing-orange)
![Language](https://img.shields.io/badge/implementation-Python-yellow)
![Frontend](https://img.shields.io/badge/frontend-React-61DAFB)
![Build](https://img.shields.io/badge/build-Vite-646CFF)

A Data Warehousing course project that explores **B-Tree indexing** using an employee dataset. The project demonstrates and compares indexed searching with traditional linear scanning through an interactive web application.

The system is designed to demonstrate exact key lookup, range search, multi-condition filtering, dynamic insertion, B-Tree visualization, and performance evaluation.

**Course:** Data Warehouse (151002350)  
**University:** The Hashemite University - Prince Al-Hussein Bin Abdullah II Faculty for Information Technology  
**Supervisor:** Dr. Mo'taz Abdul Aziz Al-Hami  
**Deadline:** December 29, 2026

---

## Table of Contents

- [Overview](#overview)
- [Project Goals](#project-goals)
- [Dataset](#dataset)
- [System Features](#system-features)
- [Required Operations](#required-operations)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Frontend Setup](#frontend-setup)
- [Backend Integration](#backend-integration)
- [Performance Evaluation](#performance-evaluation)
- [Development Status](#development-status)
- [Deliverables](#deliverables)
- [References and Resources](#references-and-resources)

---

## Overview

The project focuses on implementing and understanding **B-Tree indexing** over employee records using `Employee_ID` as the primary search key.

A B-Tree organizes indexed keys in a balanced multi-level structure, allowing efficient exact searches, range queries, and dynamic insertions.

The project also compares B-Tree indexing against traditional Linear Scan searching.

Two searching approaches are included:

| Method | Search Behavior | Expected Complexity |
|---|---|---|
| B-Tree Indexing | Traverses a balanced tree using key comparisons | O(log N) |
| Linear Scan | Examines employee records sequentially | O(N) |

The project includes a web-based interface that allows users to explore these algorithms and their operations through an interactive dashboard.

---

## Project Goals

- Design and implement a B-Tree with configurable order.
- Construct a B-Tree index from the employee dataset.
- Demonstrate balanced insertion and node splitting.
- Perform exact key lookup operations.
- Perform range searches using ordered traversal.
- Execute multi-condition employee filtering.
- Demonstrate dynamic employee insertion.
- Visualize the B-Tree structure and search traversal.
- Compare B-Tree indexing with Linear Scan.
- Analyze tree height, node utilization, fan-out, and estimated disk I/O behavior.

---

## Dataset

The project uses an Excel workbook containing employee records and additional B-Tree analysis sheets.

**Dataset location:**

`assets/BTree_Indexing_Employee_Dataset-v2 (1).xlsx`

### Workbook Sheets

| Sheet | Purpose |
|---|---|
| `Employee_Dataset` | Employee records and search-key data |
| `BTree_Order_Analysis` | B-Tree order and structural analysis |
| `Summary_&_Dashboard` | Summary metrics and dashboard content |

The main dataset contains approximately **50,000 unique employee records**.

Employee IDs range from **100001 to 150000** and are intentionally stored in an unsorted order.

### Employee Record Schema

| Field | Description |
|---|---|
| `Record_Ptr` | Record pointer or row identifier |
| `Employee_ID` | Unique employee search key |
| `Full_Name` | Employee full name |
| `Department` | Employee department |
| `Nationality` | Employee nationality |
| `Gender` | Employee gender |
| `Hire_Date` | Employee hire date |
| `Salary_JOD` | Monthly salary in Jordanian Dinars |
| `Performance_Score` | Employee performance score |

---

## System Features

The application provides a centralized interface for exploring employee search algorithms and database indexing concepts.

### 1. Landing Page

A dedicated entry page introducing the B-Tree Indexing project.

It provides:
- Project introduction.
- Main navigation.
- Entry point to the application.

### 2. Algorithm Selection

Users can choose between two searching approaches:

**Linear Scan**
- Traditional sequential searching.
- Examines records one by one.
- Does not require a separate search index.

**B-Tree Indexing**
- Uses a balanced tree structure.
- Maintains sorted search keys.
- Supports efficient exact searches, range searches, and dynamic insertion.

### 3. Operations Selection

After selecting an algorithm, users can access the relevant operations.

**Linear Scan Operations:**
- Exact Search.
- Range Search.
- Multi-Condition Search.

**B-Tree Operations:**
- Exact Key Lookup.
- Range Scan.
- Multi-Condition Search.
- Dynamic Insertion.
- B-Tree Visualization.

### 4. B-Tree Visualization

A dedicated interface for displaying the B-Tree structure.

The planned visualization includes:
- Root and internal nodes.
- Leaf nodes.
- Search keys.
- Parent-child relationships.
- Search traversal highlighting.
- Updated tree structure after insertion.

### 5. Performance Comparison

A dedicated interface for comparing Linear Scan and B-Tree Indexing.

The comparison is designed to include:
- Execution time.
- Number of comparisons.
- Records examined.
- B-Tree node visits.
- Search operation results.
- Performance charts.

### 6. Employee Dataset Interface

A structured interface for displaying employee records and their attributes.

It is designed to support employee browsing, searching, and filtering.

---

## Required Operations

### 1. Exact Key Lookup

Retrieve the employee whose `Employee_ID` is `115`, or document that the example key does not exist in the actual dataset.

The operation should report:

- Visited B-Tree nodes.
- Traversal levels.
- Matching employee record.
- Execution time.
- Number of node visits.

### 2. Range Scan

Retrieve employee records satisfying:

`112 <= Employee_ID <= 116`

The implementation should locate the starting key and traverse subsequent keys in sorted order.

The provided workbook uses IDs from `100001` to `150000`, so the assignment example must be adapted or clearly identified as an example.

### 3. Multi-Condition Search

Filter employee records using all the following conditions:

- `Nationality = Jordanian`
- `Gender = M`
- `Department = HR`

Display the matching records and the number of records examined.

### 4. Dynamic Insertion

Insert a new employee with the following information:

| Field | Value |
|---|---|
| `Employee_ID` | `120` |
| `Full_Name` | `Tareq` |
| `Department` | `Engineering` |
| `Nationality` | `Jordanian` |
| `Gender` | `M` |

Before insertion, verify the key range and check for duplicate IDs.

Since `120` is outside the workbook's employee ID range, it should be treated as a separate demonstration record unless the assignment dataset is adapted.

After insertion:
- Maintain B-Tree balance.
- Perform node splitting when necessary.
- Display the updated tree.
- Verify that the inserted employee can be found.

### 5. Performance Comparison

Compare the execution of equivalent operations using Linear Scan and B-Tree Indexing.

Measurements should include:
- Exact lookup time.
- Range query time.
- Number of comparisons.
- Records examined.
- B-Tree node visits.
- Tree height.

Benchmarks should use repeated measurements and report averages.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | User interface development |
| Vite | Development server and build tool |
| Tailwind CSS | Styling and responsive layouts |
| Lucide React | Interface icons |
| Framer Motion | Animations and transitions |
| Recharts | Data visualization and charts |

### Backend

The planned backend will use Python to execute the existing searching and indexing algorithms.

A REST API layer will connect the React frontend with the Python implementation.

### Dataset and Data Processing

- Python.
- Pandas.
- OpenPyXL.
- Excel workbook.

---

## Project Structure

The repository contains the frontend application and project assets.

The following represents the intended overall architecture:

```text
warehouse_project/
│
├── assets/
│   ├── DW Project Fall 2026 2027.pdf
│   └── BTree_Indexing_Employee_Dataset-v2 (1).xlsx
│
├── btree-frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                 # Planned
│   ├── src/
│   │   ├── btree.py
│   │   ├── data_loader.py
│   │   ├── queries.py
│   │   └── main.py
│   └── requirements.txt
│
├── tests/
│   └── test_btree.py
│
└── README.md
```

The structure above describes the intended organization. Individual files and directories may vary as development progresses.

---

## Frontend Setup

### Prerequisites

- Node.js (LTS recommended).
- npm.
- Visual Studio Code or another code editor.

### 1. Navigate to the Frontend Directory

```bash
cd btree-frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

### 4. Open the Application

Open the local URL displayed in the terminal, typically:

```text
http://localhost:5173/
```

### 5. Create a Production Build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## Backend Integration

The Python API is implemented in `backend/app/main.py`, and the vanilla frontend in
`frontend-vanilla/` calls it through `frontend-vanilla/js/api.js`. Search results,
tree visualization, dataset details, inserts, and benchmarks use the live backend.
The "Fill assignment example" buttons get their search criteria and insertion
fields from real workbook records; the insertion example uses the next unused ID.

### Run the Backend

From the project root, start the API in a terminal:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

### Run the Vanilla Frontend

In a second terminal, start the static server:

```powershell
Set-Location frontend-vanilla
..\.venv\Scripts\python.exe serve.py
```

Open `http://localhost:5173`. The API address is configured in
`frontend-vanilla/js/config.js` as `http://127.0.0.1:8000/api`. The React app in
`frontend/` is separate and is not changed by these instructions.

### Deploy on Render

The FastAPI service also serves `frontend-vanilla/`, so the deployed app uses one
Render web service and one URL. Push the project to GitHub with
`assets/BTree_Indexing_Employee_Dataset-v2 (1).xlsx` included in the repository,
then create a **Web Service** on Render for that repository and set:

- **Build Command:** `pip install -r backend/requirements.txt`
- **Start Command:** `uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port $PORT`

The app opens at the Render service URL. API documentation is available at
`/docs`; the dataset health endpoint is `/api/dataset/info`.

---

## Performance Evaluation

The final performance evaluation will compare both searching methods using the same employee dataset and equivalent query conditions.

The evaluation should include:

1. B-Tree order.
2. Number of employee records.
3. Tree height.
4. Number of node splits.
5. Node utilization.
6. Number of nodes visited.
7. Number of records examined.
8. Average execution time.
9. Range query performance.
10. Estimated disk block or page reads.

Example results format:

| Metric | B-Tree | Linear Scan |
|---|---:|---:|
| Exact lookup average | TBD | TBD |
| Range query average | TBD | TBD |
| Comparisons | TBD | TBD |
| Nodes/records examined | TBD | TBD |

Actual benchmark results will be added after backend integration and testing.

---

## Development Status

The project is being developed in separate frontend and backend stages.

### Frontend

- [x] React and Vite application setup.
- [x] Main application pages.
- [x] Algorithm selection interface.
- [x] Operations selection interface.
- [x] Search and insertion interfaces.
- [x] B-Tree visualization interface.
- [x] Performance comparison interface.
- [x] API service structure prepared.
- [ ] Browser-based testing and final UI verification.
- [ ] Integration with the Python backend.

### Vanilla Frontend

- [x] Search, insertion, tree visualization, and benchmark requests use the Python API.
- [x] Dataset information displays live workbook and B-Tree details.

### Backend

- [x] REST API implementation.
- [x] Employee dataset integration.
- [x] B-Tree construction and operations.
- [x] Linear Scan integration.
- [x] Dynamic insertion.
- [x] Actual performance measurements.
- [x] Backend testing.

### Final Integration

- [x] Connect the vanilla frontend to the backend.
- [x] Show actual API results for connected vanilla frontend operations.
- [x] Verify backend endpoints.
- [ ] Complete end-to-end testing.

---

## Deliverables

The planned final deliverables include:

- Python B-Tree implementation.
- Linear Scan implementation.
- Employee dataset loader.
- Exact key lookup.
- Range search.
- Multi-condition search.
- Dynamic insertion.
- Interactive B-Tree visualization.
- React-based web application.
- REST API integration.
- Performance comparison and benchmark results.
- Written project analysis.

---

## References and Resources

- `assets/DW Project Fall 2026 2027.pdf` — Official course project requirements.
- `assets/BTree_Indexing_Employee_Dataset-v2 (1).xlsx` — Employee dataset and workbook analysis sheets.

---