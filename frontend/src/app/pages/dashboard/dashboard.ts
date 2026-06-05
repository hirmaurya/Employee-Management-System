import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, OnDestroy {

  totalEmployees = 0;
  totalDepartments = 0;
  activeEmployees = 0;
  inactiveEmployees = 0;

  recentEmployees: any[] = [];

  isLoading = true;

  refreshInterval: any;

  barChartData: any = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Employees'
      }
    ]
  };

  doughnutChartData: any = {
    labels: ['Active', 'Inactive'],
    datasets: [
      {
        data: [0, 0]
      }
    ]
  };

  barChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        labels: {
          color: 'white',
          font: {
            size: 14
          }
        }
      }
    },

    scales: {

      x: {
        ticks: {
          color: 'white',
          maxRotation: 20,
          minRotation: 20
        },
        grid: {
          color: 'rgba(255,255,255,0.08)'
        }
      },

      y: {
        beginAtZero: true,
        ticks: {
          color: 'white'
        },
        grid: {
          color: 'rgba(255,255,255,0.08)'
        }
      }
    }
  };

  doughnutChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'white',
          font: {
            size: 14
          }
        }
      }
    }
  };

  constructor(private api: ApiService) {
    Chart.register(...registerables);
  }

  ngOnInit(): void {

    this.loadDashboardData();

    this.refreshInterval = setInterval(() => {
      this.loadDashboardData();
    }, 30000);
  }

  ngOnDestroy(): void {
    clearInterval(this.refreshInterval);
  }

  loadDashboardData(): void {

    this.isLoading = true;

    this.api.getDepartments().subscribe({

      next: (departments: any[]) => {

       const activeDepartments = departments;
        this.totalDepartments = activeDepartments.length;

        const activeDepartmentIds = activeDepartments.map(
          (dept: any) => dept.departmentId
        );

        this.api.getEmployees().subscribe({

          next: (res: any[]) => {

            console.log('ACTIVE DEPARTMENT IDS:', activeDepartmentIds);

console.log(
  'EMPLOYEE DEPARTMENT IDS:',
  res.map((x: any) => x.departmentId)
);

const filteredEmployees = res.filter(
  (emp: any) => {

    const employeeDeptId =
      emp.departmentId
        ?.toString()
        .padStart(5, '0');

    console.log(
      'CHECKING:',
      employeeDeptId
    );

    return activeDepartmentIds.includes(
      employeeDeptId
    );
  }
);

console.log(
  'FILTERED EMPLOYEES:',
  filteredEmployees
);

            this.totalEmployees = filteredEmployees.length;

            this.activeEmployees = filteredEmployees.filter(
              (emp: any) =>
                emp.isActive == 1 ||
                emp.IsActive == 1 ||
                emp.isActive === true ||
                emp.IsActive === true
            ).length;

            this.inactiveEmployees =
              filteredEmployees.length -
              this.activeEmployees;

            this.recentEmployees = [...filteredEmployees]
              .sort((a, b) => b.employeeId - a.employeeId)
              .slice(0, 5);

            const departmentMap: any = {};

            filteredEmployees.forEach((emp: any) => {

              const isEmployeeActive =
                emp.isActive == 1 ||
                emp.IsActive == 1 ||
                emp.isActive === true ||
                emp.IsActive === true;

              if (isEmployeeActive) {

                const dept = (
                  emp.departmentName || 'Unknown'
                )
                .trim()
                .toLowerCase()
                .replace(/\b\w/g,
                  (char: string) =>
                    char.toUpperCase()
                );

                if (departmentMap[dept]) {
                  departmentMap[dept]++;
                } else {
                  departmentMap[dept] = 1;
                }
              }
            });

            this.barChartData = {
              labels: Object.keys(departmentMap),
              datasets: [
                {
                  data: Object.values(departmentMap),
                  label: 'Employees',
                  backgroundColor: [
                    '#4F46E5',
                    '#06B6D4',
                    '#10B981',
                    '#F59E0B',
                    '#EF4444',
                    '#8B5CF6',
                    '#EC4899',
                    '#14B8A6'
                  ],
                  borderRadius: 8
                }
              ]
            };

            this.doughnutChartData = {
              labels: ['Active', 'Inactive'],
              datasets: [
                {
                  data: [
                    this.activeEmployees,
                    this.inactiveEmployees
                  ],
                  backgroundColor: [
                    '#22C55E',
                    '#EF4444'
                  ]
                }
              ]
            };

            this.isLoading = false;
          },

          error: (err) => {

            console.error(
              'Dashboard employee load error:',
              err
            );

            this.isLoading = false;
          }
        });
      },

      error: (err) => {

        console.error(
          'Dashboard department load error:',
          err
        );

        this.isLoading = false;
      }
    });
  }

  exportEmployees(): void {

    this.api.exportEmployees().subscribe((res: Blob) => {

      const url = window.URL.createObjectURL(res);

      const a = document.createElement('a');

      a.href = url;
      a.download = 'Employees.xlsx';

      a.click();

      window.URL.revokeObjectURL(url);
    });
  }

  exportDepartments(): void {

    this.api.exportDepartments().subscribe((res: Blob) => {

      const url = window.URL.createObjectURL(res);

      const a = document.createElement('a');

      a.href = url;
      a.download = 'Departments.xlsx';

      a.click();

      window.URL.revokeObjectURL(url);
    });
  }
}