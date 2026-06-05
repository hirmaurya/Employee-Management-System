# Employee Management System

A full-stack Employee Management System developed using Angular and ASP.NET Core Web API. The application enables efficient management of employee records through a user-friendly interface and RESTful backend services.

## Features

* Add new employees
* View employee details
* Update employee information
* Delete employee records
* Responsive user interface
* REST API integration
* Form validation
* Employee data management

## Tech Stack

### Frontend

* Angular
* TypeScript
* HTML
* CSS
* Angular Router
* Angular Services

### Backend

* ASP.NET Core Web API
* C#
* Entity Framework Core
* SQL Server

## Project Structure

```text
Employee-Management-System/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── angular.json
│   └── package.json
│
└── backend/
    ├── Controllers/
    ├── Models/
    ├── Data/
    ├── Program.cs
    └── appsettings.json
```

## Installation

### Clone Repository

```bash
git clone https://github.com/hirmaurya/Employee-Management-System.git
cd Employee-Management-System
```

### Frontend Setup

```bash
cd frontend
npm install
ng serve
```

Frontend will run on:

```text
http://localhost:4200
```

### Backend Setup

```bash
cd backend
dotnet restore
dotnet run
```

Backend API will run on:

```text
https://localhost:5001
```

## API Operations

* GET Employees
* GET Employee by ID
* POST Create Employee
* PUT Update Employee
* DELETE Employee

## Learning Outcomes

* Full-stack application development
* Angular component-based architecture
* RESTful API development
* Frontend and backend integration
* Database connectivity using Entity Framework Core
* CRUD operation implementation

## Future Enhancements

* JWT Authentication
* Role-Based Access Control
* Search and Filtering
* Pagination
* Dashboard Analytics
* Employee Attendance Module

## Author

**Hir Maurya**

GitHub: https://github.com/hirmaurya
