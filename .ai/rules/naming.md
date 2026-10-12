# Naming Conventions — Shikaly Web

Governs: `app/**`, `components/**`, `hooks/**`, `interface/**`, `services/**`, `lib/**`.

---

## 1. File & Directory Naming

- **kebab-case** for every file and folder: `use-pos-cart.ts`, `product-card.tsx`, `cart-summary.tsx`.
- Hook files MUST define and export a React hook (`use<Verb>`). Non-hook helpers belong in `lib/` or `utils/`.
- Component folders: one folder per domain in `components/dashboard/<domain>/`.

---

## 2. Type Naming (`I` and `T` Prefixes)

Consistent with existing TypeScript codebase conventions in `interface/`:
- Interfaces: prefix with `I` (e.g. `IProduct`, `ICartItem`, `IShift`, `IReceipt`, `IBusinessProfile`).
- Type aliases & Unions: prefix with `T` (e.g. `TPaymentMethod`, `TOrderStatus`, `TStockReason`, `TVerificationStatus`).
- Component prop types inside component files stay unprefixed (e.g. `ProductCardProps`).

---

## 3. Domain Terms (Shikaly vs Legacy)

| Use This (Shikaly) | Do NOT Use (Legacy Project) | Context |
|---|---|---|
| `business` / `tenant` | `assembly` / `mmda` | Root tenant entity |
| `branch` | `electoral_area` / `zone` | Physical store location |
| `product` / `variant` | `revenue_source` / `property` | Items sold |
| `order` / `sale` | `assessment` / `bill` | Point-of-sale transaction |
| `receipt` | `citizen_statement` | Thermal / PDF proof of payment |
| `shift` / `cash_up` | `batch_collection` | Cashier shift session |
| `customer` | `ratepayer` | Buyer |
| `pesewas` / `minor_units` | `amount` (unspecified) | Minor currency units (GHS) |
