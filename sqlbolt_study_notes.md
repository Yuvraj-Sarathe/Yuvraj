# SQLBolt Comprehensive Study Notes & Cheat Sheet
A structured, complete reference guide covering all 18 lessons from the SQLBolt interactive course.

---

## Part 1: Basic Queries & Filtering (Lessons 1 - 5)

### 1. SELECT Queries (`SELECT`)
Retrieves data from a table.
```sql
SELECT column, another_column, ...
FROM mytable;
```
* Use `SELECT *` to retrieve all columns.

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

### 3. Filtering & Sorting (`DISTINCT`, `ORDER BY`)
Removes duplicates and arranges results.
```sql
SELECT DISTINCT column 
FROM mytable
ORDER BY column ASC/DESC;
```

### 4. Limiting Results (`LIMIT`, `OFFSET`)
Restricts the number of rows returned.
```sql
SELECT column 
FROM mytable
LIMIT num_limit OFFSET num_offset;
```
* `LIMIT 5 OFFSET 5` skips the first 5 rows and returns the next 5.

---

## Part 2: Joins & Direct Relations (Lessons 6 - 9)

### 1. INNER JOIN
Combines rows from different tables matching a join predicate.
```sql
SELECT mytable.column, another_table.column 
FROM mytable
INNER JOIN another_table 
    ON mytable.id = another_table.id;
```

### 2. Outer Joins (`LEFT`, `RIGHT`, `FULL`)
Keeps rows even if there is no match in the secondary table.
* **LEFT JOIN:** Keeps all rows from the left table.
* **RIGHT JOIN:** Keeps all rows from the right table.
* **FULL JOIN:** Keeps all rows from both tables.

### 3. Handling NULLs (`IS NULL` / `IS NOT NULL`)
```sql
SELECT column 
FROM mytable
WHERE column IS NULL;
```

---

## Part 3: Queries with Expressions & Aggregates (Lessons 10 - 12)

### 1. Expressions / Calculated Columns
```sql
SELECT column AS original_name, (column * 2) AS doubled_value
FROM mytable;
```

### 2. Aggregate Functions
Performs a calculation on a set of values and returns a single value.
* `COUNT(*)` / `COUNT(column)`
* `MIN(column)` / `MAX(column)`
* `AVG(column)`
* `SUM(column)`

### 3. Grouping & Post-Filtering (`GROUP BY`, `HAVING`)
```sql
SELECT column, COUNT(*) 
FROM mytable
GROUP BY column
HAVING COUNT(*) > 5;
```
* **Crucial Rule:** `WHERE` filters rows *before* grouping. `HAVING` filters groups *after* grouping.

---

## Part 4: Data Modification - DML (Lessons 13 - 15)

### 1. Inserting Rows (`INSERT INTO`)
```sql
INSERT INTO mytable (column, another_column)
VALUES (value1, value2);
```

### 2. Updating Rows (`UPDATE`)
Modifies existing records. Always use `WHERE` to avoid updating the whole table!
```sql
UPDATE mytable
SET column = value, another_column = value
WHERE condition;
```

### 3. Deleting Rows (`DELETE FROM`)
Removes existing records.
```sql
DELETE FROM mytable
WHERE condition;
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

### 3. Dropping Tables (`DROP TABLE`)
Removes the table structure and all its data permanently.
```sql
DROP TABLE IF EXISTS mytable;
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
