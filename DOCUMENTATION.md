# 📘 Healthy Chef Invoice Generator — Full Documentation

---

## 📁 Project Structure

```
healthyChefInvoiceGenerator/
├── Backend/                   # Node.js + Express + MongoDB API
│   ├── config/
│   │   └── db.js              # MongoDB connection setup
│   ├── controllers/
│   │   ├── itemController.js  # Item CRUD logic
│   │   └── invoiceController.js # Invoice save + retrieval logic
│   ├── models/
│   │   ├── Item.js            # Mongoose schema for menu items
│   │   └── Invoice.js         # Mongoose schema for full invoices
│   ├── routes/
│   │   ├── itemRoutes.js      # Express router for /api/items
│   │   └── invoiceRoutes.js   # Express router for /api/invoices
│   ├── .env                   # Environment variables (MONGO_URI, PORT)
│   └── server.js              # Entry point — Express app setup
│
└── Frontend/                  # React + Vite + shadcn/ui
    └── src/
        ├── components/
        │   ├── items/
        │   │   ├── ItemForm.jsx      # Create/Edit item form
        │   │   ├── ItemTable.jsx     # Items list with actions
        │   │   ├── PriceInput.jsx    # Currency input field
        │   │   └── VariantInput.jsx  # Dynamic variants list
        │   ├── invoice/
        │   │   ├── InvoiceHeader.jsx # Healthy Chef logo + title
        │   │   ├── InvoiceMeta.jsx   # Invoice number, dates
        │   │   ├── CustomerForm.jsx  # Customer detail fields
        │   │   ├── LineItems.jsx     # Dynamic line item rows (Module 3)
        │   │   └── InvoiceSummary.jsx # Live totals panel
        │   └── ui/                   # shadcn/ui primitives
        │       ├── button.jsx
        │       ├── card.jsx
        │       ├── input.jsx
        │       ├── label.jsx
        │       ├── table.jsx
        │       ├── dialog.jsx
        │       ├── select.jsx
        │       ├── separator.jsx
        │       └── badge.jsx
        ├── lib/
        │   ├── utils.js         # shadcn cn() utility
        │   └── generatePDF.js   # jsPDF invoice PDF builder
        ├── pages/
        │   ├── items/
        │   │   ├── ItemsList.jsx  # Page: /items
        │   │   ├── ItemCreate.jsx # Page: /items/new
        │   │   └── ItemEdit.jsx   # Page: /items/edit/:id
        │   ├── invoice/
        │   │   └── InvoiceCreate.jsx # Page: /invoice/new
        │   └── invoices/
        │       └── InvoiceHistory.jsx # Page: /invoices (Module 5)
        ├── App.jsx              # Router + nav shell
        └── main.jsx             # App entry — BrowserRouter wrap
```

---

## ⚙️ Backend

### 🚀 Entry Point — `server.js`

```
start
  │
  ├─ dotenv.config()        → loads .env variables
  ├─ connectDB()            → connects to MongoDB Atlas
  ├─ express.json()         → parses incoming JSON bodies
  ├─ cors()                 → allows cross-origin requests
  ├─ /api/items    → itemRoutes
  └─ /api/invoices → invoiceRoutes
```

The server boots on port `5000` (or `process.env.PORT`).

---

### 🗄️ Database Connection — `config/db.js`

Uses Mongoose to connect to MongoDB Atlas using the URI in `.env`.

```js
mongoose.connect(MONGO_URI, { dbName: 'invoice-db' });
```

On failure, the process exits immediately.

---

### 📦 Models

#### `models/Item.js`

```
Item
├── name        String (required)
├── price       Number (required)
└── variants[]
    ├── name          String
    └── priceAddition Number
```

Used for the product catalog. Items are selected when building line items on an invoice.

#### `models/Invoice.js`

```
Invoice
├── customer
│   ├── fullName  String (required)
│   ├── phone     String
│   ├── email     String
│   └── billingAddress String
├── meta
│   ├── invoiceNumber String (required)
│   ├── invoiceDate   String (required)
│   └── dueDate       String
├── lineItems[]
│   ├── itemId        ObjectId → ref: Item
│   ├── name, price, quantity
│   ├── gst           Number (0/5/12/18%)
│   ├── discount      Number
│   ├── discountType  'percent' | 'absolute'
│   └── base, discountAmt, gstAmt, rowTotal  ← computed & stored
├── subtotal      Number
├── totalDiscount Number
├── totalGst      Number
└── grandTotal    Number
```

---

### 🎮 Controllers

#### `controllers/itemController.js`

| Function | Method | Route | Description |
|---|---|---|---|
| `getItems` | GET | `/api/items` | Returns all items |
| `getItem` | GET | `/api/items/:id` | Returns single item |
| `setItem` | POST | `/api/items` | Creates an item |
| `updateItem` | PUT | `/api/items/:id` | Updates an item |
| `deleteItem` | DELETE | `/api/items/:id` | Deletes an item |

#### `controllers/invoiceController.js`

| Function | Method | Route | Description |
|---|---|---|---|
| `createInvoice` | POST | `/api/invoices` | Saves invoice; recomputes all totals server-side |
| `getInvoices` | GET | `/api/invoices` | Returns all invoices (sorted newest first) |
| `getInvoice` | GET | `/api/invoices/:id` | Returns a single invoice |

> **Important:** Totals (subtotal, discount, GST, grandTotal) are always recalculated server-side on `POST /api/invoices` to ensure data integrity, regardless of what the frontend sends.

---

### 📦 Backend Packages

| Package | Why it's used |
|---|---|
| `express` | Web framework — handles routing, middleware, HTTP req/res |
| `mongoose` | ODM (Object Document Mapper) for MongoDB — schemas, queries |
| `cors` | Enables cross-origin requests from the frontend (port 5173 → 5000) |
| `dotenv` | Loads `.env` file variables (MONGO_URI, PORT) into `process.env` |
| `nodemon` *(dev)* | Auto-restarts server on file changes during development |

---

## ⚛️ Frontend

### 🔌 Entry — `main.jsx`

```jsx
<BrowserRouter>    ← enables client-side routing
  <App />
</BrowserRouter>
```

`BrowserRouter` from `react-router-dom` wraps the entire app so any component can use `<Link>`, `useNavigate()`, `useParams()`.

---

### 🧭 App Shell — `App.jsx`

Defines the top navigation bar and all page routes:

```
/               → Welcome page (landing)
/items          → ItemsList page
/items/new      → ItemCreate page
/items/edit/:id → ItemEdit page
/invoice/new    → InvoiceCreate page
/invoices       → InvoiceHistory page (Module 5)
```

The nav bar uses `NavLink` from `react-router-dom` to automatically apply active styles to the current route.

---

### 📦 Frontend Packages

| Package | Why it's used |
|---|---|
| `react` + `react-dom` | Core React library |
| `vite` | Lightning-fast dev bundler + HMR |
| `react-router-dom` | Client-side routing (`/items`, `/invoice/new`, etc.) |
| `tailwindcss` v4 | Utility CSS framework for styling |
| `@tailwindcss/vite` | Vite plugin to process Tailwind v4 |
| `shadcn` | CLI to generate pre-built accessible UI components |
| `radix-ui` | Headless primitives used internally by shadcn components |
| `lucide-react` | Icon set (Trash2, Plus, Download, etc.) |
| `class-variance-authority` | Used by shadcn for variant-based className merging |
| `clsx` + `tailwind-merge` | Conditional class name utilities |
| `jspdf` | Generates PDF files in the browser |
| `jspdf-autotable` | Plugin for jsPDF to render beautiful data tables |
| `uuid` | Unique ID generation |
| `@fontsource-variable/inter` | Self-hosted Inter variable font |
| `tslib` | TypeScript runtime helpers (required by some shadcn deps) |

---

## 🔄 UI + Data Flow

### Module 1 — Item Management

```
/items
  └─ useEffect → GET /api/items → setItems([...])
       └─ ItemTable renders rows
            ├─ ✏️ navigate('/items/edit/:id')
            └─ 🗑️ DELETE /api/items/:id → remove from state

/items/new
  └─ ItemForm (name, price, variants)
       └─ Submit → POST /api/items → navigate('/items')

/items/edit/:id
  └─ useEffect → GET /api/items/:id → setInitialData(item)
       └─ ItemForm pre-filled
            └─ Submit → PUT /api/items/:id → navigate('/items')
```

---

### Module 2 — Invoice Metadata & Customer

```
/invoice/new  (InvoiceCreate.jsx)
  ├─ useState: customer { fullName, phone, email, billingAddress }
  ├─ useState: meta { invoiceNumber, invoiceDate, dueDate }
  │
  ├─ InvoiceHeader    → Branding display
  ├─ InvoiceMeta      → Two-way bound meta fields
  └─ CustomerForm     → Two-way bound customer fields
```

---

### Module 3 — Line Items & Live Math

```
LineItems.jsx
  ├─ useEffect → GET /api/items → setCatalog([...])
  ├─ Each row:
  │   ├─ Select item from catalog  ← sets name + price
  │   ├─ Quantity input
  │   ├─ GST % selector (0/5/12/18)
  │   ├─ Discount input + Type toggle (% | flat)
  │   └─ Live row totals rendered inline

  Math per row (calcRowTotals):
    base         = price × qty
    discountAmt  = base × disc%  OR  flat amount
    discounted   = base − discountAmt
    gstAmt       = discounted × gst%
    rowTotal     = discounted + gstAmt

InvoiceSummary.jsx  (useMemo on lineItems[])
    subtotal      = Σ base
    totalDiscount = Σ discountAmt
    totalGst      = Σ gstAmt
    grandTotal    = subtotal − totalDiscount + totalGst
```

---

### Module 4 — Save + PDF Generation

```
"Save & Download PDF" button clicked
  │
  ├─ Validation (fullName, lineItems not empty, items selected)
  │
  ├─ POST /api/invoices  { customer, meta, lineItems }
  │    └─ Backend recalculates all totals → saves to MongoDB
  │    └─ Returns complete invoice object
  │
  └─ generateInvoicePDF(invoice)
       ├─ jsPDF: draws green header, company name
       ├─ Customer block + invoice meta
       ├─ autoTable: item table (qty, price, discount, GST, total)
       ├─ Summary block (subtotal, discount, GST, grand total)
       ├─ Terms & Conditions text
       ├─ Green footer
       └─ doc.save('INV-XXXXX.pdf')  ← triggers browser download
```

---

### Module 5 — Invoice History Dashboard

```
/invoices  (InvoiceHistory.jsx)
  │
  ├─ useEffect → GET /api/invoices → setInvoices([...])
  │
  ├─ Stats Bar (useMemo over invoices[])
  │   ├─ Total Invoices      = invoices.length
  │   ├─ Total Revenue       = Σ grandTotal
  │   ├─ Unique Customers    = new Set(fullName).size
  │   └─ Avg. Invoice Value  = totalRevenue ÷ count
  │
  ├─ Invoice Table
  │   ├─ Columns: Invoice #, Customer, Date, Items, Grand Total, Actions
  │   └─ Per row:
  │       ├─ 👁 Eye button  → opens InvoiceDetailModal (Dialog)
  │       └─ ⬇ Download    → generateInvoicePDF(invoice) re-downloads PDF
  │
  └─ InvoiceDetailModal (shadcn Dialog)
      ├─ Customer block (name, email, phone, address)
      ├─ Invoice meta (date, due date)
      ├─ Line items table (name, qty, price, GST%, total)
      ├─ Summary (subtotal, discount, GST, grand total)
      └─ Download PDF button
```

### Items

| Method | Endpoint | Body | Response |
|---|---|---|---|
| GET | `/api/items` | — | `[Item]` |
| GET | `/api/items/:id` | — | `Item` |
| POST | `/api/items` | `{ name, price, variants }` | `Item` |
| PUT | `/api/items/:id` | `{ name, price, variants }` | `Item` |
| DELETE | `/api/items/:id` | — | `{ id }` |

### Invoices

| Method | Endpoint | Body | Response |
|---|---|---|---|
| GET | `/api/invoices` | — | `[Invoice]` |
| GET | `/api/invoices/:id` | — | `Invoice` |
| POST | `/api/invoices` | `{ customer, meta, lineItems }` | `Invoice` (with computed totals) |

---

## 🔧 Running the App

### Backend
```bash
cd Backend
# Add your Atlas URI to .env:
# MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/invoice-db
npm run dev    # nodemon server.js → port 5000
```

### Frontend
```bash
cd Frontend
npm run dev    # vite dev server → port 5173
# All /api/* calls are proxied to localhost:5000 via vite.config.js
```

---

## 🔌 Vite Proxy (Why No CORS Issues)

```js
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    }
  }
}
```

When the frontend calls `fetch('/api/items')`, Vite intercepts it and forwards it to `http://localhost:5000/api/items` — so the browser never directly hits port 5000, eliminating all CORS issues in development.

---

## 📋 Module Status

| Module | Status | Description |
|---|---|---|
| 1 — Item Management | ✅ Done | CRUD for food items with variants |
| 2 — Invoice Metadata + Customer | ✅ Done | Invoice header + customer details form |
| 3 — Line Items + Math | ✅ Done | Dynamic rows, live GST/discount calculations |
| 4 — PDF Generation + Save | ✅ Done | Save to MongoDB + download branded PDF |
| 5 — Invoice History | ✅ Done | Dashboard listing all saved invoices with stats + re-download |
