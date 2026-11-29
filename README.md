# Intelligent Village Compost Exchange System

A full-stack web application that connects households, waste collectors, compost facilities, farmers, administrators, and Panchayat officials to support the collection of organic waste, compost production, quality verification, and fair compost distribution.

The system aims to reduce the dumping and burning of organic waste by creating a traceable process that converts collected waste into useful compost for agriculture.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [Main Features](#main-features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [System Requirements](#system-requirements)
- [Getting Started](#getting-started)
- [Database Configuration](#database-configuration)
- [Run the Backend](#run-the-backend)
- [Run the Frontend](#run-the-frontend)
- [Typical End-to-End Workflow](#typical-end-to-end-workflow)
- [Testing and Build](#testing-and-build)
- [Configuration and Security](#configuration-and-security)
- [Deployment Notes](#deployment-notes)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

The Intelligent Village Compost Exchange System provides a digital platform for managing the journey of organic waste:

1. A household registers organic waste and requests a pickup.
2. A collector accepts the request, collects the waste, and records the verified weight.
3. A compost facility receives the collected waste and processes it in batches.
4. The facility records monitoring information and performs a quality inspection.
5. Approved compost is added to the available inventory.
6. Farmers submit compost requests.
7. The system helps administrators allocate available compost using a rule-based scoring process.
8. Households earn reward points for eligible verified waste collections.
9. Panchayat officials view analytics for their assigned village.

The application is designed as a role-based system. Users can access only the operations permitted for their role.

## Objectives

- Encourage households to separate and donate organic waste.
- Organize waste pickup and collection activities.
- Maintain traceability from collected waste to compost batches.
- Record compost production and quality inspection.
- Maintain certified compost inventory.
- Support fair and explainable compost allocation to farmers.
- Encourage participation through household reward points.
- Provide village-level governance and performance analytics.

## Main Features

### Phase 1 - Foundation and Authentication

- User registration and login.
- Role-based access control.
- Password hashing using BCrypt.
- JWT-based authentication.
- Protected frontend routes.
- Administrator account provisioning.

### Phase 2 - Household Waste Donation and Collection

- Household waste pickup requests.
- Waste category, estimated quantity, address, village, and preferred pickup schedule.
- Collector pickup queue.
- Accept, start, weigh, and complete collection workflow.
- Actual collected weight recording.
- Pickup history and status tracking.
- Protection against duplicate pickup assignment.

### Phase 3 - Compost Facility and Quality Management

- Compost facility management.
- Intake of verified collected waste.
- Compost batch creation and intake traceability.
- Batch lifecycle management.
- Temperature and moisture monitoring records.
- Compost quality inspection.
- Quality approval or rejection.
- Quality certificate records.
- Compost inventory management.

> Monitoring records are entered through the application's supported workflow. Do not assume physical IoT sensors are connected unless a separate sensor integration has been installed and configured.

### Phase 4 - Farmer Requests and Intelligent Allocation

- Farmer profile and farm details.
- Compost marketplace and requests.
- Village distance records.
- Rule-based compost allocation scoring.
- Allocation explanations.
- Inventory reservation and distribution tracking.
- Village, crop, and time-based demand analytics.

The allocation engine uses configured business rules and available project data. It is not a machine-learning prediction model.

### Phase 5 - Rewards and Panchayat Governance

- Household reward accounts.
- Configurable reward rules by waste category.
- Reward points based on verified collected weight.
- Reward catalogue and redemption requests.
- Admin approval, rejection, and fulfilment workflow.
- Reward transaction history.
- Panchayat account provisioning.
- Village-scoped governance dashboard.
- Waste, compost, farmer, and reward analytics.
- CSV report export.

---

## User Roles

| Role | Main responsibilities |
|---|---|
| HOUSEHOLD | Register waste, request pickups, track collections, view and redeem reward points |
| COLLECTOR | View available requests, collect waste, record actual weight, complete pickups |
| FARMER | Maintain farm profile, browse compost, request compost, track requests |
| ADMIN | Manage facilities, batches, quality, inventory, allocations, rewards, and Panchayat accounts |
| PANCHAYAT | View analytics and reports for the assigned village |

Panchayat accounts are provisioned by an administrator in the current workflow; public self-registration should not be assumed.

---

## Technology Stack

The project status and implementation use the following technologies:

| Layer | Technology |
|---|---|
| Backend language | Java 21 |
| Backend framework | Spring Boot 3.3.5 |
| Build tool | Apache Maven |
| Security | Spring Security, JWT, BCrypt |
| Database | PostgreSQL |
| Frontend | React 18 |
| Frontend tooling | Vite 6 |
| Styling | Tailwind CSS |
| API style | REST APIs |

Check the actual `pom.xml`, frontend `package.json`, and application configuration in the checked-out repository if versions have changed.

---

## Project Structure

```text
Village-Compost-Exchange-System/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   └── resources/
│       └── test/
├── frontend/
│   ├── package.json
│   ├── index.html
│   └── src/
├── .gitignore
└── README.md
```

The exact package and source-file layout may contain additional folders and files.

---

## System Requirements

Install the following before running the application:

- **Git** - to clone and manage the repository.
- **JDK 21** - to run the backend.
- **Apache Maven** - or use the Maven Wrapper if the repository includes `mvnw` / `mvnw.cmd`.
- **Node.js and npm** - compatible with the frontend project.
- **PostgreSQL** - database server.
- **IDE (optional)** - IntelliJ IDEA or VS Code.

Verify installations:

```powershell
java -version
mvn -version
node -v
npm -v
git --version
```

---

## Getting Started

### 1. Clone the repository

Replace the URL below with the actual GitHub repository URL:

```powershell
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY_NAME.git
cd YOUR_REPOSITORY_NAME
```

### 2. Open the project

Open the repository's root folder in IntelliJ IDEA or VS Code.

### 3. Configure PostgreSQL

Start the PostgreSQL service and create the database:

```sql
CREATE DATABASE village_compost_db;
```

Use the database name, username, and password expected by your backend configuration, or update the configuration to match your local PostgreSQL installation.

---

## Database Configuration

Find the backend configuration file, normally one of:

- `backend/src/main/resources/application.properties`
- `backend/src/main/resources/application.yml`

Configure the PostgreSQL connection. A typical Spring Boot properties configuration looks like this:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/village_compost_db
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver
```

Set `DB_USERNAME` and `DB_PASSWORD` in your local environment, or use the configuration approach already implemented by the project.

The exact Hibernate/JPA schema settings must be checked in the project's existing configuration. Do not blindly change `ddl-auto` on a database containing important data.

**Never commit real database passwords, JWT signing keys, API keys, or production credentials to GitHub.**

---

## Run the Backend

Open PowerShell in the repository root:

```powershell
cd backend
```

Run the Spring Boot application:

```powershell
mvn spring-boot:run
```

Wait for the application startup message in the terminal. The backend is expected to listen on:

```text
http://localhost:8080
```

To build the backend:

```powershell
mvn clean package
```

If the project includes Maven Wrapper scripts, you can use `.\mvnw.cmd` instead of `mvn` on Windows.

---

## Run the Frontend

Open a **second** PowerShell terminal in the repository root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Vite normally displays a local address similar to:

```text
http://localhost:5173
```

Open the URL printed by Vite in your browser.

To create a production frontend build:

```powershell
npm run build
```

Keep the backend and frontend terminals running while using the application locally.

---

## Typical End-to-End Workflow

A complete demonstration can follow this sequence:

1. Register or sign in as a household.
2. Submit an organic waste pickup request.
3. Sign in as a collector and accept the request.
4. Start collection, record the actual weight, and complete the pickup.
5. Sign in as admin and receive the collected waste at a compost facility.
6. Create a compost batch and record its processing stages.
7. Add monitoring records and perform quality inspection.
8. Approve the batch and verify the resulting inventory.
9. Sign in as a farmer and submit a compost request.
10. Sign in as admin and review the allocation, reserve stock, and record dispatch/distribution.
11. Sign in as the household and view reward points earned from the verified collection.
12. Sign in as Panchayat and view the assigned village's analytics and exportable report.

The availability of each action depends on the current workflow status and the user's role.

---

## Testing and Build

Backend tests:

```powershell
cd backend
mvn test
```

Backend package:

```powershell
mvn clean package
```

Frontend production build:

```powershell
cd frontend
npm run build
```

Run tests against a test database or isolated test environment. Do not run destructive test scripts against a database containing important or real user data.

---

## Configuration and Security

Before sharing or deploying the project:

- Keep database credentials and JWT secrets outside source control.
- Use strong, unique production secrets.
- Restrict CORS to the actual frontend origin.
- Use HTTPS in production.
- Change or disable demonstration credentials.
- Do not expose administrator credentials in documentation.
- Use a dedicated database and database user for deployment.
- Back up the database before migrations or upgrades.
- Review role permissions and ownership checks.
- Do not expose stack traces or sensitive configuration in API responses or logs.
- Ensure `.env` files and local configuration overrides are ignored by Git.

The exact production settings depend on the hosting provider and must be configured before deployment.

---

## Deployment Notes

The instructions above explain how to run the project locally. They do **not** mean that the application is already deployed to a public server.

A production deployment generally requires:

1. A hosted PostgreSQL database.
2. A backend hosting environment that supports the required Java version.
3. A frontend static hosting service or web server.
4. Production environment variables for database access and JWT signing.
5. A configured frontend API base URL pointing to the deployed backend.
6. HTTPS, restricted CORS, and secure secret management.
7. Database backup and migration procedures.

Before deploying, inspect the frontend API configuration and backend CORS/security configuration. Update them for the selected hosting provider. Do not publish the application with local-only URLs such as `localhost`.

---

## Troubleshooting

### Backend cannot connect to PostgreSQL

- Confirm PostgreSQL is running.
- Confirm the database exists.
- Verify the configured host, port, database name, username, and password.
- Check the backend console for the exact connection error.

### Port 8080 is already in use

Stop the other process using the port, or change the backend server port and update the frontend API configuration accordingly.

### Frontend cannot call the backend

- Confirm the backend is running.
- Check the frontend API base URL.
- Check backend CORS configuration.
- Inspect the browser developer console and Network tab.

### `mvn` is not recognized

Install Maven and add it to the Windows PATH, or use the repository's Maven Wrapper if present.

### `npm` is not recognized

Install Node.js, reopen PowerShell, and verify `node -v` and `npm -v`.

---

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Run backend tests and the frontend build.
5. Submit a pull request describing the change.

Please avoid committing generated build folders, local IDE files, credentials, or database dumps.

---

## License

No license has been specified yet. Unless a license file is added to this repository, do not assume that the code is available for unrestricted reuse, modification, or redistribution.
