School Management System – Complete Frontend Demo Specification
Product type: Integrated School Management ERP
Target market: Educational institutions in Bangladesh
Project scope: Interactive frontend demonstration
Objective: Demonstrate how a school can manage its academic, administrative, financial and operational activities through a single integrated platform.

The system will cover the complete student lifecycle, from admission to academic completion, as well as the school's internal business operations, employee management, financial activities and communication with parents.

This specification consolidates publicly documented features from your five reference platforms. The page structure, UI components and demonstration interactions are my translation of those features into a frontend specification, rather than claims about the exact interfaces of the existing products.

1. Competitor Research & Market Analysis
1.1 Reference platforms


School Management BD

schoolmanagementbd.com

Covers academic administration, admission CRM, attendance, examinations, OMR, finance, fixed assets, inventory, HR, payroll, library, transport, certificates, government reports and automation.
Reference for advanced ERP functionalities. 
School Management BD





Smart Academic System

schoolsoftware-bd.com

Covers student records, admission, grading, staff management, fee collection, attendance, reporting, access permissions and mobile applications.
Reference for everyday academic operations and parent engagement. 
#1 School ERP





Edura

edurabd.com

Covers student promotion, biometric attendance, examinations, seat plans, general accounting, fee waivers, certificates, homework, extracurricular activities and multi-branch management.
Reference for accounting, examination processing and integrated dashboards. 
Edura (এডুরা)+1





Schoobee

schoobeebd.com

Documents 23 modules covering academic operations, finance, HR, institutional resources, communication and online learning.
Reference for comprehensive institutional module structure. 
স্কুবি





School360

school360.com.bd

Covers digital attendance, admissions, student accounts, payroll, transport, lesson planning, integrated websites and student, teacher and guardian portals.
Reference for connected school services and digital communication. 
স্কুল৩৬০+1



1.2 Feature comparison
The following comparison is based on publicly available product documentation.

✓ Documented functionality · — Not explicitly verified in reviewed sources
Publicly documented feature coverageFeature	SMBD	SAS	Edura	Schoobee	S360
Student management					
Academic configuration		—			—
Online admission					
Digital attendance					
Biometric attendance					
Class routine	—				
Examination management					
Results & grading					
Online examination		—	—		—
OMR processing		—	—	—	—
Homework & lesson plans				—	
Student promotion	—	—		—	—
Fees management					
Online payment					
General accounting		—			
HR management		—			—
Payroll		—	—		
Inventory management		—	—		
Fixed asset management		—	—	—	—
Library management		—	—		—
Transport management		—	—		
Hostel management		—	—		—
SMS notification					
Email notification	—		—		
Parent/student portal					
Mobile application					
Website management	—	—			
Certificates & ID cards		—			—
Extracurricular activities	—	—		—	—
Government reporting		—	—	—	—
Multi-branch management	—	—			—
Roles & permissions	—				—
Support desk		—		—	—


SMBD: School Management BD · SAS: Smart Academic System · S360: School360
Sources: 

School Management BD+6

An unverified feature does not necessarily mean the product lacks it. The comparison is not a hands-on audit of authenticated software accounts.

2. Overall School Management System Architecture
The consolidated system can be organized into six functional areas.
School Management ERP
Centralized management platform
Academic Management
Admission, students, classes, attendance, exams and results

Financial Management
Fees, payments, accounting, assets and financial reports

Human Resources
Teachers, employees, leave, attendance and payroll

School Operations
Library, inventory, transport, hostel and activities

Communication & Portals
Parents, students, teachers, notices and messaging

Administration
Configuration, reports, users and permissions



The important aspect of this system is that modules are interconnected. A student's information should not need to be entered separately for attendance, examinations, fee collection, library membership and parent access.
3. System Users & Access Levels
The frontend demo will represent these operational roles. Roles such as accountant, librarian and transport manager are derived from the documented modules; their exact permission boundaries are not yet client-confirmed.
User role	Responsibilities
Super Admin	Complete system administration
School Owner / Director	Institutional oversight, financial and performance reports
Principal / Head Teacher	Academic supervision and approvals
Academic Coordinator	Classes, subjects, routines and examinations
Admission Officer	Applications and student enrollment
School Administrator	Daily administrative activities
Teacher	Attendance, homework, marks and lessons
Class Teacher	Assigned class and student monitoring
Accountant	Fees, accounts and financial reports
Cashier	Fee collection and receipts
HR Manager	Employees, leave and payroll
Librarian	Books, members and circulation
Store Manager	Inventory and assets
Transport Manager	Vehicles, routes and student assignments
Hostel Manager	Residential student management
Reception / Front Desk	Inquiries and communication
Student	Academic information and learning activities
Parent / Guardian	Child's attendance, fees, results and communication
Website Administrator	School website content management


4. Complete Sidebar & Module Structure
The following is the consolidated navigation architecture for the frontend demo. It separates operational modules so that users can easily understand and access their respective activities.
Dashboard




Academic Management


Academic Sessions

Classes & Sections

Subjects

Shifts & Versions

Teacher Assignments

Academic Calendar



Admission Management


Admission Overview

Admission Inquiries

Admission Configuration

Applications

Admission Test

Merit & Waiting List

Student Enrollment



Student Management


All Students

Student Registration

Student Profiles

Guardians

Student Promotion

Student ID Cards

Bulk Import



Attendance Management


Attendance Overview

Student Attendance

Staff Attendance

Leave Applications

Device Management

Attendance Reports



Class Routine


Class Routine

Teacher Routine

Period Configuration



Learning Management


Syllabus

Lesson Plans

Class Diary

Homework & Assignments

Online Classes



Examination & Results


Examination Setup

Exam Routine

Admit Cards

Seat Plans

Marks Entry

Result Processing

Result Publication

Report Cards

Tabulation Sheets



Online Examination


Question Bank

Online Exams

Exam Submissions

OMR Processing



Fees Management


Fees Overview

Fee Categories

Fee Structure

Fee Collection

Due Fees

Waivers & Fines

Online Payments

Receipts

Fee Reports



Accounting


Accounts Overview

Chart of Accounts

Vouchers

Income & Expenses

Cash & Bank

Budget

Financial Statements



Human Resources


Teachers

Employees

Designations & Grades

Work Rosters

Leave Management

Employee ID Cards



Payroll


Salary Structure

Allowances & Deductions

Monthly Payroll

Salary Payments

Payslips

Payroll Reports



Library


Book Catalogue

Library Members

Book Issue & Return

Overdue Books



Inventory & Store


Items

Suppliers

Stock Management

Requisitions

Stock Distribution

Store Sales

Stock Ledger



Asset Management


Asset Register

Asset Categories

Depreciation



Transport


Vehicles

Routes & Stops

Transport Schedule

Student Allocation

Vehicle Tracking



Hostel Management


Rooms & Beds

Hostel Residents

Seat Allocation

Meal Management

Roll Call

Gate Passes

Hostel Fees



Extracurricular Activities


Clubs

Events

Achievements

Student Portfolio



Documents & Certificates


Transfer Certificates

Testimonials

Certificates

Template Designer

Document Verification



Communication


Notice Board

SMS

Email

Push Notifications

Chat

Phonebook

Message Templates



Website Management


Pages

Page Builder

Content

Gallery

Menus

Admission Page



Reports & Analytics


Institution Overview

Academic Reports

Financial Reports

HR Reports

Operational Reports

Government Reports



AI & Automation


AI Reports

Student Progress Reports

Result Prediction

Parent Messages

Automation Rules



Administration


Institution Profile

Branch Management

Users

Roles & Permissions

General Settings

Import & Export

Security

Support Desk




5. Detailed Module-wise Functional Requirements
Module 01 — Dashboard
Purpose: Provide the school owner, principal and administration with a centralized overview of the institution.
Dashboard design preview
Institution Overview
Academic session 2027 · Main Campus


1,250
Total Students

68
Teachers & Staff

94.4%
Attendance Today

৳ 12.5L
Monthly Collection

৳ 2.5L
Outstanding Fees

86
New Admissions


Income vs. Expenses


Income

Expenses


৳0৳350K৳700K৳1M৳1.4MJulAugSepOctNovDec
















Today's Attendance
Present

1,180

Absent

70



Monthly Fee Status
Collected

৳12.5L

Outstanding

৳2.5L




Class-wise Student Distribution

04080120160IIIIIIIVVVIVIIVIIIIXX
















Upcoming Events

Annual Examination
10 December
Victory Day Program
16 December
Parent-Teacher Meeting
20 December

Attention Required

Pending applications

12


Outstanding fee accounts

115


Pending leave requests

5


Unsubmitted results

3




Illustrative frontend layout using fictional demonstration data.
Functional components
Section	Functionality
Overview cards	Students, teachers, employees, admissions, attendance, collection, dues
Attendance analytics	Daily and monthly attendance trends
Financial analytics	Income, expenses, fees and outstanding balances
Student analytics	Class-wise, section-wise and branch-wise distribution
Admission analytics	Applications, selected students and enrollments
Academic performance	Pass rate, examination performance and class comparison
Academic calendar	Examinations, holidays and school events
Notices	Recently published announcements
Attention required	Outstanding fees, pending applications and pending approvals
Branch comparison	Compare individual campuses
Quick actions	Register student, collect fee, take attendance, publish notice

Reference: Edura, Smart Academic System, Schoobee and School Management BD.

Module 02 — Academic Management
Purpose: Establish the academic structure upon which all other modules operate.
Page	Features & functionality
Academic Sessions	Create academic year, session dates, select current session, view previous sessions
Classes	Create and edit classes, class codes and academic levels
Sections	Create sections, assign sections to classes
Shifts	Configure morning and day shifts and operating hours
Versions & Mediums	Bangla version, English version and other configured mediums
Academic Groups	Science, Business Studies, Humanities, where applicable
Subjects	Subject name, code, class allocation and subject configuration
Teacher Assignments	Assign teachers to classes, sections and subjects
Student Categories	Student types, quota and classifications
Academic Calendar	Working days, holidays, events and examination dates
General Master Data	Blood groups, clubs, categories and reusable configuration lists

Academic hierarchy
Institution

Branch / Campus

Academic Session

Shift & Version

Class

Section

Students & Assigned Teachers


Attendance, fee allocation, admission, class routines and examinations use this academic configuration. 

স্কুবি+1


Module 03 — Admission Management
Purpose: Manage the admission process from initial inquiry to confirmed student registration.
3.1 Admission dashboard
Summary cards
Total inquiries
Total applications
Pending verification
Selected applicants
Waiting list
Confirmed admissions
Rejected applications
Admission fee collection

3.2 Admission CRM
Feature	Functionality
Inquiry registration	Record prospective student and guardian information
Inquiry source	Website, direct inquiry, referral and other configured sources
Follow-up management	Record follow-up communications
Inquiry history	View previous conversations and updates
Conversion tracking	Track inquiries that convert into admissions
Source analytics	Compare admission sources
SMS communication	Contact prospective guardians

Admission CRM is explicitly documented by School Management BD. 

School Management BD

3.3 Admission configuration
Feature	Functionality
Admission session	Select academic year
Class configuration	Select classes accepting applications
Application form	Configure admission application information
Application fee	Set application charges
Admission fee	Set enrollment charges
Admission test	Enable test-based admission
Direct admission	Process admissions without an examination
Admission status	Open or close applications

3.4 Admission application form
The frontend application form will contain the following information groups.
Section	Information
Student Information	Name, date of birth, gender, blood group, photograph
Academic Information	Applying class, session, shift, version, previous school and academic history
Guardian Information	Guardian name, relationship, phone, email and address
Address	Residential address
Documents	Photograph and supporting academic or admission documents
Payment	Application fee and payment status

The precise required documents and mandatory fields depend on the client's admission policy.
3.5 Application management
Search applications by applicant name, application ID or contact number. Filter by class, session, application status and payment status. Open application details, review uploaded documents, verify information, shortlist, reject or move applicants to a waiting list.
3.6 Admission examination
Create admission test schedule, generate admit cards, enter examination marks, process results, prepare merit lists and publish selected applicants.
3.7 Enrollment
Confirm selected students, allocate class and section, record admission fee, generate student ID, create student profile and provide portal access.
Complete admission workflow
Non-selected applicants may remain on the waiting list or be rejected.

স্কুবি+2

Module 04 — Student Management
Purpose: Maintain a complete digital record of every student throughout their academic lifecycle.
4.1 Student directory
All Students

 Add Student




All Classes

Student	Class	Roll	
Arif Hasan ST-27001	Class VISection A	01	
Nusrat Jahan ST-27002	Class VIISection B	12	
Tanvir Ahmed ST-27003	Class VIIISection A	05	
Sadina Rahman ST-27004	Class IXSection B	08	
Mehedi Islam ST-27005	Class XSection A	16	

Interactive sample: search, filter and open a student record. All records are fictional.
Student directory functionality
Feature	Functionality
Student list	All registered students
Search	Name, ID, roll and guardian contact
Filters	Session, branch, shift, class and section
Student registration	Manually create new student records
Bulk import	Excel/CSV import interface with record preview
Edit student	Update authorized profile information
Export	Export student information
PDF profile	Print student information
Student promotion	Promote students to a new class or academic session
ID cards	Generate individual or bulk student ID cards

4.2 Student 360° profile
This is the centralized student details page.
Profile tab	Information
Overview	Student identity, academic status and key performance indicators
Personal Information	Personal details and photograph
Academic Information	Class, section, roll, session and academic history
Guardians	Parent and guardian contact information
Attendance	Attendance summary and daily records
Examinations	Previous examination records
Results	Subject-wise marks, grades and report cards
Fees	Payment history, invoices and outstanding balances
Homework	Assigned homework and submission history
Library	Borrowed books and return dates
Transport	Assigned route and schedule
Hostel	Residential information, where applicable
Activities	Clubs, achievements and participation
Documents	Student documents and certificates

4.3 Student promotion workflow
Select current session and class → Select destination session and class → Select eligible students → Preview promotion → Confirm → View updated academic history.

স্কুবি+2

Module 05 — Attendance Management
Purpose: Monitor daily student, teacher and employee attendance and communicate attendance information to guardians.
5.1 Attendance overview
Total expected attendance, present, absent, late, approved leave, attendance percentage, class-wise attendance and attendance trends.
5.2 Student attendance
Student Attendance Register
Class VIII · Section A · Sample attendancePresent3


Absent1


Late1



Mark All PresentArif Hasan
Roll 01
Present


Nusrat Jahan
Roll 02
Present


Tanvir Ahmed
Roll 03
Absent


Sadina Rahman
Roll 04
Present


Mehedi Islam
Roll 05
Late


Save AttendanceInteractive frontend simulation. No data is transmitted.
5.3 Attendance functionality
Page	Functionality
Manual Attendance	Select date, class and section; mark individual or bulk attendance
Digital Attendance	View records from simulated biometric devices
RFID Attendance	Display card-based attendance records
Face Attendance	Demonstrate facial attendance interface with mock records
Entry & Exit Logs	Check-in and check-out times
Late Attendance	Identify late arrivals
Staff Attendance	Teacher and employee attendance
Leave Applications	Submit, review, approve or reject leave
Device Management	Device information, connection status and sample synchronization logs
Attendance Calendar	Individual monthly attendance calendar
Daily Report	Daily student and employee attendance
Monthly Report	Monthly attendance summary
Class-wise Report	Compare classes and sections
Absence Notification	Preview automatic guardian messages

Workflow
Attendance captured manually or through a device → Attendance register updated → Guardian notification → Student profile updated → Attendance dashboard and reports updated.

Biometric, RFID and facial attendance are represented by simulated logs in the frontend; actual recognition and hardware connectivity are outside the demo scope. 

স্কুবি+3


Module 06 — Class Routine Management
Purpose: Organize class schedules and teacher responsibilities.
Page	Functionality
Period Configuration	Define period name, start time, end time and breaks
Class Routine Builder	Create weekly routines by class and section
Teacher Allocation	Assign teachers to periods and subjects
Conflict Detection	Display overlapping teacher allocations
Class-wise Routine	View and print individual class routines
Teacher-wise Routine	View teachers' assigned schedules
Routine Publication	Publish updated routines to relevant portals
Routine Reports	Printable and downloadable schedules

Class routine layout
Weekly Class Routine
Class VIII — Section APeriod	Sun	Mon	Tue	Wed	Thu
9:00	Bangla	Math	English	Science	Math
10:00	Math	English	Bangla	ICT	Science
11:00	Science	Bangla	Math	English	ICT
12:00	Break	Break	Break	Break	Break
12:30	ICT	Science	Religion	Bangla	English
1:30	English	Religion	Science	Math	Bangla


Sample routine grid. Periods and working days remain configurable.

স্কুবি+1

Module 07 — Learning Management
Purpose: Manage teachers' daily academic activities and provide students and parents with learning information.
Submodule	Features & functionality
Syllabus	Class-wise and subject-wise syllabus, topic listing and coverage tracking
Lesson Planning	Weekly lesson plans, subject, topic, planned date, teacher and approval
Class Diary	Record topics taught in each period and attach notes or images
Homework	Create homework by class, section and subject
Assignments	Publish assignments, instructions, attachments and submission dates
Submission Tracking	View submitted and pending assignments
Homework Evaluation	Record grades and feedback
Online Classes	Schedule online learning sessions
Live Classes	Display Facebook Live, YouTube Live, Zoom or Google Meet links
Recorded Classes	View previously published class recordings
Learning Calendar	Display homework, classes and academic deadlines

Homework workflow
Teacher creates homework → Assigns class and subject → Publishes homework → Student views and submits → Teacher evaluates → Student and parent view feedback.

Edura (এডুরা)+3

Module 08 — Examination & Result Management
Purpose: Manage the full examination cycle from configuration to publication of results.
8.1 Examination configuration
Feature	Functionality
Examination types	Class test, midterm, half-yearly, annual and configurable examination types
Examination setup	Exam name, academic session, class and examination dates
Subject allocation	Select examination subjects
Marks configuration	Configure total marks, pass marks and assessment components
Grading configuration	Grade ranges, GPA and applicable grading rules
Grace marks	Configure institutional grace-mark rules
Exam routine	Subject-wise dates and times
Admit cards	Generate and preview individual or bulk admit cards
Seat plan	Assign examination seats and prepare printable seat plans
Blank mark sheets	Generate printable mark-entry sheets

8.2 Marks entry
Feature	Functionality
Subject-wise entry	Enter marks for students in the selected subject
Class-wise entry	Filter class and section
Bulk marks import	Import marks from Excel with preview
Marks validation	Highlight missing or invalid marks
Examination absence	Identify students absent from examinations
Grade preview	Display grades calculated from configured demonstration rules
Submission	Submit entered marks for result processing

8.3 Result processing
Process subject-wise grades, total marks, GPA, pass/fail status, class merit positions, combined examination results, and tabulation sheets. Review results before approval and publication.
Marks Entry — Mathematics
Annual Examination · Sample assessment structureStudent	Written	MCQ	Total
Arif Hasan	60/70	25/30	85
Nusrat Jahan	65/70	28/30	93
Tanvir Ahmed	52/70	20/30	72
Sadina Rahman	68/70	27/30	95
Mehedi Islam	48/70	22/30	70

Illustrative marks distribution only. Actual marks components and grading rules must follow the school's curriculum.
8.4 Result publication
Page	Functionality
Result Review	Verify processed results
Result Approval	Institution approves results
Result Publication	Publish to student and parent portals
Marksheet	Subject-wise marks and grades
Report Card	Student performance summary
Merit List	Student ranking based on configured rules
Tabulation Sheet	Class-wise consolidated marks and results
Combined Results	Combine multiple examination results
Performance Reports	Subject, class and individual performance analytics
Marksheet Designer	Customize printable result layouts

Examination workflow
Examination Configuration

Exam Routine & Admit Card

Seat Plan & Examination

Teacher Marks Entry

Result Processing

Review & Approval

Result Publication

Student & Parent Portal



স্কুবি+3

Module 09 — Online Examination & OMR
Purpose: Demonstrate digital examinations and automated assessment capabilities.
Page	Features & functionality
Question Bank	Subject-wise questions and answer options
Question Paper	Select questions and configure marks
Online Exam Setup	Exam title, class, subject, date, time and duration
Exam Publication	Make examinations available to selected students
Student Examination Interface	Questions, answer selection, previous/next navigation and timer
Submission	Manual submission and simulated submission on time expiry
Evaluation	Automatic MCQ scoring
Examination Results	Individual marks and grade summary
OMR Sheet	Printable OMR answer sheets
OMR Processing	Simulated camera or image upload interface and extracted marks preview
Result Integration	Transfer sample examination marks into the result module
Exam Monitoring	Display simulated tab-switch alerts

These functionalities are documented particularly by Schoobee and School Management BD. 

স্কুবি+1


6. Financial Management
Module 10 — Fees Management
Purpose: Manage the school's primary revenue collection, student payments and outstanding balances.
10.1 Fees dashboard
Fees Management Overview
Current month · Sample financial recordsTotal Payable৳15,00,000


Total Collected৳12,50,000


Outstanding Fees৳2,50,000


Collection Rate83.3%



Collection by payment method
Cash

৳5,00,000




bKash

৳4,00,000




Nagad

৳2,00,000




Bank

৳1,50,000





10.2 Fee configuration
Feature	Functionality
Fee Categories	Create and manage fee heads
Fee Structure	Class-wise and session-wise fee amounts
Fee Allocation	Allocate configured fees to students
Payment Frequency	Configure recurring or one-time charges
Due Dates	Configure payment deadlines
Waivers	Full or partial fee concession
Fines	Configure late-payment charges
Open Payments	Collect payments outside regular fee schedules

Example fee categories
These are configurable demo examples, not confirmed charges at the client's school.
Academic fees	Other school charges
Admission Fee	Transport Fee
Monthly Tuition Fee	Hostel Fee
Session Fee	Library Fee
Examination Fee	Books & Uniforms
Registration Fee	Other Service Charges

10.3 Fee collection counter
Collect Student Fees
Arif Hasan
ST-27001 · Class VI · Section A


Payable fee (৳)

Waiver (৳)

Late fine (৳)

Payment amount (৳)


Payment method
Cash

bKash

Nagad

Bank


Net payable

৳2,500

Payment amount

৳1,500

Remaining balance

৳1,000

Confirm Payment (Demo)Try changing the waiver, fine and payment amount. No real transaction takes place.
10.4 Fee management functionality
Page	Functionality
Fee Collection	Search student, select payable fees, record payment
Partial Payment	Record payments below the outstanding balance
Student Fee Ledger	Complete student fee history
Outstanding Fees	View and filter unpaid or partially paid fees
Waiver Management	Apply and view concessions
Fine Management	Apply and view late charges
Payment History	All recorded transactions
Online Payment	Simulate bKash, Nagad, Rocket, card or bank payment
Refunds	Record and display refunded amounts
Receipts	Generate, view, download and print money receipts
Due Reminder	Send simulated reminders to guardians
Daily Collection	Date-wise collection summary
Monthly Collection	Month-wise and class-wise collection summary
Payment Method Report	Collection breakdown by payment channel

Financial flow
Fee configuration → Student fee allocation → Payment collection → Receipt generation → Student fee ledger update → Accounts update → Guardian confirmation → Financial reports.

স্কুবি+3

Module 11 — Accounting Management
Student fee management and institutional accounting should remain separate modules because fee collection covers student transactions, whereas accounting covers the school's overall financial activities.
11.1 Accounting functionality
Page	Features & functionality
Accounting Dashboard	Income, expenses, cash, bank balance and financial trends
Chart of Accounts	Account groups and ledger accounts
Account Ledgers	Individual account transaction history
Voucher Management	Record and display accounting vouchers
Income	Fee and non-fee income records
Expenses	Record operational expenses
Cash Accounts	Cash transactions and balances
Bank Accounts	Bank transactions and balances
Cheque Register	Maintain cheque records
Cash Book	Daily cash receipts and payments
Fund Accounts	Maintain separate institutional fund records
Budget Management	Record budgets and compare actual expenditure
General Ledger	Consolidated ledger transactions
Trial Balance	Account-wise debit and credit balances
Income Statement	Income, expenditure and financial surplus or deficit
Balance Sheet	Assets, liabilities and accumulated funds/equity
Financial Reports	Monthly and annual reports with PDF/Excel output

Accounting voucher screens
A five-type voucher structure can be represented in the frontend as a UI convention for the documented voucher functionality.
Voucher type	Purpose
Receipt Voucher	Money received
Payment Voucher	Money paid
Contra Voucher	Transfers between cash and bank
Journal Voucher	Accounting adjustments
Refund Voucher / Entry	Record refund-related transactions

The exact accounting voucher taxonomy and posting rules have not been established for this client and should not be treated as confirmed.
Connected financial operations
Student Fee Collection


Payroll Payments


Store Sales


School Expenses


Asset Transactions


Hostel & Transport Fees




Central Accounting
Income, expenses, cash, bank and ledgers

Trial Balance


Income Statement


Balance Sheet




General accounts, vouchers, cash books, funds, budgets and financial statements are documented across Edura, Schoobee and School Management BD. The exact automatic posting mechanism remains outside the frontend specification. 

স্কুবি+2


7. Human Resource Management
Module 12 — Teachers & Employee Management
Purpose: Maintain all teacher and non-teaching employee information, responsibilities and employment records.
HR dashboard
Total employees, total teachers, non-teaching employees, employee attendance, employees on leave, pending leave applications and monthly payroll overview.
Functional requirements
Page	Features & functionality
Teacher Directory	List, search and filter teachers
Employee Directory	Manage teaching and non-teaching employees
Employee Registration	Create employee records
Employee Profile	Photograph, personal information, contact and employment details
Educational Information	Academic qualifications and supporting documents
Designations	Manage positions
Employee Grades	Configure staff grades
Teacher Assignments	Assign classes, sections and subjects
Employee ID Cards	Generate and print staff cards
Work Rosters	Configure working schedules
Working Hours	Employee work-hour configuration
Attendance Rules	Attendance and late-arrival rules
Leave Applications	Employee leave requests
Leave Approval	Review and approve or reject requests
Employee Attendance Reports	Daily and monthly attendance
Bulk Import	Import employee information from Excel

Employee profile tabs
Overview, personal information, employment information, academic qualifications, assigned classes, attendance, leave, payroll, documents and ID card.

স্কুবি+2

Module 13 — Payroll Management
Purpose: Manage teacher and employee salary calculation, salary records and payment information.
Page	Features & functionality
Payroll Dashboard	Monthly salary total, allowances, deductions and payment summary
Salary Structure	Designation-wise or grade-wise salary configuration
Salary Components	Basic pay, configured allowances and bonuses
Allowances	Manage employee allowances
Bonus Management	Record festival and other bonuses
Deductions	Attendance-related and other deductions
Monthly Payroll	Generate monthly salary sheet
Payroll Review	Review calculated salary information
Salary Payments	Record salary payment
Payslips	Generate individual employee payslips
Salary History	View previous payroll records
Payroll Reports	Monthly and annual salary reports

Example salary calculation
Interactive sample payroll calculationBasic salary (৳)

Allowances (৳)

Bonus (৳)

Deductions (৳)



Gross salary

৳30,000

Total deductions

৳1,000

Net salary৳29,000

Payroll workflow
Employee salary structure → Attendance and leave records → Allowances and deductions → Monthly salary sheet → Salary payment → Payslip → Financial records.

স্কুবি

8. Institutional Operations Management
Module 14 — Library Management
Purpose: Manage school library resources and book circulation.
Page	Features & functionality
Library Dashboard	Total books, available copies, issued books and overdue returns
Book Catalogue	Book title, author, subject, category and copies
Book Registration	Add and update book information
Library Members	Register students and teachers
Issue Books	Select member and book, assign return date
Return Books	Record book return
Active Issues	View currently borrowed books
Overdue Books	Identify books past their return date
Member History	Individual borrowing history
Library Reports	Book stock and circulation summary

Workflow: Book registration → Member selection → Book issue → Return-date tracking → Book return → Availability updated.

স্কুবি
Module 15 — Inventory & Store Management
Purpose: Manage the school's educational supplies, stationery, uniforms and operational resources.
Page	Features & functionality
Inventory Dashboard	Stock quantity, stock movements and low-stock alerts
Item Categories	Group institutional supplies
Item Master	Item name, code, category and quantity information
Suppliers	Supplier information and contact details
Stock Entry	Record received supplies
Stock Requisitions	Record requests for school supplies
Stock Distribution	Issue items to teachers and departments
Stock Returns	Record returned items
Stock Ledger	Item-wise movement history
Stock Labels	Generate QR-based inventory labels
Low-stock Alerts	Identify items requiring replenishment
Store Sales	Sell uniforms, books and other supplies
Sales Receipts	Generate store sales receipts
Store Profit Report	Sales revenue, cost and profit
Inventory Reports	Stock and consumption reports

Inventory workflow
Items received → Stock quantity updated → Requisition or distribution → Issue or return recorded → Stock ledger updated.
Store sales workflow
Select item → Select quantity → Record payment → Generate receipt → Update stock and sales records.

স্কুবি+1
Module 16 — Fixed Asset Management
Purpose: Maintain records of institutional assets and their financial value.
Page	Features & functionality
Asset Dashboard	Total assets, acquisition value, depreciation and book value
Asset Categories	Furniture, computers, equipment and other configurable categories
Asset Register	Asset identification, acquisition date and value
Asset Classification	Fixed and current asset classifications, where applicable
Asset Details	Individual asset information
Depreciation	Display depreciation calculations
Asset Valuation Report	Cost, accumulated depreciation and current book value

School Management BD explicitly documents asset classification, depreciation and book-value tracking. 

School Management BD

Module 17 — Transport Management
Purpose: Manage school transport services and student transport allocation.
Page	Features & functionality
Transport Dashboard	Vehicles, routes, assigned students and schedules
Vehicle Directory	Vehicle information
Route Management	Create and edit transport routes
Stops Management	Define pickup and drop-off points
Transport Schedule	Arrival and departure schedules
Student Allocation	Assign students to transport routes
Vehicle Location	Display simulated vehicle location
Arrival & Departure Updates	Notify guardians of transport movement
Transport Fees	Display assigned transport charges and payment records
Transport Reports	Route-wise students and allocation reports

Workflow: Configure vehicle and route → Set stops and schedule → Allocate students → Display transport information in parent portal.

Live GPS tracking is not part of the frontend demo and must be represented using sample location data. 

স্কুবি

Module 18 — Hostel Management
This module applies if the institution provides residential facilities.
Page	Features & functionality
Hostel Dashboard	Total rooms, beds, occupancy and available seats
Room Management	Room information
Bed Management	Room-wise bed availability
Resident Registration	Register residential students
Seat Allocation	Assign students to rooms and beds
Hostel Rules	Maintain residential rules
Responsible Staff	Assign hostel supervisors
Meal Management	Weekly meal menu
Night Roll Call	Residential attendance
Gate Pass	Record permission to leave and return
Hostel Fees	Residential fee records
Occupancy Report	Room-wise occupancy

Hostel Room Allocation
Sample occupancy viewRoom 101

3 occupied · 1 available

Room 102

2 occupied · 2 available

Room 103

4 occupied · 0 available

Room 104

0 occupied · 4 available


OccupiedAvailable


স্কুবি+1
Module 19 — Extracurricular Activities
Purpose: Manage student participation beyond academic examinations.
Page	Features & functionality
Clubs	Manage school clubs
Club Members	Assign students to clubs
Events	Create extracurricular events
Event Participation	Record participating students
Achievements	Record awards and achievements
Activity Certificates	Generate participation certificates
Certificate Verification	Verify certificates by serial number
Student Portfolio	View academic and extracurricular achievements

Examples of activities may include sports competitions, debates, science fairs and cultural programs. Edura documents clubs, events, achievements, certificates and student portfolios. 

Edura (এডুরা)


9. Documents & Communication
Module 20 — Documents & Certificate Management
Page	Features & functionality
Student ID Cards	Generate individual or bulk ID cards
Employee ID Cards	Generate staff cards
Admit Card	Examination admit card generation
Transfer Certificate	Create TC from student information
Testimonial	Generate student testimonials
Certificates	Generate academic and participation certificates
Marksheet Templates	Manage printable marksheet layouts
Template Designer	Customize document text, logo, colors and layout
Document Preview	Preview documents before printing
Document Verification	Public verification by QR code or serial number

Template designer components
Logo, institutional name, student photograph, student information, examination information, signature areas, document number, QR code and print preview.

Edura (এডুরা)+1
Module 21 — Communication Management
Purpose: Centralize communication between school administration, teachers, students and guardians.
Page	Features & functionality
Notice Board	Create and publish institutional announcements
Notice Attachments	Upload image or PDF attachments
Audience Selection	Target individual users, classes, sections or all users
SMS Campaign	Compose individual or bulk SMS
Email Communication	Send email notices and updates
Push Notifications	Display application notifications
Message Templates	Maintain reusable message templates
Attendance Alerts	Automatic attendance notification preview
Fee Reminders	Notify guardians about outstanding fees
Payment Confirmation	Payment receipt notification
Result Notifications	Examination result announcement
Phonebook	Search student, guardian and employee contact information
Direct Chat	Teacher and guardian communication
Class Discussion	Class or section-based discussion
Notification History	View sample communication records

Communication triggers

Student marked absent
Attendance alert to guardian



Payment recorded
Payment confirmation & receipt



Fee remains outstanding
Outstanding fee reminder



Result published
Examination result notification



Notice published
Announcement to selected audience



Homework assigned
New homework notification




স্কুবি+3

10. Separate User Portals
The school management system includes different operational interfaces for administration, teachers, students and guardians.

The public reference solutions document role-specific access and application experiences. For the frontend demo, these can be presented through responsive web portals instead of developing separate native mobile apps.
Module 22 — Teacher Portal
Teacher Workspace
Mathematics Teacher · Sample account

5
Classes Today

3
Assigned Sections

24
Pending Assignments


My Workspace
Attendance


Routine


Lesson Plan


Homework


Marks Entry


Class Diary


Messages


Leave


Payslips



Today's Classes
09:00 AM

Class VIII — Mathematics


10:00 AM

Class VII — Mathematics


11:30 AM

Class IX — Mathematics


Teacher portal functionality
Page	Functionality
Dashboard	Assigned classes and daily schedule
My Classes	Assigned classes, subjects and sections
Attendance	Record assigned student attendance
Class Routine	View personal teaching routine
Lesson Plans	Create and submit lesson plans
Class Diary	Record completed lessons
Homework	Create and publish homework
Assignments	Review submissions and grade
Marks Entry	Enter assigned examination marks
Online Exams	Prepare questions and examinations
Notices	View announcements
Communication	Communicate with students and guardians
Leave	Submit and track leave applications
Payslips	View salary slips
My Profile	Personal and employment information

Module 23 — Student Portal
Welcome backArif Hasan
Class VI · Section A

Attendance96%


Latest GPA4.75



Routine


Homework


Results


Online Exam


Library


Fees


Notices


Live Class


Profile



Upcoming Homework
Mathematics — Chapter 5
Submission: 10 December

Home
Calendar
Alerts
Profile


Student portal functionality
Page	Functionality
Dashboard	Academic overview
My Profile	Personal and academic information
Attendance	Daily and monthly attendance
Class Routine	Weekly class schedule
Homework	View assigned tasks
Assignments	Submit files and view feedback
Online Classes	Join scheduled classes
Online Examinations	Participate in scheduled examinations
Examination Routine	View upcoming examinations
Admit Card	View and download
Results	Examination marks and grades
Marksheet	View and download report cards
Fees	Payable fees and payment history
Library	Borrowed books and return dates
Activities	Student achievements
Notices & Messages	Institutional announcements

Module 24 — Parent / Guardian Portal
Parent PortalMy Child


Arif Hasan
Class VI · Section A


Today's attendancePresent
08:12 AM

Outstanding Fees৳1,500
December


Attendance


Results


Pay Fees


Homework


Routine


Teachers


Transport


Receipts


Notices



Recent Updates
Your child is present today
08:12 AM


New mathematics homework
Yesterday


Parent portal functionality
Page	Functionality
Child Profile	View child's academic information
Attendance	Attendance records and absence notifications
Results	Examination marks and academic progress
Homework	Daily homework and assignment information
Class Routine	Child's class schedule
Fees & Dues	Outstanding and paid fees
Online Payment	Simulated payment process
Money Receipts	View and download receipts
Notices	School announcements
Teacher Communication	Communicate with assigned teachers
Transport	Route, arrival and departure information
Hostel	Residential information, when applicable
Leave Application	Apply for student's leave
Notifications	Attendance, fees, result and school updates


স্কুবি+4

11. Website Management
Module 25 — Integrated School Website & CMS
Purpose: Manage the school's public-facing website from the institutional management system.
Public website pages
Page	Functionality
Home	School information, notices and admission highlights
About	Institutional information
Academic Information	Available classes and academic information
Teachers	Published teacher information
Admission	Online application form
Admission Results	Published merit and admission results
Notices	Public announcements
Academic Calendar	Published events and holidays
Examination Routine	Publicly available exam schedules
Results	Published result information
Gallery	School photographs
Contact	Institutional contact details
Document Verification	Verify issued documents
Portal Login	Entry point for authorized users

Website administrator
Page	Functionality
Page Manager	Create and edit website pages
Content Manager	Update text, images and documents
Gallery Manager	Manage photographs
Menu Manager	Configure website navigation
Website Templates	Select website layouts
Page Builder	Visual drag-and-drop page-building interface
Website Preview	Preview desktop and mobile layouts
Publishing	Publish sample website content
Notice Synchronization	Display published public notices
Admission Integration	Display online application form
Routine & Result Publication	Publish authorized academic information

Website pages should display only information intended for public access, not private student records.

School Management BD+3

12. Reports & Analytics
Module 26 — Central Reports & Analytics
Purpose: Provide the school owner and principal with a clear understanding of overall institutional performance.

This module will include a consolidated analytics dashboard supported by detailed reports.
26.1 Management analytics dashboard
School Performance Analytics
Sample institutional performance dataAttendance Rate94.4%


Examination Pass Rate92.5%


Fee Collection Rate83.3%


Monthly Surplus৳4.3L



Student Enrollment Trend

6008001K1.2K1.4K202220232024202520262027
















Class-wise Attendance

0%25%50%75%100%VIVIIVIIIIXX
















Examination Performance Trend

75%80%85%90%95%Class TestMidtermHalf-yearlyAnnual
















Monthly Expense Breakdown


Others

Rent

Salaries

Supplies

Utilities


















26.2 Complete report catalogue
Department	Reports
Admission	Inquiry report, application report, selection report, waiting list, admission conversion
Students	Student register, class-wise student list, section-wise list, promotion report
Attendance	Daily attendance, monthly attendance, absence report, late attendance, student history
Academic	Class routine, teacher routine, syllabus coverage, homework submission
Examinations	Marks sheet, merit list, tabulation sheet, subject performance, class performance, pass/fail report
Fees	Daily collection, monthly collection, outstanding fees, waivers, fines, payment methods, student fee ledger
Accounting	Income, expenses, cash book, bank ledger, trial balance, income statement, balance sheet, budget
HR	Employee directory, teacher assignment, attendance, leave and roster reports
Payroll	Monthly payroll, salary payments, allowances, bonuses, deductions
Library	Book stock, borrowed books, overdue books, member history
Inventory	Stock balance, distribution, consumption, requisitions, stock ledger
Store Sales	Sales records, revenue, cost and profit
Assets	Asset register, depreciation and valuation
Transport	Route-wise student list, allocation and schedule
Hostel	Occupancy, resident register and residential fees
Activities	Event participation, club membership and achievements
Communication	Notification and SMS records
Branches	Branch-wise institutional comparison

26.3 Government reporting
School Management BD also publicly documents government-oriented reports.
Report	Frontend functionality
BANBEIS Reports	Preview institution and student reporting data
EMIS Reports	Display institutional reporting interface
Stipend Lists	Generate sample eligible-student lists
Attendance Registers	Printable institutional attendance records
MPO-oriented Financial Reports	Cash book and financial reporting layouts
Board-format Tabulation	Examination tabulation-sheet preview

Government formats must be checked against applicable official requirements before production. No government submission or compliance certification is implied by the demo.

School Management BD+3

13. Advanced Features & Automation
Module 27 — AI & Automation
These features are included because School Management BD explicitly advertises them, rather than because they are assumed client requirements.
Feature	Frontend demo functionality
AI Report Generator	Enter a natural-language question and display a prepared sample report
Student Progress Reports	Generate illustrative academic progress summaries
Result Prediction	Display sample performance forecasts
At-risk Students	Display sample academic attention indicators
Parent Message Generator	Preview AI-generated communication
Smart Data Import	Upload interface, column mapping and preview
Automation Builder	Configure trigger, condition and action
Principal Daily Summary	Attendance, collections and outstanding fee summary
AI Marketing	Demonstrate content-generation workspace for admissions marketing
AI Security Monitoring	Display simulated security alerts
No-code Forms	Form builder and form preview

Example automation builder
Automation Rule Builder
When this happens

Student marked absent


Apply to

All students


Perform action

Send SMS to guardian

Save Sample Rule
AI functionality must be presented as simulated. No real predictions, security monitoring, autonomous marketing or AI-generated student assessments are performed in the frontend demo.

School Management BD

14. System Administration
Module 28 — Users, Settings & Configuration
Page	Features & functionality
Institution Profile	Name, logo, institutional address and contact information
Branch Management	Create and manage campuses
Branch Settings	Branch-specific configurations
User Management	Create, edit and manage system users
Roles	Define user roles
Permissions	Configure module-wise access
Password Management	Password reset interface
Security Settings	Two-factor authentication interface
Activity Logs	Display sample system activity
Academic Settings	Current academic year and general configuration
Language Settings	Bangla and English
Document Settings	Print layouts, logos and signature areas
SMS Settings	SMS templates and simulated credit balance
Payment Settings	Payment channel configuration interface
Notification Settings	Notification preferences
Module Configuration	Enable or disable applicable modules
Data Import	Upload and preview Excel/CSV data
Data Export	Export demonstration records
Support Desk	Submit and view support tickets

Example user permission interface
Roles & Permissions
Teacher
Module	View	Create	Edit	Approve
Students	[x]	[x]	[x]	[ ]
Admissions	[ ]	[ ]	[ ]	[ ]
Attendance	[x]	[x]	[x]	[ ]
Examinations	[x]	[x]	[x]	[ ]
Fees	[ ]	[ ]	[ ]	[ ]
Accounting	[ ]	[ ]	[ ]	[ ]
HR	[ ]	[ ]	[ ]	[ ]
Reports	[ ]	[ ]	[ ]	[ ]

Illustrative role configuration. Actual authorization is not enforced by this demo.

#1 School ERP+3

15. Complete End-to-End System Workflow
The key selling point of the management system is the relationship between all modules rather than the number of available pages.
15.1 Student lifecycle
Admission Management
Inquiry, application, selection and enrollment
Student Registration
Profile, guardian, ID and class allocation
Daily Academic Operations
Attendance, routine, lessons and homework
Financial Operations
Tuition fees, receipts and outstanding balance
Examination Management
Exams, marks, grades and results
Academic Performance
Report cards and performance history
Student Promotion
New class and academic session
Academic Completion
Certificates and transfer documents

15.2 Institutional operational workflow
Academic OperationsStudents, classes and results


Human ResourcesTeachers, staff and payroll


Financial OperationsFees, income and expenses


School ResourcesInventory, library and transport



Central Institutional Records


Management Analytics


User Portals




15.3 Cross-module relationships
When an operation occurs	Connected modules
Student admission confirmed	Student Management, Fees, Academic Management, Parent Portal
Student attendance recorded	Student Profile, Dashboard, Communication, Parent Portal
Teacher attendance recorded	HR, Payroll, Attendance Reports
Student pays fees	Fee Ledger, Receipts, Accounting, Parent Portal
Examination marks entered	Result Processing, Academic Reports
Results published	Student Profile, Student Portal, Parent Portal
Homework published	Student Portal, Parent Portal, Learning Calendar
Employee salary paid	Payroll, Accounting, Employee Profile
Book issued	Library Inventory, Student Profile
School supplies distributed	Inventory Ledger, Department Records
Uniform or book sold	Store Sales, Inventory, Accounting
Transport assigned	Student Profile, Transport, Fees
Hostel seat allocated	Student Profile, Hostel, Fees
Public notice published	Website, Student Portal, Parent Portal
Student promoted	Academic Records, Class Allocation, Session-based Operations


16. Frontend UI/UX Design Requirements
The following defines the presentation layer of the demo, not additional school business requirements.
16.1 Application layout
Desktop-first school ERP application layout concept
UI component	Requirement
Left Sidebar	Expandable grouped modules and submodules
Top Navigation	Branch, session, notifications and user profile
Breadcrumb	Current page location
Page Header	Page title, description and primary action
Summary Cards	Operational KPIs
Filter Bar	Contextual filters and search
Data Tables	Search, sorting, filtering and pagination
Detail Pages	Structured tabs for complex records
Drawers	Quick record previews and simple editing
Modal Forms	Confirmation and short entry forms
Full-page Forms	Admission, student registration and other complex records
Status Indicators	Payment, attendance, application and publication statuses
Charts	Operational and financial analytics
Calendar	Academic events, schedules and attendance
Print Preview	Receipts, reports, ID cards and certificates
Empty States	No records and no search results
Validation States	Invalid input, missing fields and duplicate records
Loading States	Skeletons and simulated processing
Feedback	Confirmation, success and error messages
Responsive Design	Desktop, tablet and mobile views

16.2 UI status configurations
These are demonstration states derived from the workflows and do not establish fixed institutional approval policies.
Process	Statuses
Admission	Submitted, Under Review, Selected, Waiting List, Rejected, Enrolled
Student	Active, Inactive, Promoted, Transferred, Completed
Attendance	Present, Absent, Late, Leave
Fees	Unpaid, Partially Paid, Paid, Overdue, Refunded
Payment	Pending, Successful, Failed
Examination	Scheduled, Ongoing, Completed
Result	Draft, Submitted, Approved, Published
Homework	Assigned, Submitted, Pending, Evaluated
Leave	Pending, Approved, Rejected
Payroll	Draft, Processed, Paid
Library	Available, Issued, Overdue, Returned
Hostel Bed	Available, Occupied
Notice	Draft, Published
Support Ticket	Open, In Progress, Resolved


17. Frontend Demo Technical Boundaries
Since your requirement is to build the frontend only, the demonstration should reproduce the user experience without implementing production infrastructure.
Functionality	Frontend demo behavior
Login	Demo authentication screen and role switching
Data Records	Fictional, interconnected mock data
Add & Edit	Update local application state
Search & Filters	Functional filtering of mock records
Form Validation	Client-side validation
Approval	Simulated status transitions
Dashboard	Charts calculated from demonstration records
Payments	Simulated successful, pending and failed payments
Accounting	Display internally consistent sample transactions and reports
Biometric Attendance	Simulated device records
Facial Recognition	Interface preview without collecting biometric data
GPS Tracking	Simulated vehicle movement or fixed sample positions
Notifications	In-app notification preview
SMS & Email	Simulated message history, no actual sending
PDF Documents	Printable frontend document previews
Excel Import	File selection, mapping and data preview
AI	Prepared sample outputs clearly identified as simulations
Online Examinations	Local interactive questions and simulated scoring
User Permissions	Simulated role-dependent navigation
Data Persistence	In-memory state or local browser storage for sample records

Outside the scope
Production databases, backend APIs, server infrastructure, secure authentication, actual payment gateways, real biometric integrations, live GPS integrations, SMS gateways, production AI integrations and automated government submissions.

18. Client Demonstration Scenario
To demonstrate how the system works as a complete platform, the following scenario connects its major modules using one fictional student.
1. School Owner Dashboard
   
   Show student strength, attendance, revenue, expenses, outstanding fees and academic performance.
2. Admission Application
   
   Open an online application, review the student's information and confirm enrollment.
3. Student Management
   
   Open the generated student profile, guardian details, class assignment and ID card.
4. Attendance Management
   
   Switch to the teacher workspace, record attendance and display the guardian notification.
5. Academic Activities
   
   Show the class routine, assign homework and display it in the student portal.
6. Fee Collection
   
   Collect a tuition payment, generate a receipt and update the student's outstanding balance.
7. Accounting
   
   Show the collected amount reflected in the sample income record and financial dashboard.
8. Examination & Result
   
   Enter marks, process results, approve and publish the report card.
9. Parent Portal
   
   Show the same child's attendance, homework, examination result, fee status and receipt.
10. Institutional Operations
    
    Demonstrate teacher payroll, library, inventory, transport and applicable hostel operations.
11. Management Reports
    
    Return to the owner dashboard and show the institution's consolidated financial and academic information.


19. Final Product Scope Summary
Functional modules & portals28

Reference platforms5

Operational user roles19

Development scopeFrontend



Academic Management

9




Financial Management

2




Human Resources & Payroll

2




Institutional Operations

6




Documents & Communication

2




User Portals

3




Website Management

1




Reports & Analytics

1




AI & Automation

1




System Administration

1





20. Research Sources & Verification Limitations
The specification is based on the following publicly accessible documentation:
Platform	Research source
School Management BD	Product features and advanced capabilities
Smart Academic System	Product features
Edura	Detailed module and package documentation
Schoobee	Complete module catalogue
Schoobee	Demo login
School360	Product overview
School360	Detailed software features

Research limitations: I reviewed the publicly accessible feature documentation and individual module pages. I did not authenticate into the vendors' private administrative systems. School Management BD's direct page extraction was limited, so I used its indexed product documentation for detailed features. That documentation also confirms website management and multi-branch support, which were not marked as verified in the initial comparison matrix.

The client's school type, curriculum, grading rules, fee structure, approval hierarchy, number of branches, transport availability and hostel facilities have not been confirmed. No specific institutional policy has therefore been established as a requirement. The sample screens, navigation hierarchy, roles, fields and mock workflows are frontend design decisions based on the documented market capabilities.

The intended deliverable is a complete, interconnected School Management ERP frontend prototype — not merely an attendance or student information system. It should allow your client to experience how academic administration, financial management, human resources, operational resources and parent communication can work together through a single platform.