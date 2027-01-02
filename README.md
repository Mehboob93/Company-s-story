# Company filings story

One company's filings told year by year. React, Vite, Recharts, plain CSS. No backend.
Live: https://companysstory.vercel.app/
Code: https://github.com/Mehboob93/Company-s-story

## Run
npm install
npm run dev
npm test
npm run build

## Views
- 3D story: plain-language chapters
- Dashboard: chart, year rows, data problems
- Raw filings: the file as given

## Assumptions
- Financial years run April to March; events are placed by filing date.
- 2023-24 accounts (S1239) are read as crores, not lakhs. Growth figures for 2023-24 and 2024-25 depend on this.
- Where accounts were revised, the latest filing is used.
- Missing years are left empty, not estimated.
- The filings give no reasons for results, so the story claims no causes.
- The data problems list is written by hand for this file.
- The company and figures are made up.