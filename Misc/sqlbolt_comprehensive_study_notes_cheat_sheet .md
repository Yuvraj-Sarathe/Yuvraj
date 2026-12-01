# SQLBolt Comprehensive Study Notes & Cheat Sheet

A structured, complete reference guide covering all 18 lessons from the SQLBolt interactive course, complete with syntax templates and real-world examples.

---

## Part 1: Basic Queries & Filtering (Lessons 1 - 5)

### 1. SELECT Queries (`SELECT`)
Retrieves data from a table.
```sql
SELECT column, another_column, ...
FROM mytable;
```
* Use `SELECT *` to retrieve all columns.

**Real-World Example:** Fetch the title, director, and release year for all movies in a catalog.
```sql
SELECT title, director, release_year
FROM movies;
```

### 2. Queries with Constraints (`WHERE`)
Filters result rows based on specific conditions.
```sql
SELECT column 
FROM mytable
WHERE condition AND/OR another_condition;
```

**Common Operators:**
* **Comparison:** `=`, `!=` or `<>`, `<`, `<=`, `>`, `>=`
* **Range:** `BETWEEN value1 AND value2`
* **List:** `IN (value1, value2, ...)`
* **Text Wildcards:**
  * `LIKE "abc%"` (starts with "abc")
  * `LIKE "%abc"` (ends with "abc")
  * `LIKE "%abc%"` (contains "abc")

**Real-World Example:** Find all active electronics products priced between \$50 and \$200 that have "Pro" in their name.
```sql
SELECT product_name, price
FROM products
WHERE category = 'Electronics'
  AND price BETWEEN 50 AND 200
  AND product_name LIKE '%Pro%';
```

### 3. Filtering & Sorting (`DISTINCT`, `ORDER BY`)
Removes duplicates and arranges results.
```sql
SELECT DISTINCT column 
FROM mytable
ORDER BY column ASC/DESC;
```

**Real-World Example:** Get an alphabetical list of all unique cities where customers live.
```sql
SELECT DISTINCT city
FROM customers
ORDER BY city ASC;
```

### 4. Limiting Results (`LIMIT`, `OFFSET`)
Restricts the number of rows returned (commonly used for pagination).
```sql
SELECT column 
FROM mytable
LIMIT num_limit OFFSET num_offset;
```
* `LIMIT 5 OFFSET 5` skips the first 5 rows and returns the next 5.

**Real-World Example:** Display Page 2 of a blog feed (showing 10 posts per page, ordered newest first).
```sql
SELECT post_id, title, published_date
FROM blog_posts
ORDER BY published_date DESC
LIMIT 10 OFFSET 10;
```

---

## Part 2: Joins & Direct Relations (Lessons 6 - 9)

### 6. Multi-table Queries with JOINs (`INNER JOIN`)
Combines rows from different tables matching a join predicate (only returns rows where there is a match in both tables).
```sql
SELECT mytable.column, another_table.column 
FROM mytable
INNER JOIN another_table 
    ON mytable.id = another_table.id;
```

**Real-World Example:** Retrieve a list of all orders along with the customer's name and email who placed them.
```sql
SELECT orders.order_id, orders.order_date, customers.full_name, customers.email
FROM orders
INNER JOIN customers
    ON orders.customer_id = customers.customer_id;
```

### 7. OUTER JOINS (`LEFT JOIN`, `RIGHT JOIN`, `FULL JOIN`)
Used when two tables have asymmetric data, keeping rows even if there is no corresponding match in the secondary table (unmatched columns are filled with `NULL`).
```sql
SELECT mytable.column, another_table.column 
FROM mytable
LEFT JOIN another_table 
    ON mytable.id = another_table.id;
```
* **LEFT JOIN:** Keeps all rows from the left table (`mytable`), regardless of whether a match exists in the right table.
* **RIGHT JOIN:** Keeps all rows from the right table (`another_table`), regardless of whether a match exists in the left table.
* **FULL JOIN:** Keeps all rows from both tables, matching them where possible and filling gaps with `NULL`.

**Real-World Example:** List all employees and their assigned company laptops, including employees who haven't been assigned a laptop yet.
```sql
SELECT employees.name, employees.department, laptops.serial_number
FROM employees
LEFT JOIN laptops
    ON employees.employee_id = laptops.assigned_to_id;
```

### 8. NULL (`IS NULL` / `IS NOT NULL`)
In SQL, `NULL` represents missing or unknown data. You cannot compare `NULL` using standard operators like `=` or `!=`.
```sql
SELECT column 
FROM mytable
WHERE column IS NULL;
```
* Use `IS NULL` to find missing values.
* Use `IS NOT NULL` to filter out missing values (especially useful after a `LEFT JOIN` to find records without matches).

**Real-World Example:** Find all registered users who have never placed an order (churn/onboarding target list).
```sql
SELECT users.user_id, users.email
FROM users
LEFT JOIN orders
    ON users.user_id = orders.user_id
WHERE orders.order_id IS NULL;
```

### 9. Queries with expressions (`AS`)
Allows you to write complex logic on column values using mathematical, string, and date functions along with basic arithmetic to transform values during query execution.
```sql
SELECT particle_speed / 2.0 AS half_particle_speed
FROM physics_data
WHERE ABS(particle_position) * 10.0 > 500;
```
* **Expression Aliases:** Using `AS` gives calculated expressions a descriptive name, improving readability and saving post-processing time:
```sql
SELECT col_expression AS expr_description, ...
FROM mytable;
```
* **Column & Table Aliases:** Regular columns and tables can also be aliased using `AS` to simplify complex queries (especially with `JOIN`s):
```sql
SELECT column AS better_column_name, ...
FROM a_long_widgets_table_name AS mywidgets
INNER JOIN widget_sales
    ON mywidgets.id = widget_sales.widget_id;
```

**Real-World Example:** Calculate the discounted price (15% off) and total line-item revenue for an e-commerce invoice using table and column aliases.
```sql
SELECT 
    p.product_name AS item,
    oi.quantity AS qty,
    ROUND(p.unit_price * 0.85, 2) AS discounted_price,
    ROUND((p.unit_price * 0.85) * oi.quantity, 2) AS line_total
FROM order_items AS oi
INNER JOIN products AS p
    ON oi.product_id = p.product_id
WHERE oi.order_id = 1042;
```

---

## Part 3: Aggregates & Grouping (Lessons 10 - 12)

### 10. Queries with aggregates (Pt. 1)
Aggregate functions summarize information about a group of rows and return a single value. Without a `GROUP BY` clause, the function runs across the entire set of result rows.
```sql
SELECT AGG_FUNC(column_or_expression) AS aggregate_description, ...
FROM mytable
WHERE constraint_expression;
```

**Common Aggregate Functions:**

| Function | Description | 
| ----- | ----- | 
| `COUNT(*)`, `COUNT(column)` | Counts the number of rows in the group if no column is specified. Otherwise, counts rows with non-`NULL` values in the specified column. | 
| `MIN(column)` | Finds the smallest numerical value in the specified column for all rows in the group. | 
| `MAX(column)` | Finds the largest numerical value in the specified column for all rows in the group. | 
| `AVG(column)` | Finds the average numerical value in the specified column for all rows in the group. | 
| `SUM(column)` | Finds the sum of all numerical values in the specified column for all rows in the group. | 

**Grouped Aggregate Functions (`GROUP BY`):**
Applies aggregate functions to individual groups of rows that share the same value in the specified column, returning one result per unique group.
```sql
SELECT AGG_FUNC(column_or_expression) AS aggregate_description, ...
FROM mytable
WHERE constraint_expression
GROUP BY column;
```

**Real-World Example:** Calculate total revenue, number of orders, and average order value per sales region for completed orders.
```sql
SELECT 
    region,
    COUNT(order_id) AS total_orders,
    SUM(total_amount) AS total_revenue,
    ROUND(AVG(total_amount), 2) AS avg_order_value
FROM orders
WHERE status = 'Completed'
GROUP BY region;
```

### 11. Grouping & Post-Filtering (`GROUP BY`, `HAVING`)
```sql
SELECT column, COUNT(*) 
FROM mytable
GROUP BY column
HAVING COUNT(*) > 5;
```
* **Crucial Rule:** `WHERE` filters rows *before* grouping. `HAVING` filters groups *after* grouping.

**Real-World Example:** Identify VIP customers who have spent more than \$1,000 across at least 3 orders in 2026.
```sql
SELECT 
    customer_id,
    COUNT(order_id) AS order_count,
    SUM(total_amount) AS total_spent
FROM orders
WHERE order_date >= '2026-01-01'
GROUP BY customer_id
HAVING SUM(total_amount) > 1000 AND COUNT(order_id) >= 3;
```

---

## Part 4: Data Modification - DML (Lessons 13 - 15)

### 1. Inserting Rows (`INSERT INTO`)
```sql
INSERT INTO mytable (column, another_column)
VALUES (value1, value2);
```

**Real-World Example:** Register a new user account in the `users` table.
```sql
INSERT INTO users (username, email, role, created_at)
VALUES ('a_sharma', 'arjun.sharma@example.com', 'member', '2026-11-15');
```

### 2. Updating Rows (`UPDATE`)
Modifies existing records. Always use `WHERE` to avoid updating the whole table!
```sql
UPDATE mytable
SET column = value, another_column = value
WHERE condition;
```

**Real-World Example:** Mark a specific order as shipped and record the tracking number.
```sql
UPDATE orders
SET status = 'Shipped', tracking_number = 'TRK987654321'
WHERE order_id = 5089;
```

### 3. Deleting Rows (`DELETE FROM`)
Removes existing records.
```sql
DELETE FROM mytable
WHERE condition;
```

**Real-World Example:** Purge expired shopping cart items that were added more than 30 days ago.
```sql
DELETE FROM cart_items
WHERE added_at < '2026-10-16';
```

---

## Part 5: Schema Management - DDL (Lessons 16 - 18)

### 1. Creating Tables (`CREATE TABLE`)
```sql
CREATE TABLE mytable (
    id INTEGER PRIMARY KEY,
    name TEXT,
    price NUMERIC,
    status BOOLEAN DEFAULT FALSE
);
```

**Real-World Example:** Create a `subscriptions` table to track SaaS billing plans.
```sql
CREATE TABLE subscriptions (
    subscription_id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    plan_name TEXT NOT NULL,
    monthly_price NUMERIC(10, 2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);
```

### 2. Altering Tables (`ALTER TABLE`)
Modifies the structure of an existing table.
```sql
-- Add column
ALTER TABLE mytable ADD new_column TEXT;

-- Drop column
ALTER TABLE mytable DROP column_name;

-- Rename table
ALTER TABLE mytable RENAME TO new_table_name;
```

**Real-World Example:** Add a phone number column to an existing `customers` table and remove a deprecated fax column.
```sql
ALTER TABLE customers ADD phone_number TEXT;
ALTER TABLE customers DROP fax_number;
```

### 3. Dropping Tables (`DROP TABLE`)
Removes the table structure and all its data permanently.
```sql
DROP TABLE IF EXISTS mytable;
```

**Real-World Example:** Safely remove a temporary staging table used during a data migration.
```sql
DROP TABLE IF EXISTS temp_import_users;
```

---

## Core SQL Query Order of Execution
When writing queries, you structure them one way, but the database engine executes them in a completely different order:

1. **FROM / JOIN** (Locate tables and combine them)
2. **WHERE** (Filter base rows)
3. **GROUP BY** (Aggregate rows into groups)
4. **HAVING** (Filter grouped data)
5. **SELECT** (Return specific columns / expressions)
6. **DISTINCT** (Filter out duplicate results)
7. **ORDER BY** (Sort final result set)
8. **LIMIT / OFFSET** (Slice the final rows)