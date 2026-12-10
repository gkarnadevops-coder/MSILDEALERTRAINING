# SHEV Skill Readiness - dealer training prototype

Static site. No build step. Demo data: 100 dealerships, 1,000 employees (10 per dealership), 10 training modules.

## Host on GitHub Pages
1. Create a repo and upload all files (keep the `js` folder).
2. Settings > Pages > Deploy from branch > `main` / root. Open the link it gives.

## Where the inputs live (all scripts in `js/`)
- `config.js`    volumes, growth, hours, rating scale, goals and dates
- `training.js`  10 training modules (the skill matrix is rated per module)
- `dealers.js`   100 dealerships: `{id, region, share}` (share = share of national volume)
- `employees.js` 1,000 employees (10 per dealership): `{id, dealer, role, years, repairs, modulesDone, matrix:[senior rating 1-10 per module, null if module not completed], matrixDaysAgo, nextAssessmentInDays}`
- `auth.js`      demo logins: 1 management, 100 dealer, 1,000 employee
- `data.js`      joins the files above and calculates ratings. No need to edit.

Rating (1-10) = average of repairs score, experience score and skill-matrix score (average of senior ratings per completed module).

## Demo logins
Management `msil / msil@123`. Dealers `D001 / dlr@001` ... `D100 / dlr@100`. Employees `E0001 / emp@0001` ... `E1000 / emp@1000`.

## Important: security
GitHub Pages is static, so every file, including `auth.js` and all data, can be read by any visitor.
The login only separates the three screens for a demo. For real use, add a real login and a secured API.
Do not put real employee data in a public repo.
