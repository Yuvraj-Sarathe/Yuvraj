# Spring Boot Setup Guide — VS Code, from zero to "Hello" in about 40 minutes

**Written:** Monday, November 2, 2026
**Do this once, on Saturday Nov 7.** Goal: a Spring Boot app running at `localhost:8080` and one endpoint returning text. That's the whole day-1 win. Windows steps are shown. If you're on Linux or Mac, tell me and I'll adapt them.

You already have Java 25 and VS Code with a Spring Boot extension. This guide starts from there.

---

## Step 0 — Check that you have a JDK, not just Java

A JDK (Java Development Kit) is the version of Java that can *compile* code. A plain JRE can only run it.

1. In VS Code, open a terminal (`Ctrl+` ` ).
2. Run `java -version`, then `javac -version`. Both must print a version number.
3. If `javac` says "not recognized", you only have a JRE. Install a JDK (Eclipse Temurin or Oracle JDK), then:
   - Press the Windows key, search **Edit the system environment variables**, open **Environment Variables**.
   - Under *System variables*, click **New**: name `JAVA_HOME`, value your JDK folder (for example `C:\Program Files\Java\jdk-25`).
   - Edit `Path`, add `%JAVA_HOME%\bin`.
   - Close and reopen VS Code, then run `javac -version` again.

## Step 1 — Install two VS Code extensions

Open the Extensions panel (`Ctrl+Shift+X`) and install:
- **Extension Pack for Java** (publisher: Microsoft)
- **Spring Boot Extension Pack** (the publisher name may show VMware or Broadcom)

Reload VS Code when asked. You do **not** need to install Maven separately. The project you create in Step 2 carries its own copy (the `mvnw` file).

## Step 2 — Create the project

1. Press `Ctrl+Shift+P` and type **Spring Initializr: Create a Maven Project**.
2. Answer the prompts in this order:
   - **Spring Boot version:** the newest one *without* "SNAPSHOT", "M", or "RC" in the name
   - **Language:** Java
   - **Group Id:** `com.guild`
   - **Artifact Id:** `library`
   - **Packaging:** Jar
   - **Java version:** the highest number it offers that is not above your JDK (if 25 is offered pick 25, otherwise 21; a JDK 25 can build a Java 21 project)
   - **Dependencies:** pick **Spring Web**, **Spring Data JPA**, **H2 Database**, **Validation**, then press Enter
3. Choose a folder. When it finishes, click **Open**.

**Why H2 and not MySQL for now:** if you add the MySQL driver without telling Spring where the database is, the app crashes on startup with *"Failed to configure a DataSource"*. This is the number one beginner failure. H2 is a tiny database that lives in memory and needs nothing installed. You switch to MySQL in Step 8, after everything else works.

## Step 3 — Let VS Code finish importing

Wait for the bottom-right status to stop showing "Importing projects" or "Downloading". The first time, Maven downloads libraries, which takes a few minutes and needs internet.

## Step 4 — Run it

1. Open `src/main/java/com/guild/library/LibraryApplication.java`.
2. Click **Run** above the `main` method (or use the **Spring Boot Dashboard** in the left sidebar).
3. The terminal should end with a line like `Started LibraryApplication in 2.1 seconds`.
4. Open `http://localhost:8080` in a browser. A "Whitelabel Error Page" is **normal**. It means the server is alive and just has nothing to show yet.

## Step 5 — Your first endpoint

An endpoint is a URL that runs a method and returns something. Create a new file `HelloController.java` **in the same folder as `LibraryApplication.java`**:

```java
package com.guild.library;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello() {
        return "Hello from Spring Boot";
    }
}
```

Stop the app (the red square in the terminal or dashboard) and run it again. Open `http://localhost:8080/hello`. You should see the text.

**Keep new classes in `com.guild.library` or a sub-package of it.** Spring only finds your classes below the package of the main application class. A controller in a different package silently does nothing.

## Step 6 — What you just used (read once)

| Piece | What it is |
|---|---|
| `pom.xml` | The list of libraries (dependencies) your project uses. Maven reads it |
| `@SpringBootApplication` | On the main class. Starts Spring and scans your package for classes |
| `@RestController` | Marks a class whose methods return data (text or JSON), not web pages |
| `@GetMapping("/hello")` | Connects the URL `/hello` to the method below it |
| `application.properties` | The settings file (in `src/main/resources`) |

## Step 7 — Troubleshooting

| Problem | Fix |
|---|---|
| `Port 8080 was already in use` | Add `server.port=8081` to `application.properties`, run again, use port 8081 |
| `release version 25 not supported` or similar | The `<java.version>` line in `pom.xml` is higher than your JDK. Change it to match your JDK |
| Red squiggles everywhere on correct code | `Ctrl+Shift+P` → **Java: Clean Java Language Server Workspace** → Restart and delete |
| `Failed to configure a DataSource` | You added a database driver with no settings. Use H2 (Step 2), or follow Step 8 |
| Spring Boot Dashboard shows no apps | You opened a parent folder. Open the folder that contains `pom.xml` itself |
| Maven can't download anything | Check your internet connection, then retry the import |

## Step 8 — Switching to MySQL (later, not on day 1)

Only do this once `/hello` works and your first entities run on H2.
1. Install **MySQL Community Server** and **MySQL Workbench** (dev.mysql.com).
2. In Workbench, create an empty database called `library`.
3. In `pom.xml`, replace the H2 dependency with `mysql-connector-j`.
4. In `application.properties`:
```
spring.datasource.url=jdbc:mysql://localhost:3306/library
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
```
Set `DB_PASSWORD` as an environment variable. Don't type your password into a file you'll push to GitHub.

---

## After "Hello" works: how to learn Spring Boot (all free)

1. **Pick one beginner course and finish it.** Candidates: Amigoscode's *Spring Boot Tutorial for Beginners* (about 3.5 hours, free on YouTube and freeCodeCamp's channel), Programming with Mosh's *Spring Boot Tutorial for Beginners*, or Dan Vega's free Spring Boot crash course. Most of them use IntelliJ. The code is identical in VS Code, and wherever they open the Spring Initializr website you use the command from Step 2.
2. **Code along with your project open.** Type it yourself. Pause the video often.
3. **Official guides for a second opinion:** spring.io/guides, especially *Building a RESTful Web Service* and *Accessing Data with JPA*.
4. **Session shape (about 75 minutes):** 30 minutes watching, 40 minutes building, and end every session with something running.
5. **When AI helps:** use your tutor prompt (roadmap Section 7e). Ask it to explain the error, then type the fix yourself.

## Your first real project: the Library REST API (Project 1)

Entities: **Book, User, Loan, Fine, Reservation.**
Build order: Book CRUD (create, read, update, delete) → User → Loan (issue and return, due date) → Fine (per-day charge after the due date) → Reservation (advance booking) → validation and error messages → move from H2 to MySQL → tests.
For docs, add the `springdoc-openapi` library (check springdoc.org for the version that matches your Spring Boot). It gives you a Swagger page where anyone can try your API, which is your demo since there's no frontend. Also save a Postman collection in the repo.
