### Fund Data Management — Backend + Frontend (this repo)

The solution uses the **existing** `backend` (Express) and `frontend` (Angular) folders.

#### Running the application

1. **Backend** (API and data file):
   ```bash
   cd backend
   npm install
   npx tsc
   node dist/index.js
   ```
   Server runs at [http://localhost:3000](http://localhost:3000). Data is read/written to `backend/data/funds_data.json`.

2. **Frontend** (Angular; use a second terminal):
   ```bash
   cd frontend
   npm install
   npm start
   ```
   App runs at [http://localhost:4300](http://localhost:4300). Proxy forwards `/api` to the backend.

3. Open the frontend URL and click **Go to Admin — Fund Data Table** (or go to `/admin`).

#### API (backend)

- `GET /api/funds` — All funds
- `GET /api/funds/:id` — Single fund (404 if not found); `id` = array index (0-based)
- `PATCH /api/funds/:id` — Update fund (writes to JSON file)
- `DELETE /api/funds/:id` — Delete fund (writes to JSON file)

#### Views (frontend)

- **/admin** — Admin Data Table: table with all funds, filters (name, currency, strategy, geography, manager, vintage/fund size min–max), sortable columns (asc/desc). Name links to detail view; pencil icon links to edit view.
- **/fund/:id** — User-facing fund detail (all fields in a card layout).
- **/admin/edit/:id** — Admin edit: all fields editable, auto-save on blur, delete with confirmation.

---

### ✅ TODO (original)

We are evaluating you based on your front-end and back-end capabilities. Please complete the task to the best of your abilities.

#### Components to Implement

You are expected to create at least **three components**:

---

#### 1. Admin Data Table View

- Create an API function that fetches data from `backend/data/funds_data.json`.
- Display the data in a table format.
- Create Filters for each property in the dataset to be able to get select values.
- Allow the admin to sort the dataset in the table; organizing by least to greatest, greatest to least.. etc
- Style the table using your best UI/UX judgment.
- When clicking on the **Name** of a data point, navigate to the **User Facing Data View**.
- Include an edit icon (e.g., a pencil) that navigates to the **Admin Edit View**.

---

#### 2. User Facing Data View

- Create an API function to fetch a **single data point** from `backend/data/funds_data.json`.
- Display all available information for that data point.
- Style the view using your best UI/UX judgment.

---

#### 3. Admin Edit View

- Create an API function to fetch and edit a **single data point** from `backend/data/funds_data.json`.
- Allow the admin to **edit** and **delete** the data.
- Automatically save changes when the admin finishes editing.
- Design the view using your best UI/UX judgment.
- You may implement this as a **separate page** or a **modal/dialog** (e.g., MatDialog).

---

### Submission

- Leave following information in the [Notes](#notes) sections below
    - Your name
    - Your email
    - Any message you want us to consider regarding to this project.

1. Clone this repository
2. Create your own private GitLab/GitHub repository
3. Push your solution there
4. Send us the repository link

### Notes
- Name:   [Your Name]
- Email:  [Your Email]
- Message: [Any context you want the evaluators to know] 
