# Screens

## Route conventions

- **Syntax**: Next.js App Router style — dynamic segments are `[paramName]`.
- **No trailing slashes** on any route.
- **Semantic param names** — never a bare `id`, always `spaceId`, `personId`,
  `transactionId`, `accountId`, `categoryId` — so nested routes stay
  unambiguous (e.g. a transaction route nested under a space has both a
  `spaceId` and a `transactionId`).
- **(modal)** next to a route below means it renders as an overlay on top of
  its parent list route, not a standalone page.

## Route map

| Route | Type | Notes |
|---|---|---|
| `/login` | page | |
| `/register` | page | |
| `/spaces` | page | overview of all spaces |
| `/spaces/new` | modal | create space |
| `/spaces/[spaceId]` | page | space overview; topbar nav below |
| `/spaces/[spaceId]/transactions` | page | |
| `/spaces/[spaceId]/transactions/new` | modal | |
| `/spaces/[spaceId]/transactions/[transactionId]` | modal | detail / edit |
| `/spaces/[spaceId]/balances` | page | |
| `/spaces/[spaceId]/members` | page | persons + users |
| `/persons` | page | overview of all persons |
| `/persons/[personId]` | page | person overview; topbar nav below |
| `/persons/[personId]/transactions` | page | |
| `/persons/[personId]/balances` | page | |
| `/persons/[personId]/accounts` | page | |
| `/persons/[personId]/accounts/new` | modal | create account for this person |

---

## `/login`

## `/register`

## `/spaces`

Overview of all spaces the user is a member of.

Quick action: **New space** → `/spaces/new` (modal).

## `/spaces/new` (modal)

Create-space form: `name`, `description?`. Creator becomes owner.

## `/spaces/[spaceId]`

> All `/spaces/[spaceId]/*` routes share a topbar: space name on top, a
> second-row nav between **Overview / Transactions / Balances / Members**.

Overview of the selected space.

- `(transactions: 12)` `(members: 3)`
- Quick actions: `(add transaction)`
- Persons: `(Alice)` `(Bart)` `(Carl)` ...
- Recent transactions: transaction cards

## `/spaces/[spaceId]/transactions`

Transaction list (transaction cards). Selecting a card opens
`/spaces/[spaceId]/transactions/[transactionId]`.

## `/spaces/[spaceId]/transactions/[transactionId]` (modal)

Detail view of a transaction.

- Top right: exit button, edit button (switches this same modal into edit
  mode).

## `/spaces/[spaceId]/transactions/new` (modal)

Selectbar on top switching between **expense / income / transfer**. Bottom
button: **Add transaction**.

**Expense**
- title
- amount | date
- paid by | account
- expandable — *split with others*: list of persons (select person | account
  | amount), button: add person
- expandable — *description & category*: categories, description

**Income**
- title
- amount | date
- received by | account
- expandable — *description & category*: categories, description

**Transfer**
- title
- amount | date
- From: sender | account
- To: recipient | account
- checkbox — *"Settles a debt"*: counts toward who-owes-whom balances, like a
  repayment. Leave unchecked for a plain transfer or gift that shouldn't
  affect balances.
- expandable — *description & category*: categories, description

> Maps onto `POST /accounts/{from_account_id}/transfers` — "From" is the
> account the request is made against, "To" is `to_account_id`, "Settles a
> debt" is `affects_balance`.

## `/spaces/[spaceId]/balances`

List of persons and their balances (this space only).

## `/spaces/[spaceId]/members`

**Persons**
- search or add a person
- person cards
- "add a person" covers both cases in one step: pick an existing person to
  link, or create a new one and link it in the same action (a bare new
  `Person` is invisible via the API until linked to a space, so the UI never
  exposes an unlinked state)

**Users**
- add-by-ID input (numeric `user_id`) + add button — owner only
- user cards

## `/persons`

Overview of all persons.

## `/persons/[personId]`

> Same topbar pattern as spaces, but nav is **Overview / Transactions /
> Balances / Accounts**.

- `(net balance: 100,00€)` `(transactions: 7)`
- Accounts: `(DKB)` `(Comdirect)` ...
- Recent transactions: transaction cards

## `/persons/[personId]/transactions`

List of transactions. Clicking a card navigates to that transaction's detail
view in its space (`/spaces/[spaceId]/transactions/[transactionId]`).

## `/persons/[personId]/balances`

Net balance, and a list of who this person is owed by / owes.

## `/persons/[personId]/accounts`

List of the person's accounts (bank account, cash, etc.). Quick action: **add
account** → `/persons/[personId]/accounts/new` (modal).

## `/persons/[personId]/accounts/new` (modal)

Create-account form: `name`. Linked to this person.

---

## Categories

No dedicated screen. Categories are global or, in the transaction form's
category picker (expandable *description & category* section), typing a new
name creates it inline.

---

## Sidebar (all pages)

- **FIN** (+ logo)
- Spaces
- Persons
</content>
