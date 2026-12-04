## 🪺 JobNest: Job & Internship Portal
A full-stack recruitment platform that connects candidates with employers. Candidates build a profile, upload a resume and apply to jobs and internships. Employers publish openings and manage applicants. Admins verify companies and moderate the platform.

**Live website (Vercel)**
https://frontend-bice-nu-fyyz0w7044.vercel.app/

**Backend API (Render)**
https://sem3-web-capstone-jobnest-backend-deploy.onrender.com

The backend runs on Render's free tier and sleeps after about 15 minutes idle. The first request can take 30 to 50 seconds to wake it up. Open the live site once and wait a moment.

## End-to-End Workflow
1. Candidate registers, completes the profile and uploads a resume
2. Employer registers and creates the company profile
3. Employer publishes a job or internship
4. Candidate searches and filters, opens the details and applies
5. Recruiter reviews the profile and resume, then shortlists, rejects or marks interview
6. Candidate gets a notification and tracks the status on "My applications"

## ✨ Features

**Authentication & roles**
Register as a Candidate or Employer; Admin is created through the seed script
JWT authentication, bcrypt password hashing, rate-limited auth routes
Protected routes on the frontend and role-based authorization on every backend endpoint
Separate dashboards for candidate, employer and admin
Suspended accounts are blocked from logging in

**Candidate**
Profile: headline, about, location, phone, skills, education, experience, GitHub / LinkedIn / portfolio links
PDF resume upload (max 2 MB, validated by file content, not just extension), view, replace, remove
Profile-completion progress bar
Search and filter jobs, then apply with a cover note
Duplicate applications are prevented
"My applications" page with a status tracker (applied → shortlisted → interview, or rejected), and the option to withdraw
Report a suspicious listing

**Employer**
Company profile: name, description, website, logo, industry, size, recruiter details
Create, edit, publish, close, draft and delete jobs and internships
Dashboard with live listings, applicant counts and pipeline stats
Applicant list per job with status filter tabs
Candidate detail page: full profile, cover note, resume PDF viewer
Shortlist / mark interview / reject, plus private recruiter notes

**Admin**
Platform statistics
Verify or reject companies (rejected companies are hidden from search)
Suspend or reactivate users
Review reported listings: dismiss reports or remove the listing
