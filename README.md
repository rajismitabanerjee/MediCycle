
# 💊 MediCycle
### Medicine Donation & Expiry Tracking System

A database-driven application that helps a medicine donation centre manage donors, medicine batches, expiry dates, inventory and distributions — with MySQL enforcing the core stock and expiry rules.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?logo=mysql&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Architecture](https://img.shields.io/badge/Architecture-3--Tier-0F766E)

**[Features](#-features) · [Architecture](#-system-architecture) · [Database](#-database-design) · [Run locally](#-getting-started) · [API](#-api-overview)**

---

## ✨ At a glance

MediCycle is a 3-tier database application for recording medicine donations, tracking stock batch by batch, identifying medicines approaching expiry, and recording distributions to recipients. It uses a browser-based interface, a lightweight Python HTTP API, and MySQL as the source of truth for data integrity and business rules.

| | | |
|:--|:--|:--|
| **8 application sections** | **7 relational tables** | **5 MySQL triggers** |
| Dashboard, master data and reports | Donors through inventory audit | Validation, stock updates and logging |
| **1 dynamic SQL view** | **3-tier architecture** | **Vanilla frontend** |
| Expiry state derived using `CURDATE()` | Browser → Python → MySQL | No frontend framework or UI component library |

## 🎯 The problem we're addressing

Medicine donations need more than a list of products. Each donated batch has its own quantity and expiry date, and stock may be distributed in multiple parts. MediCycle keeps those batch-level details connected to the donation and recipient records, while the database prevents invalid or excessive distributions.

## 🌟 Features

- **Dashboard:** Summary cards for donors, medicines, batches, available units, low-stock batches, expiring batches, expired stock and distributed units.
- **Donor management:** Create, view, edit and delete donor records.
- **Medicine catalogue:** Maintain medicine names, categories, manufacturers, dosage forms, strengths and units.
- **Donation recording:** Create a donation header and add multiple medicine batches in one transaction.
- **Recipient management:** Maintain patient, clinic, NGO and other recipient records.
- **Stock distribution:** Select a recipient and an eligible batch, enter a quantity and record the issue.
- **Expiry alerts:** View batches approaching expiry, ordered by expiry date.
- **Inventory log:** Review trigger-generated activity records, including distribution events.
- **Validation and feedback:** Browser-side checks, backend validation and database constraints/triggers, with user-friendly error responses.

## 🧱 System Architecture

MediCycle separates presentation, application logic and persistent data. The browser does not connect directly to MySQL.

```mermaid
flowchart LR
    U[User] --> FE[Frontend<br/>HTML · CSS · JavaScript]
    FE <-->|HTTP / JSON<br/>fetch API| BE[Python API<br/>http.server]
    BE <-->|Parameterized SQL<br/>MySQL Connector| DB[(MySQL 8.0+)]
    DB --> T[Constraints · Views<br/>Triggers · Transactions]
    T --> DB
```

### Request Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant UI as Browser UI
    participant API as Python API
    participant DB as MySQL

    User->>UI: Submit a form / choose an action
    UI->>UI: Validate input
    UI->>API: Send HTTP request with JSON
    API->>API: Validate payload and types
    API->>DB: Execute parameterized SQL
    DB->>DB: Enforce constraints and trigger rules
    DB-->>API: Query result / database error
    API-->>UI: JSON response and HTTP status
    UI-->>User: Refresh view and show feedback
```

## 🗂️ Application Sections

| Section | What it does | Data behaviour |
|---|---|---|
| Dashboard | Displays inventory and activity summaries | Read-only aggregates |
| Donors | Maintains donor information | Full CRUD |
| Medicines | Maintains the medicine catalogue | Full CRUD |
| Donations | Records donation headers and their batch items | Create/read; header update and guarded delete |
| Recipients | Maintains recipient information | Full CRUD |
| Distribution | Issues eligible stock to recipients | Create/read; transaction history is immutable |
| Expiry Alerts | Lists batches nearing expiry | Read-only report |
| Inventory Log | Shows recent audit events | Read-only report; populated by database triggers |

## 🧬 Database Design

The schema contains seven tables and one view. Each `Donation_Item` represents an individual medicine batch belonging to a donation. A batch can be distributed in multiple parts, and each distribution is linked to one recipient.

```mermaid
erDiagram
    DONOR ||--o{ DONATION : makes
    DONATION ||--|{ DONATION_ITEM : contains
    MEDICINE ||--o{ DONATION_ITEM : identifies
    DONATION_ITEM ||--o{ DISTRIBUTION : issued_as
    RECIPIENT ||--o{ DISTRIBUTION : receives
    DONATION_ITEM o|--o{ INVENTORY_LOG : recorded_in

    DONOR {
      int donor_id PK
      string donor_name
      string donor_type
      string contact_no
      string email
    }
    MEDICINE {
      int medicine_id PK
      string medicine_name
      string category
      string dosage_form
      string strength
    }
    DONATION {
      int donation_id PK
      int donor_id FK
      date donation_date
      string received_by
    }
    DONATION_ITEM {
      int item_id PK
      int donation_id FK
      int medicine_id FK
      string batch_no
      int quantity
      int remaining_qty
      date expiry_date
      string stock_status
    }
    RECIPIENT {
      int recipient_id PK
      string recipient_name
      string recipient_type
      string contact_no
    }
    DISTRIBUTION {
      int distribution_id PK
      int recipient_id FK
      int item_id FK
      int quantity_distributed
      datetime distribution_date
    }
    INVENTORY_LOG {
      int log_id PK
      int item_id FK
      string action_type
      string message
      datetime logged_at
    }
```

### Tables and Responsibilities

| Table | Responsibility |
|---|---|
| `Donor` | People or organizations donating medicines |
| `Medicine` | Master catalogue of medicines |
| `Donation` | Donation event/header linked to a donor |
| `Donation_Item` | Batch-level quantity, remaining stock and expiry date |
| `Recipient` | Patients and organizations receiving medicines |
| `Distribution` | Records each batch issue to a recipient |
| `Inventory_Log` | Audit trail populated by database triggers |

### Important Database Rules

- Primary keys identify every record; foreign keys maintain relationships.
- `ON DELETE RESTRICT` protects referenced donor, medicine, recipient and distributed-batch records.
- Donation-to-item uses `ON DELETE CASCADE`; a donation containing a batch with distribution history remains protected by the distribution foreign key.
- Checks enforce positive quantities, valid remaining quantities and manufacture dates before expiry dates.
- A unique constraint on `(medicine_id, batch_no, expiry_date)` prevents duplicate batch entries for the same medicine.
- `v_donation_item` calculates `expiry_status` dynamically from `expiry_date` and `CURDATE()`, so expiry state does not become stale as calendar days pass.

### Stock and Expiry Are Different States

**Stock status** is stored on `Donation_Item` and updated as stock changes:

| Condition | Stock status |
|---|---|
| `remaining_qty = 0` | Depleted |
| `remaining_qty < 20` | Low Stock |
| Otherwise | Available |

**Expiry status** is calculated by `v_donation_item` whenever queried:

| Condition | Expiry status |
|---|---|
| `expiry_date <= CURDATE()` | Expired |
| Within the next 30 days | Expiring Soon |
| Otherwise | Valid |

The application can present a combined badge, while the underlying concepts remain independent.

## ⚙️ MySQL Triggers

The database contains five triggers. They keep critical business rules in MySQL rather than relying only on browser validation.

| Trigger | Timing | Responsibility |
|---|---|---|
| `trg_item_before_insert` | Before inserting a donation batch | Rejects batches expiring today or earlier; initializes remaining quantity and stock status |
| `trg_item_after_insert` | After inserting a donation batch | Writes a donation log and an expiry-alert log when applicable |
| `trg_dist_before_insert` | Before inserting a distribution | Locks and validates the batch; rejects expired stock and quantities exceeding available stock |
| `trg_dist_after_insert` | After inserting a distribution | Deducts stock, updates stock status and writes a distribution log |
| `trg_item_before_update` | Before updating a donation batch | Prevents changing a batch with remaining stock to an expiry date of today or earlier |

The backend also handles MySQL deadlock error `1213` with a retry for a distribution insert. As with all transactional database behaviour, the trigger and concurrency flow should be tested against the target MySQL version and under simultaneous requests.

## 🧰 Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | HTML5 | Page structure and forms |
| Frontend | CSS3 | Layout, responsive styling and visual design |
| Frontend | Vanilla JavaScript | Navigation, validation, rendering and Fetch API calls |
| Backend | Python standard library `http.server` | Serves frontend files and handles JSON API requests |
| Database driver | `mysql-connector-python` | Python-to-MySQL connectivity |
| Database | MySQL 8.0+ | Relational data, constraints, view and triggers |
| Database tools | MySQL Workbench | Schema setup and database inspection |

No React, Angular, Vue, Bootstrap, Tailwind, Flask or Django is used in this implementation.

## 🚀 Getting Started

### Prerequisites

Install the following before running the application:

- Python 3.10 or later
- MySQL Server 8.0 or later
- MySQL Workbench (recommended for running and inspecting SQL scripts)
- Git (optional, for cloning the repository)

### 1. Clone the Repository

```bash
git clone https://github.com/rajismitabanerjee/MediCycle.git
cd MediCycle
```

### 2. Install the Python Dependency

```bash
python -m pip install mysql-connector-python
```

### 3. Configure MySQL Connection Credentials

Create/use a MySQL account with permission to create the project database, tables, view and triggers. Configure the connection in `backend/db.py` for your local environment.

**Security note:** Do not commit database usernames, passwords, API keys or other secrets. The repository version of `backend/db.py` must be changed to read credentials from environment variables (or another untracked local configuration) before publishing or sharing the repository. Rotate any credential that has previously been committed publicly.

### 4. Create the Database and Load SQL Files in Order

Open MySQL Workbench, connect to your local MySQL server, then execute these scripts in this exact order:

```text
1. sql/schema.sql
2. sql/sample_data.sql
3. sql/triggers.sql
4. sql/sample_distributions.sql
```

**Why this order?** The sample data includes an already-expired batch for demonstrating expiry reporting. It must be loaded before the insert triggers are created. The sample distribution script is run after the triggers so stock deductions and inventory log entries are produced by the triggers.

> `schema.sql` drops and recreates `medicycle_db`. Do not run it against a database containing data you need to keep.

### 5. Start the Application

From the repository root:

```bash
python backend/server.py
```

The server starts at:

```text
http://localhost:8000
```

Open that address in your browser. The Python server serves the frontend and the `/api/*` endpoints from the same origin.

To use a different port, set the `PORT` environment variable before starting the server.

## 🔌 API Overview

The frontend communicates with the Python backend using JSON over HTTP.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/dashboard` | Dashboard summary counts and totals |
| `GET` | `/api/donors` | List donors |
| `POST` | `/api/donors` | Create donor |
| `PUT` | `/api/donors/{id}` | Update donor |
| `DELETE` | `/api/donors/{id}` | Delete donor |
| `GET` | `/api/medicines` | List medicines |
| `POST` | `/api/medicines` | Create medicine |
| `PUT` | `/api/medicines/{id}` | Update medicine |
| `DELETE` | `/api/medicines/{id}` | Delete medicine |
| `GET` | `/api/recipients` | List recipients |
| `POST` | `/api/recipients` | Create recipient |
| `PUT` | `/api/recipients/{id}` | Update recipient |
| `DELETE` | `/api/recipients/{id}` | Delete recipient |
| `GET` | `/api/donations` | List donation headers |
| `POST` | `/api/donations` | Create a donation with its batch items in one transaction |
| `DELETE` | `/api/donations/{id}` | Delete a donation when foreign-key rules allow it |
| `GET` | `/api/items` | List batches with dynamic expiry status |
| `GET` | `/api/items/available` | List eligible batches for distribution |
| `GET` | `/api/distributions` | List distribution history |
| `POST` | `/api/distributions` | Record a distribution |
| `GET` | `/api/alerts/expiring` | List batches approaching expiry |
| `GET` | `/api/logs` | List recent inventory log entries |

## 🛡️ Validation and Error Handling

MediCycle uses validation at three levels:

1. **Frontend:** Checks required fields, formats, dates and positive quantities before sending requests.
2. **Backend:** Checks JSON payload structure, required fields, data types and numeric identifiers.
3. **Database:** Enforces foreign keys, unique constraints, check constraints and trigger-based business rules.

Donation creation uses a transaction: the donation header and all associated batch items are committed together. If an item insert fails, the transaction is rolled back so a partial donation is not saved.

The backend maps common MySQL errors — including duplicate records, foreign-key violations, check failures, trigger rejections, connection failures and deadlocks — to JSON error responses for the frontend.

## 📁 Repository Structure

```text
MediCycle/
├── backend/
│   ├── db.py
│   ├── errors.py
│   └── server.py
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── sql/
│   ├── schema.sql
│   ├── sample_data.sql
│   ├── triggers.sql
│   └── sample_distributions.sql
├── .gitignore
└── README.md
```

## 🧪 Suggested Demo Walkthrough

For a clear project demonstration or viva:

1. Open the dashboard and explain the summary cards.
2. Add a donor, medicine and recipient; demonstrate editing and deleting a safe test record.
3. Create one donation containing multiple medicine batches.
4. Show the batch list and explain the separate stock and expiry statuses.
5. Attempt to donate a batch expiring today or earlier and show the database rejection.
6. Distribute part of a valid batch, then show the reduced remaining quantity and inventory log entry.
7. Attempt to distribute more than the remaining quantity and show the trigger rejection.
8. Open Expiry Alerts and Inventory Log to demonstrate database-driven reporting.
9. Use MySQL Workbench to show the seven tables, `v_donation_item` view, constraints and five triggers.

## 🎓 Project Context

Academic DBMS mini-project demonstrating relational database design, SQL CRUD operations, primary and foreign keys, constraints, views, triggers, transactions, backend connectivity and a browser-based application.

---

**MediCycle — Making medicine donations more traceable, accountable and useful.**
