
# 💊 MediCycle
### Medicine Donation & Expiry Tracking System

A database-driven application that helps medicine donation centres manage donors, medicine batches, expiry dates, inventory and distributions — with MySQL enforcing core stock and expiry rules.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?logo=mysql&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Architecture](https://img.shields.io/badge/Architecture-3--Tier-0F766E)

---

## 📌 Project Overview

MediCycle is a three-tier database application designed to manage medicine donations, track medicine batches, monitor expiry dates and record distributions to recipients.

The application allows a donation centre to maintain donor and recipient information, manage medicine inventory, track remaining quantities and identify medicines approaching expiry.

Unlike a basic inventory application, MediCycle uses MySQL constraints, views and triggers to enforce important business rules directly at the database level.

## ✨ Key Features

- **Dashboard:** Displays donors, medicines, batches, available units, low-stock items, expiring medicines, expired stock and distributed units.
- **Donor Management:** Add, view, update and delete donor records.
- **Medicine Management:** Maintain the medicine catalogue and its details.
- **Donation Management:** Record donation events containing multiple medicine batches.
- **Recipient Management:** Maintain patient, clinic, NGO and other recipient records.
- **Distribution Management:** Issue medicine batches to recipients while tracking remaining quantities.
- **Expiry Alerts:** Identify batches approaching their expiry dates.
- **Inventory Log:** Maintain an audit trail of database-generated activities.
- **Input Validation:** Validate data at frontend, backend and database levels.
- **Automated Stock Management:** Deduct stock and update batch status through MySQL triggers.

## 🏗️ System Architecture

MediCycle follows a three-tier architecture that separates the user interface, application logic and database.

```mermaid
flowchart TD
    A[User] --> B[Frontend]
    B --> C[HTML + CSS + JavaScript]
    C <-->|HTTP / JSON| D[Python Backend API]
    D --> E[Python Standard Library http.server]
    E <-->|Parameterized SQL| F[MySQL Connector]
    F <--> G[(MySQL 8.0+)]
    G --> H[Tables]
    G --> I[Views]
    G --> J[Triggers and Constraints]
```

### Request Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant UI as Browser Frontend
    participant API as Python Backend
    participant DB as MySQL Database

    User->>UI: Submit form
    UI->>UI: Validate input
    UI->>API: HTTP request with JSON
    API->>API: Validate request data
    API->>DB: Execute parameterized SQL
    DB->>DB: Apply constraints and triggers
    DB-->>API: Return query result
    API-->>UI: JSON response
    UI-->>User: Update interface and show notification
```

## 🧩 Application Modules

| Module | Description |
|---|---|
| Dashboard | Displays inventory statistics and summaries |
| Donors | Complete CRUD operations for donor records |
| Medicines | Complete CRUD operations for medicine records |
| Donations | Records donation events and multiple medicine batches |
| Recipients | Complete CRUD operations for recipient records |
| Distribution | Records medicine distribution and stock movement |
| Expiry Alerts | Displays batches approaching expiry |
| Inventory Log | Displays trigger-generated audit records |

## 🗄️ Database Design

MediCycle uses seven relational tables and one database view.

### Entity Relationship Diagram

```mermaid
erDiagram
    DONOR ||--o{ DONATION : makes
    DONATION ||--|{ DONATION_ITEM : contains
    MEDICINE ||--o{ DONATION_ITEM : identifies
    RECIPIENT ||--o{ DISTRIBUTION : receives
    DONATION_ITEM ||--o{ DISTRIBUTION : issued_in
    DONATION_ITEM o|--o{ INVENTORY_LOG : generates

    DONOR {
        int donor_id PK
        string name
        string type
        string contact
        string email
    }

    MEDICINE {
        int medicine_id PK
        string name
        string category
        string manufacturer
        string dosage_form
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
        date manufacture_date
        date expiry_date
        string stock_status
    }

    RECIPIENT {
        int recipient_id PK
        string name
        string type
        string contact
    }

    DISTRIBUTION {
        int distribution_id PK
        int recipient_id FK
        int item_id FK
        int quantity_distributed
        date distribution_date
    }

    INVENTORY_LOG {
        int log_id PK
        int item_id FK
        string action_type
        string message
        datetime logged_at
    }
```

### Database Tables

| Table | Purpose |
|---|---|
| `Donor` | Stores donor information |
| `Medicine` | Stores medicine catalogue details |
| `Donation` | Stores donation event information |
| `Donation_Item` | Stores individual medicine batches and stock |
| `Recipient` | Stores recipient information |
| `Distribution` | Records medicine issued to recipients |
| `Inventory_Log` | Maintains an inventory activity audit trail |

### Database Constraints

- Primary keys on all tables.
- Foreign keys to maintain referential integrity.
- `ON DELETE RESTRICT` to protect referenced records.
- `ON DELETE CASCADE` for donation and its associated items.
- `ON DELETE SET NULL` for inventory log references.
- CHECK constraints for positive quantities and valid remaining stock.
- UNIQUE constraint on medicine, batch number and expiry date.
- NOT NULL constraints on mandatory fields.

## 📊 Stock and Expiry Management

MediCycle treats stock availability and medicine expiry as two separate concepts.

### Stock Status

| Condition | Status |
|---|---|
| Remaining quantity = 0 | Depleted |
| Remaining quantity below 20 | Low Stock |
| Remaining quantity 20 or above | Available |

### Expiry Status

Expiry status is calculated dynamically through the `v_donation_item` database view using MySQL `CURDATE()`.

| Condition | Status |
|---|---|
| Expiry date is today or earlier | Expired |
| Expiry within the next 30 days | Expiring Soon |
| Expiry beyond 30 days | Valid |

This prevents expiry information from becoming outdated simply because time has passed.

## ⚙️ MySQL Triggers

Five triggers enforce the application's business rules.

| Trigger | Event | Responsibility |
|---|---|---|
| `trg_item_before_insert` | BEFORE INSERT on Donation_Item | Rejects expired batches, initializes remaining quantity and calculates stock status |
| `trg_item_after_insert` | AFTER INSERT on Donation_Item | Creates donation and expiry alert log entries |
| `trg_dist_before_insert` | BEFORE INSERT on Distribution | Validates batch availability, expiry and requested quantity |
| `trg_dist_after_insert` | AFTER INSERT on Distribution | Deducts stock, updates stock status and creates distribution log entries |
| `trg_item_before_update` | BEFORE UPDATE on Donation_Item | Prevents invalid expiry-date changes for batches with remaining stock |

### Distribution Safety

The distribution process uses `SELECT ... FOR UPDATE` to lock the selected batch during validation and protect against simultaneous distributions exceeding available stock.

The backend handles MySQL deadlock error `1213` through transaction retries.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5 |
| Styling | CSS3 |
| Frontend Logic | Vanilla JavaScript |
| Backend | Python |
| HTTP Server | Python standard library `http.server` |
| Database Connectivity | mysql-connector-python |
| Database | MySQL 8.0+ |
| Database Management | MySQL Workbench |

The frontend is developed using native web technologies without React, Angular, Vue, Bootstrap, Tailwind or other third-party UI component libraries.

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or later
- MySQL Server 8.0 or later
- MySQL Workbench
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/rajismitabanerjee/MediCycle.git
cd MediCycle
```

### 2. Install Dependencies

```bash
python -m pip install mysql-connector-python
```

### 3. Configure Database Connection

Configure your local MySQL database credentials for the backend.

Do not commit passwords or database credentials to GitHub. Use environment variables or an untracked local configuration file.

### 4. Set Up the Database

Open MySQL Workbench and execute the SQL scripts in the following order:

```text
1. sql/schema.sql
2. sql/sample_data.sql
3. sql/triggers.sql
4. sql/sample_distributions.sql
```

**Important:** The schema script creates the database and tables. Sample data is inserted before triggers are created so the demonstration dataset can include expired batches.

Do not execute the schema reset script on a database containing data you want to preserve.

### 5. Run the Application

From the project root directory:

```bash
python backend/server.py
```

Open the application in your browser:

```text
http://localhost:8000
```

## 🔒 Validation and Error Handling

MediCycle implements validation at three levels.

**Frontend Validation**
- Required fields.
- Contact number format.
- Email format.
- Positive quantities.
- Valid dates.
- Dropdown selections.

**Backend Validation**
- JSON request validation.
- Required fields.
- Data type validation.
- Database operation error handling.

**Database Validation**
- Primary and foreign keys.
- CHECK and UNIQUE constraints.
- Trigger-based business rules.
- Stock availability and expiry validation.

### Transaction Management

Donation creation uses database transactions. The donation header and all associated medicine batches are saved together.

If any batch insertion fails, the transaction is rolled back to prevent incomplete donation records.

## 📂 Project Structure

```text
MediCycle/
│
├── backend/
│   ├── db.py
│   ├── errors.py
│   └── server.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── sql/
│   ├── schema.sql
│   ├── sample_data.sql
│   ├── triggers.sql
│   └── sample_distributions.sql
│
├── .gitignore
└── README.md
```

## 🎓 Project Demonstration

The following workflow can be used during project evaluation:

1. Open the dashboard and explain the inventory summary.
2. Add and manage donor, medicine and recipient records.
3. Create a donation containing multiple medicine batches.
4. Demonstrate stock availability and expiry status.
5. Attempt to donate an expired medicine and demonstrate database rejection.
6. Distribute medicine to a recipient.
7. Demonstrate automatic stock deduction.
8. Attempt an invalid distribution exceeding remaining stock.
9. View expiry alerts and inventory log entries.
10. Inspect the database tables, constraints, view and triggers in MySQL Workbench.

---

## 📚 Project Context

MediCycle is an academic DBMS mini-project demonstrating relational database design, SQL queries, CRUD operations, primary keys, foreign keys, constraints, views, triggers, transactions and database connectivity through a browser-based application.

**MediCycle — Making medicine donations more traceable, accountable and useful.**
