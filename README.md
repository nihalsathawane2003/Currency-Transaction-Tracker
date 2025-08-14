
# Currency Transaction Tracker

A full-stack application to track transactions in USD and INR, convert them in real-time, and visualize spending by category.

## Features

* Currency exchange integration using exchangerate.host API, cached for 15 minutes.
* Add amount, currency, category, and optional description for each transaction.
* Automatic conversion of all transactions to INR while storing original values.
* Summary view showing total spend, transaction count, and category breakdown.
* Offline support to store transactions without conversion and update later.
* Validation to reject negative or zero amounts, limit descriptions to 100 characters.
* Persistent storage using SQLite or local JSON file.
* Stores timestamps in UTC and displays in local time.
* Consistent category colors for charts and lists.

## Tech Stack

* Backend: Node.js, Express, Axios, SQLite or JSON file
* Frontend: React.js (Vite), Context API, Day.js, Recharts
* Styling: Custom CSS

## Project Structure

<pre class="overflow-visible!" data-start="1068" data-end="1173"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre!"><span><span>project-root/
backend/       </span><span># Node.js + Express API</span><span>
frontend/      </span><span># React application</span><span>
README.md
</span></span></code></div></div></pre>

## Setup Instructions

### 1. Clone the Repository

<pre class="overflow-visible!" data-start="1226" data-end="1320"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-bash"><span><span>git </span><span>clone</span><span> https://github.com/yourusername/currency-tracker.git
</span><span>cd</span><span> currency-tracker
</span></span></code></div></div></pre>

### 2. Backend Setup

<pre class="overflow-visible!" data-start="1343" data-end="1377"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-bash"><span><span>cd</span><span> backend
npm install
</span></span></code></div></div></pre>

Create a `.env` file in the `backend` folder:

<pre class="overflow-visible!" data-start="1425" data-end="1535"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre!"><span><span>PORT</span><span>=</span><span>5000</span><span>
</span><span>EXCHANGE_API</span><span>=https://api.exchangerate.host/latest?base=USD&symbols=INR
</span><span>CACHE_DURATION</span><span>=</span><span>900000</span><span>
</span></span></code></div></div></pre>

Start the backend:

<pre class="overflow-visible!" data-start="1556" data-end="1577"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-bash"><span><span>npm start
</span></span></code></div></div></pre>

### 3. Frontend Setup

<pre class="overflow-visible!" data-start="1601" data-end="1639"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-bash"><span><span>cd</span><span> ../frontend
npm install
</span></span></code></div></div></pre>

Create a `.env` file in the `frontend` folder:

<pre class="overflow-visible!" data-start="1688" data-end="1730"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre!"><span><span>VITE_API_URL</span><span>=http://localhost:</span><span>5000</span><span>
</span></span></code></div></div></pre>

Start the frontend:

<pre class="overflow-visible!" data-start="1752" data-end="1775"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-bash"><span><span>npm run dev
</span></span></code></div></div></pre>

## API Endpoints

### GET /api/rate

Fetches the latest USD to INR exchange rate (cached for 15 minutes).

### GET /api/transactions

Returns all stored transactions.

### POST /api/transactions

Adds a new transaction. Example body:

<pre class="overflow-visible!" data-start="2008" data-end="2108"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"><span class="" data-state="closed"></span></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-json"><span><span>{</span><span>
  </span><span>"amount"</span><span>:</span><span></span><span>120</span><span>,</span><span>
  </span><span>"currency"</span><span>:</span><span></span><span>"USD"</span><span>,</span><span>
  </span><span>"category"</span><span>:</span><span></span><span>"Food"</span><span>,</span><span>
  </span><span>"description"</span><span>:</span><span></span><span>"Lunch"</span></span></code></div></div></pre>

![1755166919972](image/README/1755166919972.png)

![1755166951798](image/README/1755166951798.png)
