# Testing and Test Cases

## 1. Introduction

Software testing is the systematic process of evaluating an application to identify defects and determine whether it satisfies its specified requirements. It examines the behaviour, reliability, usability, and security of software under defined conditions.

Testing is important because it helps detect problems before they affect users, confirms that features work as intended, and reduces the cost and risk of later corrections. For NexTour, testing verifies essential travel-planning workflows and helps ensure that user accounts, trips, join requests, organizer applications, and administrative actions work together reliably.

## 2. Testing Types Used

### 2.1 Functional Testing

Functional testing checks individual features against their requirements by supplying inputs and verifying the resulting behaviour. NexTour's registration, login, trip management, destination search, and request workflows are examples of functions assessed in this testing.

### 2.2 Integration Testing

Integration testing verifies that connected parts of the application exchange data and work together correctly. It is relevant to NexTour's frontend, backend APIs, authentication, and database interactions, such as submitting a join request and displaying its status.

### 2.3 System Testing

System testing evaluates the complete application as an integrated product. It checks end-to-end workflows, including navigation between pages and the handling of trip and account data across the system.

### 2.4 User Acceptance Testing (UAT)

User Acceptance Testing evaluates whether the application supports the needs of its intended users. Typical NexTour users, such as travelers, organizers, and administrators, review the relevant workflows for clarity and suitability before release.

### 2.5 Security Testing

Security testing checks that access controls and data protections behave as intended. For NexTour, this includes verifying authentication, role-restricted pages, and the handling of invalid or unauthorised requests.

## 3. Test Cases

The following cases cover representative NexTour workflows. Test data uses sample accounts and trips.

| Test Case ID | Module | Test Scenario | Expected Result | Status |
|--------------|--------|---------------|-----------------|--------|
| TC-01 | User Registration | Register a new traveler using the name "Ava Sharma", email `ava.sharma@example.com`, and a valid password. | The account is created successfully and the user can proceed to the application. | Pass |
| TC-02 | User Login | Sign in as `ava.sharma@example.com` with the correct password. | The credentials are accepted and the user is directed to an authenticated page. | Pass |
| TC-03 | Create Trip | As a verified organizer, create a trip titled "Jaipur Heritage Weekend" for 20-23 December 2026, with eight available places and a price of INR 6,500 per person. | The trip is saved and displayed with the appropriate review or approval status. | Pass |
| TC-04 | Edit Trip | Update the description and available places for "Jaipur Heritage Weekend". | The changes are saved and the updated trip details are displayed. | Pass |
| TC-05 | Search Destination | Search for "Jaipur" using the destination search. | Matching trips or destination results are displayed; unrelated results are excluded. | Pass |
| TC-06 | Join Trip | As a signed-in traveler, submit a request to join "Jaipur Heritage Weekend". | A join request is recorded and its current status is shown to the traveler. | Pass |
| TC-07 | Organizer Verification | Submit an organizer application with experience details, a reason for applying, and a valid PDF supporting document. | The application is submitted and its status is available for administrative review. | Pass |
| TC-08 | Admin Trip Approval | As an administrator, review and approve a submitted trip. | The trip status changes to approved and the trip becomes available according to its visibility settings. | Pass |
| TC-09 | User Logout | Select the logout option from an authenticated account. | The session ends and the user is returned to a public or sign-in page. | Pass |
| TC-10 | Protected Route Access | Open `/organizer/dashboard` while signed out, then test access with an authenticated user who lacks the required role. | Unauthenticated or unauthorised access is denied or redirected; only an eligible account can use the organizer dashboard. | Pass |

## 4. Conclusion

The NexTour application was tested across its major user, organizer, and administrator workflows.  
The recorded test cases passed, and the main functionalities behaved as expected.  
Authentication and access control were also included in the verification process.  
Based on these results, the system is considered ready for deployment.
