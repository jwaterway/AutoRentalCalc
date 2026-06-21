# AutoRentalCalc

I built this as a fast rental-profit calculator for testing vehicle scenarios without opening a spreadsheet every time.

The app is a single-page HTML/CSS/JS dashboard. You can plug in maintenance costs, depreciation assumptions, plan cut, rental price, utilization, and mileage settings, then instantly see daily/monthly/yearly outcomes.

## What This Does

- Calculates maintenance cost per mile from six cost inputs.
- Calculates depreciation cost per mile from vehicle value drop across a mileage span.
- Combines those into total cost per mile.
- Shows a quick cost table for common mileage levels (50, 100, 150, 200, 250 miles/day).
- Runs a live scenario card with:
	- Included miles
	- Daily cost
	- Breakeven daily price
	- Host cut/day
	- Daily profit
	- Margin
	- Monthly earnings/profit
	- Yearly earnings/profit
	- Overage charge/profit per mile
- Lets you save/load up to 10 named vehicle models.
- Works on desktop and mobile with responsive controls.

## Tech Stack

- Plain HTML
- Plain CSS
- Plain JavaScript
- No build step
- No backend

## Run It

1. Clone or download this repo.
2. Open index.html in a browser.

That is it.

## Inputs

### Vehicle Models

- Auto Name: free text name for the model you are testing.
- Model Slot: choose a slot from 1 to 10.
- Save Slot: saves all current input values into selected slot.
- Load Slot: loads selected slot values into the form.
- Clear Slot: wipes saved data in selected slot.
- Load Empty: resets the form to default values (does not overwrite any saved slot unless you save after).

Desktop behavior:
- You also get Model 1 to Model 10 quick buttons.
- Clicking one selects that slot and immediately attempts to load it.

Mobile behavior:
- Quick buttons are hidden to save space.
- Use the slot dropdown + action buttons.

### Cost Inputs

- Tires ($/mile)
- Oil Changes ($/mile)
- Flushes ($/mile)
- Brakes ($/mile)
- Suspension ($/mile)
- Other ($/mile)
- Vehicle Value @ Start Miles
- Vehicle Value @ End Miles
- Miles Across Depreciation

### Plan Inputs

- Max Miles / Day (100, 150, 200, 250)
- Host Plan Cut %
- Rental Price / Day

### Scenario Controls

- Utilization % slider (+/- buttons and mouse wheel support)
- Mileage % slider (+/- buttons and mouse wheel support)

## Calculation Logic

### 1) Maintenance Cost Per Mile

Maintenance per mile =
Tires + Oil + Flushes + Brakes + Suspension + Other

### 2) Depreciation Cost Per Mile

Depreciation per mile =
(Start Value - End Value) / Depreciation Miles

Note:
- Depreciation miles has a floor of 1 to avoid divide-by-zero.

### 3) Total Cost Per Mile

Total cost per mile =
Maintenance per mile + Depreciation per mile

### 4) Included Miles

Included miles =
Max miles/day * (Mileage % / 100)

### 5) Daily Cost

Daily cost =
Included miles * Total cost per mile

### 6) Host Cut Per Day

Host cut/day =
Plan cut % * Rental price/day

### 7) Daily Profit and Margin

Daily profit =
Host cut/day - Daily cost

Margin =
Daily profit / Host cut/day

### 8) Monthly and Yearly

Monthly earnings =
Host cut/day * 30 * Utilization

Monthly profit =
Daily profit * 30 * Utilization

Yearly earnings =
Monthly earnings * 12

Yearly profit =
Monthly profit * 12

### 9) Breakeven Daily Price

Breakeven price/day =
Daily cost / Plan cut

### 10) Overage Metrics

Overage charge/mile =
Rental price/day / Max miles/day

Overage host cut/mile =
Overage charge/mile * Plan cut

Overage profit/mile =
Overage host cut/mile - Total cost per mile

## Model Save/Load Storage

- Model slots are saved in browser localStorage.
- Storage key: autoRentalCalcModelsV1
- Scope: per browser profile/device.
- Nothing is synced to cloud.

Each saved slot stores:
- Auto name
- All numeric/select/slider inputs used in the calculator
- Save timestamp

## Notes and Assumptions

- Monetary display is formatted in USD.
- Monthly math uses a fixed 30-day month.
- Yearly math uses 12 months.
- The UI currently renders one active scenario card based on current slider settings.
- If a model slot is empty and you try to load it, the app keeps current values and shows status text.

## Project Files

- index.html: app structure and controls
- styles.css: visual design + responsive behavior
- script.js: calculations, interactions, model persistence

## Why This Exists

I wanted a practical calculator I can tweak quickly while testing different vehicle/unit economics. The goal was speed and clarity, not framework complexity.

## Next Improvements I Might Add

- Export/import model slots as JSON
- Multi-scenario compare view (side-by-side cards)
- Optional financing/insurance/taxes inputs
- Better validation and inline warnings for unusual values
