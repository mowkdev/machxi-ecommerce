## ADDED Requirements

### Requirement: Local development Docker Compose
The system SHALL provide a `docker-compose.local.yml` file that provisions only PostgreSQL for local development.

#### Scenario: Local PostgreSQL service configuration
- **WHEN** a developer runs `docker compose -f docker-compose.local.yml up`
- **THEN** a PostgreSQL 15 container SHALL start with port 5432 exposed to the host machine
- **AND** a named volume `local_pg_data` SHALL be mapped to `/var/lib/postgresql/data` for data persistence
- **AND** database credentials SHALL be configurable via environment variables (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`)

### Requirement: Production Docker Compose
The system SHALL provide a `docker-compose.yml` file for production deployment on Hetzner VPS with two services.

#### Scenario: Production web service configuration
- **WHEN** the production stack is deployed
- **THEN** a `web` service SHALL build from the project's `Dockerfile`
- **AND** port 3000 SHALL be exposed to the host
- **AND** a volume SHALL map `/opt/payload-data/media` to the application's media directory for persistent file storage
- **AND** the service SHALL depend on the `postgres` service

#### Scenario: Production PostgreSQL service configuration
- **WHEN** the production stack is deployed
- **THEN** a `postgres` service SHALL run PostgreSQL 15
- **AND** port 5432 SHALL NOT be exposed to the host (internal network only)
- **AND** a volume SHALL map `/opt/payload-data/db` to `/var/lib/postgresql/data` for data persistence

#### Scenario: Production database security
- **WHEN** inspecting the production `docker-compose.yml`
- **THEN** the PostgreSQL service SHALL NOT have any `ports` mapping to the host
- **AND** database credentials SHALL be configurable via environment variables
