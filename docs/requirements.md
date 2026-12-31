# Requirements

What the full system should do. The prototype in this repository covers only part of this list; see the [README](../README.md#what-works).

Three roles use the system: Manager, Ground Staff and Ramp Staff.

## Functional requirements

### Flights

1. The website shall display all available flights to ramp staff members on the "Flight details" page.
2. The system shall allow ramp staff members to schedule flights on the "Airport Management" page.
3. The system shall allow ramp staff members to search for active flights by origin on the "Home" page.
4. The system shall allow ramp staff members to search for active flights by destination on the "Home" page.
5. The system shall allow ramp staff members to search for active flights by departure date on the "Home" page.
6. The system shall allow ramp staff members to search for active flights by arrival date on the "Home" page.
7. The website shall allow ramp staff members to view flight information in detail on the "Flight details" page.
8. The website shall allow ramp staff members to check-in for attendance on the "Home" page.
9. The website shall display all available flights to the manager on the "Flight details" page.
10. The system shall allow the manager to schedule flights on the "Airport Management" page.
11. The system shall allow the manager to search for active flights by origin on the "Home" page.
12. The system shall allow the manager to search for active flights by destination on the "Home" page.
13. The system shall allow the manager to search for active flights by departure date on the "Home" page.
14. The system shall allow the manager to search for active flights by arrival date on the "Home" page.
15. The website shall allow the manager to view flight information in detail on the "Flight details" page.
16. The website shall allow the manager to check in for attendance on the "Home" page.
17. The website shall display all available flights to ground staff members on the "Flight details" page.
18. The system shall allow ground staff members to schedule flights on the "Airport Management" page.
19. The system shall allow ground staff members to search for active flights by origin on the "Home" page.
20. The system shall allow ground staff members to search for active flights by destination on the "Home" page.
21. The system shall allow ground staff members to search for active flights by departure date on the "Home" page.
22. The system shall allow ground staff members to search for active flights by arrival date on the "Home" page.
23. The website shall allow ground staff members to view flight information in detail on the "Flight details" page.
24. The website shall allow ground staff members to check in for attendance on the "Home" page.
25. The website shall allow the manager to add flight information on the "Flight details" page.
26. The website shall allow the manager to update flight information on the "Flight details" page.

### Boarding gates

27. The system shall allow ramp staff members to add flight boarding gates by using gates' numbers on the "Airport Management" page.
28. The system shall allow ramp staff members to update flight boarding gates by using gates' numbers on the "Airport Management" page.
29. The system shall allow ramp staff members to view flight boarding gates' details on the "Airport Management" page.

### Baggage carousels

30. The system shall allow ground staff members to add baggage carousels by using carousels' numbers on the "Airport Management" page.
31. The system shall allow ground staff members to update baggage carousels by using carousels' numbers on the "Airport Management" page.
32. The system shall allow ground staff members to view baggage carousels' details on the "Airport Management" page.

### Aircraft stands

33. The system shall allow ramp staff members to add aircraft stands numbers on the "Airport Management" page.
34. The system shall allow ramp staff members to update aircraft stands numbers on the "Airport Management" page.
35. The system shall allow ramp staff members to view aircraft stands' details on the "Airport Management" page.

### Ground services

36. The website shall allow ramp staff members to report technical issues on the "Report Issues" page.
37. The website shall allow the manager to report technical issues on the "Report Issues" page.
38. The website shall allow ground staff members to report technical issues on the "Report Issues" page.
39. The website shall display the responsible employees in every area on the "Airport details" page for ramp staff members.
40. The website shall display the responsible employees in every area on the "Airport details" page for the manager.
41. The website shall display the responsible employees in every area on the "Airport details" page for ground staff members.

### Baggage status

42. The system shall allow ramp staff members to view the baggage status on the "Baggage" page.
43. The system shall allow the manager to view the baggage status on the "Baggage" page.
44. The system shall allow ground staff members to view the baggage status on the "Baggage" page.
45. The system shall allow ground staff members to update the baggage status on the "Baggage" page.

### Staff and equipment

46. The system shall allow the manager to assign employees' duties on the "Airport Management" page.
47. The system shall allow the manager to assign employee' shifts on the "Airport Management" page.
48. The system shall allow the ground staff to add ground equipment on the "Airport Management" page.
49. The system shall allow the ground staff to update ground equipment on the "Airport Management" page.
50. The system shall allow the ground staff to view ground equipment's details on the "Airport Management" page.
51. The system shall allow the manager to check employees' attendance on the "Airport Management" page.

### Work status

52. The system shall allow the manager to track employee operational status in real time on the "Airport Details" page.

### Alerts

53. The website shall notify ramp staff members of important events using push notification which pops up on top of all other website contents on users' devices.
54. The website shall notify the manager of important events using push notification which pops up on top of all other website contents on users' devices.
55. The website shall notify ground staff members of important events using push notification which pops up on top of all other website contents on users' devices.

### Reports

56. The system shall allow the manager to generate reports related to employees, attendance, schedules, leave, and internal operations on the "Reports and activity" page.

### Accounts, feedback and security

57. The system shall allow ramp staff members to create an account on the "Create Account" page.
58. The system shall allow ramp staff members to log in securely using Email only on the "Login" page.
59. The system shall allow the manager to create an account on the "Create Account" page.
60. The system shall allow the manager to log in securely using Email only on the "Login" page.
61. The system shall allow ground staff members to create an account on the "Create Account" page.
62. The system shall allow ground staff members to log in securely using Email only on the "Login" page.
63. The system shall record important user activities, including login attempts, data modifications, approvals, and deletions for the manager to view.
64. The website shall allow ramp staff members to send feedback to the website as anonymous on the "Send Feedbacks" page.
65. The website shall allow the manager to send feedback to the website as anonymous on the "Send Feedbacks" page.
66. The website shall allow ground staff members to send feedback to the website as anonymous on the "Send Feedbacks" page.
67. The website shall process the 2FA security process in every log-in session by sending emails to verify.

## Non-functional requirements

1. The system shall protect personal information and handle user's data according to applicable privacy regulations.
2. The system shall regularly back up important data and provide a mechanism for recovering data after system failures.
3. The system shall protect users using appropriate authentication, authorization, and encryption mechanisms.
4. The website shall support 6,000,000 concurrent users.
5. The website should load within 0.5 second for 97% of users.
6. The website shall support multiple operating systems (e.g. Linux, Windows, MacOS).
7. The website shall support multiple languages (e.g. Thai, English, Chinese, Spanish).
8. The website shall provide colorblind display mode.
9. The website shall support multiple interface themes display. (e.g. default, dark grey, dark blue, dark salmon)
10. The website shall be compatible with both computers and mobile devices.
11. The website shall support multiple web browsers (e.g. Brave, Firefox, Chrome).
12. The website shall support the screen reader for blind people.
