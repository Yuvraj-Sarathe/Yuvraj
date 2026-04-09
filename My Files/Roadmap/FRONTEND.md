<div align="center">

# 🎨 **FRONTEND DEVELOPMENT MASTER REFERENCE**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

### *Your Complete Guide to Modern Web Development*

</div>

---

## 📄 **1. HTML ELEMENTS REFERENCE**

### 🏗️ **DOCUMENT STRUCTURE**

**`<!DOCTYPE html>`**
- **When:** **Always** first line of every HTML file
- **Why:** Declares HTML5 standards mode
- **Mistake:** Never omit - causes quirks mode
- **Compatibility:** Universal (HTML5)

**`<html lang="en">`**
- **Attributes:** `lang="en"` (or appropriate language code)
- **When:** Root element wrapping entire document
- **Why:** Accessibility (screen readers), SEO
- **Compatibility:** Universal
- **My pattern:** Always includes `lang="en"` in all projects

**`<head>`**
- **Contains:** `<meta>`, `<title>`, `<link>`, `<style>`, `<script>`
- **When:** After `<html>`, before `<body>`
- **Why:** Non-visual page configuration
- **Order:** charset → viewport → title → fonts → CSS → scripts
- **Compatibility:** Universal

**`<body>`**
- **When:** After `</head>`, contains all visible content
- **Why:** Separates metadata from content
- **My pattern:** Includes semantic structure: `<header>`, `<main>`, `<footer>`
- **Compatibility:** Universal

### 🏷️ **META ELEMENTS**

**`<meta charset="UTF-8">`**
- **When:** **Always** first element in `<head>`
- **Why:** Character encoding for special characters (é, ñ, 中, emojis)
- **Mistake:** Placing after `<title>` can cause encoding issues
- **Compatibility:** Universal (HTML5+)
- **Found in:** All 30+ project files

**`<meta name="viewport" content="width=device-width, initial-scale=1.0">`**
- **When:** **Every responsive site** (all production projects)
- **Why:** Mobile scaling, prevents zoom issues, enables media queries
- **Breakdown:**
  - `width=device-width` → matches screen width
  - `initial-scale=1.0` → no zoom on load
- **Mistake:** Omitting breaks mobile responsiveness
- **Compatibility:** Universal (mobile browsers)
- **Found in:** Survey Form, Tribute Page, Product Landing, Documentation

**`<meta name="description" content="...">`**
- **When:** SEO-focused pages
- **Why:** Search engine snippet text
- **Best practice:** 150-160 characters max
- **Compatibility:** Universal
- **Found in:** Accessibility.html (8Accessibility.html)

### 🧩 **SEMANTIC STRUCTURE**

**`<header>`**
- **When:** Page/section header (logo, nav, title)
- **Why:** Semantic meaning for screen readers
- **Attributes:** Typically `id` for styling
- **Mistake:** Multiple `<header>` tags without proper nesting
- **Compatibility:** HTML5+
- **My pattern:** Contains logo + navigation (Product Landing, Documentation)
- **Example:**
```html
<header id="header">
    <img id="header-img" src="logo.png" alt="Company logo">
    <nav id="nav-bar">...</nav>
</header>
```

**`<nav>`**
- **When:** Navigation links
- **Why:** Accessibility landmark
- **Attributes:** `id="navbar"` or `id="nav-bar"` for styling
- **Mistake:** Using for non-navigation content
- **Compatibility:** HTML5+
- **My pattern:** Always contains `<ul>` with `<li>` items
- **Found in:** Product Landing, Documentation, Survey Form

**`<main>`**
- **When:** Primary content (**ONE per page**)
- **Why:** Accessibility landmark, skips to main content
- **Attributes:** `id="main"` or `id="main-doc"`
- **Mistake:** Multiple `<main>` tags (only one allowed)
- **Compatibility:** HTML5+
- **Found in:** Tribute Page (`<main id="main">`), Documentation (`<main id="main-doc">`)

**`<section>`**
- **When:** Thematic grouping of content
- **Why:** Semantic structure, better than generic `<div>`
- **Attributes:** `id` for anchor links, `class` for styling
- **Compatibility:** HTML5+
- **My pattern:** Often has `id` for anchor links
- **Example:** `<section id="features">`, `<section id="pricing">`

**`<article>`**
- **When:** Self-contained content (blog post, news article, product card)
- **Why:** Content makes sense if removed from page context
- **Compatibility:** HTML5+
- **My usage:** Cafe Menu items (`<article class="item">`)
- **Best practice:** Can contain `<header>`, `<footer>`, multiple `<section>`s

**`<aside>`**
- **When:** Tangentially related content (sidebar, pull quotes)
- **Why:** Semantic separation from main content
- **Compatibility:** HTML5+
- **Found in:** Documentation sidebar, Magazine layout
- **Example:** `<aside class="sidebar">Related links</aside>`

**`<footer>`**
- **When:** Page/section footer
- **Why:** Semantic meaning
- **Compatibility:** HTML5+
- **My pattern:** Copyright + social links + contact info
- **Found in:** All production projects

### 📝 **TEXT CONTENT**

**`<h1>` to `<h6>`**
- **When:** Section headings with hierarchical importance
- **Rule:** **Only one `<h1>` per page** (main title)
- **Why:** Semantic hierarchy, SEO, accessibility
- **My usage:**
  - `<h1>`: Page title (Survey Form, Tribute Page)
  - `<h2>`: Major sections (Features, Pricing, About)
  - `<h3>`: Subsections (HolyC, TempleOS in Tribute)
  - `<h4>`-`<h6>`: Rarely used, for deeply nested content
- **Mistake:** Skipping heading levels (h1 → h3), multiple h1s
- **Compatibility:** Universal
- **Best practice:** Always nest properly (h1 → h2 → h3)

**`<p>`**
- **When:** Paragraphs of text
- **Attributes:** Usually none, sometimes `class` for styling
- **Why:** Adds default vertical spacing, semantic meaning
- **Compatibility:** Universal
- **My pattern:** Often wrapped in `<section>` or `<article>`

**`<span>` vs `<div>`**
| **Element** | **Display** | **When to Use** | **Example** | **My Projects** |
|-------------|-------------|-----------------|-------------|-----------------|
| **`<span>`** | `inline` | Inline text styling | `<span class="highlight">text</span>` | Tribute Page (`.highlight`), Product Landing (`.neon-text`) |
| **`<div>`** | `block` | Block-level containers | `<div class="card">content</div>` | Everywhere (hero, cards, wrappers) |

**`<strong>` vs `<b>`**
- **`<strong>`:** Semantic importance (screen readers emphasize)
- **`<b>`:** Visual bold only (no semantic meaning)
- **My usage:** Always use `<strong>` for emphasis
- **Compatibility:** Universal

**`<em>` vs `<i>`**
- **`<em>`:** Semantic emphasis (verbal stress)
- **`<i>`:** Visual italic only (icons, technical terms)
- **My usage:** `<em>` for emphasis, `<i>` for FontAwesome icons
- **Compatibility:** Universal

**`<br>`**
- **When:** Line breaks within text (**sparingly**)
- **Why:** Forces new line without new paragraph
- **Mistake:** Using multiple `<br><br>` for spacing (use CSS `margin` instead)
- **Compatibility:** Universal
- **Found in:** Early learning files, addresses

**`<hr>`**
- **When:** Thematic break, visual divider
- **Why:** Semantic separation of content
- **Compatibility:** Universal
- **My pattern:** Styled with CSS (height, background-color)
- **Found in:** Cafe Menu, Tribute Page

### 📋 **LISTS**

**`<ul>` (Unordered List)**
- **When:** Bullet points, no specific order
- **Why:** Semantic list structure
- **My pattern:** Navigation menus, feature lists
- **Example:**
```html
<ul class="nav-links">
    <li><a href="#home">Home</a></li>
    <li><a href="#about">About</a></li>
</ul>
```

**`<ol>` (Ordered List)**
- **When:** Numbered lists, sequential order
- **Why:** Step-by-step instructions, rankings
- **Attributes:** `reversed`, `start`, `type`
- **Found in:** First Steps (Top 3 Interests)
- **Example:**
```html
<ol>
    <li>First step</li>
    <li>Second step</li>
</ol>
```

**`<li>` (List Item)**
- **When:** Inside `<ul>` or `<ol>`
- **My pattern:** Often contains `<a>` for nav or `<label>` for forms
- **Compatibility:** Universal

### 🔗 **LINKS & MEDIA**

**`<a>` (Anchor)**
- **Required attribute:** `href`
- **When:** Hyperlinks, anchor links, styled buttons
- **Attributes:**
  - `href="#section-id"` → Internal anchor
  - `href="https://..."` → External link
  - `target="_blank"` → Opens new tab
  - `rel="noopener noreferrer"` → **Security with `target="_blank"`**
  - `download` → Download link
- **Mistake:** Forgetting `rel="noopener"` (security risk)
- **Compatibility:** Universal
- **My patterns:**
  - External: `<a href="https://github.com" target="_blank" rel="noopener">`
  - Anchor: `<a href="#features">Features</a>` (with smooth scroll)
  - Button: `<a href="#" class="btn">Click me</a>`

**`<img>`**
- **Required attributes:** `src`, `alt`
- **When:** Images (**always include `alt`**)
- **Attributes:**
  - `src` → Image path/URL
  - `alt` → **Descriptive text for accessibility**
  - `width`/`height` → Dimensions (prevents layout shift)
  - `loading="lazy"` → Lazy loading
  - `srcset` → Responsive images
- **Mistake:** Empty or non-descriptive `alt`
- **Compatibility:** Universal
- **My patterns:**
  - Standard: `<img id="image" src="terry-davis.jpg" alt="Terry A. Davis 1990">`
  - Logo: `<img id="header-img" src="logo.png" alt="Zenith Logo">`
  - Responsive: `<img src="hero.jpg" alt="Hero" style="max-width: 100%; height: auto;">`

**`<video>`**
- **When:** Embedded video content
- **Attributes:**
  - `src` → Video file
  - `controls` → Show player controls
  - `autoplay` → Auto play (use sparingly)
  - `loop` → Repeat video
  - `muted` → Start muted (required for autoplay on many browsers)
  - `poster` → Thumbnail image
- **Compatibility:** HTML5+ (MP4, WebM, Ogg)
- **Found in:** Product Landing (requirement)

**`<audio>`**
- **Similar to video:** `src`, `controls`, `autoplay`, `loop`, `muted`
- **Compatibility:** HTML5+ (MP3, WAV, Ogg)

**`<figure>` & `<figcaption>`**
- **When:** Images/diagrams with captions
- **Why:** Semantic grouping
- **Example:**
```html
<figure>
    <img src="lasagna.jpg" alt="Lasagna on plate">
    <figcaption>Delicious <em>LASAGNA</em> with cheese</figcaption>
</figure>
```

### 📝 **FORMS**

**`<form>`**
- **When:** User input collection
- **Attributes:**
  - `id` → For styling/JavaScript
  - `action` → Submission URL (FormSubmit.co in my projects)
  - `method` → `POST` (secure) or `GET` (visible in URL)
  - `onsubmit` → JavaScript validation
  - `novalidate` → Disable browser validation
- **My pattern:** FormSubmit.co integration
- **Example:**
```html
<form id="form" action="https://formsubmit.co/your@email.com" method="POST">
    <input type="hidden" name="_next" value="thank-you.html">
    <input type="hidden" name="_captcha" value="false">
    <!-- Form inputs -->
    <button type="submit">Submit</button>
</form>
```

**`<input>`**
- **Types used in my projects:**
  | **Type** | **Use Case** | **Attributes** | **Example** |
  |----------|--------------|----------------|-------------|
  | `text` | Names, general text | `placeholder`, `maxlength` | `<input type="text" id="name">` |
  | `email` | Email addresses | `required`, `pattern` | `<input type="email" id="email" required>` |
  | `number` | Numeric input | `min`, `max`, `step` | `<input type="number" min="1" max="100">` |
  | `radio` | Single choice | `name` (grouping), `value` | `<input type="radio" name="size" value="small">` |
  | `checkbox` | Multiple choices | `checked`, `value` | `<input type="checkbox" id="subscribe" checked>` |
  | `submit` | Form submission | `value` (button text) | `<input type="submit" value="Send">` |
  | `file` | File upload | `accept`, `multiple` | `<input type="file" accept=".pdf,.jpg">` |
  | `password` | Hidden text | `minlength`, `pattern` | `<input type="password" minlength="8">` |
  | `date` | Date picker | `min`, `max` | `<input type="date" min="2024-01-01">` |

- **Common attributes:**
  - `id` → Links to `<label for="id">`
  - `name` → Form data key (required for submission)
  - `placeholder` → Hint text
  - `required` → Browser validation
  - `disabled`/`readonly` → Input state
  - `autocomplete` → Browser auto-fill
  - `pattern` → Regex validation

**`<label>`**
- **When:** **EVERY form input** (accessibility requirement)
- **Why:** Clickable area, screen reader support
- **Attributes:** `for="input-id"` (links to input)
- **My patterns:**
  - Wrapping: `<label><input type="checkbox"> I agree</label>`
  - Separate: `<label for="email">Email</label><input id="email">`
- **Mistake:** Missing `for` attribute or incorrect `id` reference

**`<textarea>`**
- **When:** Multi-line text input (comments, bios)
- **Attributes:**
  - `rows` → Visible lines
  - `cols` → Visible width (use CSS instead)
  - `placeholder` → Hint text
  - `maxlength` → Character limit
- **My pattern:** `resize: vertical;` in CSS
- **Example:**
```html
<textarea id="comments" name="comments" rows="4" 
          placeholder="Enter your comments here..."></textarea>
```

**`<select>` & `<option>`**
- **When:** Dropdown selection
- **Attributes for `<select>`:**
  - `multiple` → Allow multiple selections
  - `size` → Number of visible options
- **Attributes for `<option>`:**
  - `value` → Submitted value
  - `selected` → Pre-selected option
  - `disabled` → Unselectable option
- **Best practice:** First option as disabled placeholder
- **Example:**
```html
<select id="role" name="role" required>
    <option disabled selected value>Select your role</option>
    <option value="student">Student</option>
    <option value="developer">Developer</option>
</select>
```

**`<button>`**
- **Types:**
  - `type="submit"` → Form submission (default in forms)
  - `type="button"` → Generic button (JavaScript actions)
  - `type="reset"` → Form reset
- **Attributes:**
  - `disabled` → Non-interactive button
  - `form` → Associate with form (outside `<form>`)
  - `onclick` → JavaScript handler
- **My pattern:** Use `<button>` over `<input type="submit">` for better styling control
- **Example:**
```html
<button type="submit" class="btn-primary">Submit Form</button>
<button type="button" onclick="openModal()">Open Modal</button>
```

**`<fieldset>` & `<legend>`**
- **When:** Grouping related form inputs
- **Why:** Accessibility, visual grouping
- **Example:**
```html
<fieldset>
    <legend>Account Information (required)</legend>
    <label>Email: <input type="email" required></label>
    <label>Password: <input type="password" required></label>
</fieldset>
```
- **Found in:** Survey Form, Registration Form, Accessibility Quiz

### 📊 **TABLES**

**`<table>`**
- **When:** Tabular data (not for layout)
- **Why:** Semantic table structure
- **Accessibility:** Use `<caption>`, scope attributes
- **Found in:** Balance Sheet project
- **Structure:**
```html
<table>
    <caption>Monthly Sales Report</caption>
    <thead>
        <tr>
            <th scope="col">Month</th>
            <th scope="col">Sales</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>January</td>
            <td>$5,000</td>
        </tr>
    </tbody>
    <tfoot>
        <tr>
            <td>Total</td>
            <td>$60,000</td>
        </tr>
    </tfoot>
</table>
```

### ⭐ **SPECIAL ELEMENTS**

**`<address>`**
- **When:** Contact information
- **Why:** Semantic meaning
- **Found in:** Accessibility.html footer
- **Example:** `<address>123 Street, City</address>`

**`<blockquote>`**
- **When:** Quoted text from another source
- **Attributes:** `cite` (source URL)
- **Found in:** Magazine layout
- **Example:** `<blockquote class="quote">"To be or not to be"</blockquote>`

**`<code>`**
- **When:** Inline or block code snippets
- **Why:** Semantic code representation
- **My patterns:**
  - Inline: `<p>Use <code>console.log()</code> for debugging.</p>`
  - Block: `<pre><code>const x = 10;</code></pre>`
- **Styling:** Monospace font, background color

**`<pre>`**
- **When:** Preformatted text (preserves whitespace)
- **Use with:** `<code>` for code blocks
- **Example:**
```html
<pre><code>
function hello() {
    console.log("Hello World");
}
</code></pre>
```

### ♿ **ACCESSIBILITY ATTRIBUTES**

**`role`**
- **When:** ARIA landmark roles when native semantics insufficient
- **Values:** `navigation`, `main`, `region`, `dialog`, `alert`
- **Found in:** Accessibility.html
- **Example:** `<div role="navigation">` (if not using `<nav>`)

**`aria-*` attributes**
- **`aria-label`:** Label for elements without visible text
  - `<button aria-label="Close menu">X</button>`
- **`aria-labelledby`:** Reference to existing label element
  - `<section aria-labelledby="section1-heading">`
- **`aria-describedby`:** Reference to description
- **`aria-hidden="true"`:** Hide from screen readers
  - `<div id="years" aria-hidden="true">` (Balance Sheet)
- **`aria-live`:** Dynamic content announcements
  - `aria-live="polite"` or `aria-live="assertive"`

**`.sr-only` class (Screen Reader Only)**
- **When:** Content for screen readers only
- **CSS Pattern:**
```css
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
```
- **Found in:** Balance Sheet project

### 🔧 **CUSTOM ATTRIBUTES**

**`data-*` attributes**
- **When:** Store custom data for JavaScript
- **Syntax:** `data-` prefix followed by name
- **Example:** `<div data-user-id="123" data-role="admin">`
- **JavaScript access:** `element.dataset.userId`

**`id` vs `class`**
| **Attribute** | **When to Use** | **Uniqueness** | **CSS Selector** | **My Naming** |
|---------------|-----------------|----------------|------------------|---------------|
| **`id`** | Unique elements | One per page | `#id-name` | kebab-case (`nav-bar`, `main-content`) |
| **`class`** | Reusable styles | Multiple | `.class-name` | kebab-case, BEM-like (`card`, `card__title`) |

- **Best practices:**
  - Use `id` for: JavaScript hooks, anchor links, form labels
  - Use `class` for: CSS styling, component patterns
  - Avoid: Styling with IDs (high specificity)

### 🔤 **SPECIAL CHARACTERS (HTML Entities)**

| **Entity** | **Character** | **Use When** |
|------------|---------------|--------------|
| `&nbsp;` | Non-breaking space | Prevent line breaks |
| `&lt;` | < | Less than in code |
| `&gt;` | > | Greater than in code |
| `&amp;` | & | Ampersand in text |
| `&copy;` | © | Copyright symbol |
| `&trade;` | ™ | Trademark symbol |
| `&reg;` | ® | Registered trademark |
| `&quot;` | " | Double quotes in attributes |

---

## 🎨 **2. CSS PROPERTIES MASTER LIST**

### 📐 **LAYOUT PROPERTIES**

**`display`**
| **Value** | **When to Use** | **Example from My Code** | **Browser Support** |
|-----------|-----------------|--------------------------|---------------------|
| `flex` | 1D layouts (navbars, centering) | `.nav { display: flex; }` (All projects) | Universal (IE11+) |
| `grid` | 2D layouts (galleries, page structure) | `.gallery { display: grid; }` (13Grid.html) | Universal (IE11 partial) |
| `block` | Full-width elements (default for divs) | `.card { display: block; }` | Universal |
| `inline-block` | Side-by-side with width/height | `.btn { display: inline-block; }` | Universal |
| `none` | Hide elements completely | `.hidden { display: none; }` | Universal |
| `inline` | Text-level elements (span, a) | Default for `<span>` | Universal |

**`position`**
| **Value** | **When to Use** | **Offset Properties** | **Stacking Context** | **My Usage** |
|-----------|-----------------|----------------------|---------------------|--------------|
| `static` | Default (not positioned) | Ignored | No | Not explicitly set |
| `relative` | "Nudge" element, parent for absolute | `top`, `left`, etc. | Yes | Gallery overlays |
| `absolute` | Position relative to nearest positioned parent | All four offsets | Yes | Tooltips, overlays |
| `fixed` | Viewport-relative (navbar, modals) | All four offsets | Yes | Navbars in Product Landing |
| `sticky` | Scrolls then sticks at threshold | `top`, `bottom` | Yes | Balance Sheet years |

**`z-index`**
- **When:** Layering positioned elements
- **Rule:** Only works with `position` ≠ `static`
- **My values hierarchy:**
  - `1-100`: Background elements
  - `101-500`: Content layer
  - `501-999`: Overlays
  - `1000`: Fixed headers
  - `2000+`: Modals, dropdowns
- **Best practice:** Use variables for consistency
- **Example:** `z-index: var(--z-modal);`

### 🔲 **FLEXBOX PROPERTIES**

**Container Properties:**
| **Property** | **Values** | **When to Use** | **My Patterns** |
|--------------|------------|-----------------|-----------------|
| `flex-direction` | `row`, `column`, `row-reverse`, `column-reverse` | Layout direction | `row` (desktop nav), `column` (mobile) |
| `justify-content` | `flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly` | Main axis alignment | `space-between` (nav), `center` (hero) |
| `align-items` | `stretch`, `flex-start`, `center`, `flex-end`, `baseline` | Cross axis alignment | `center` (vertical centering) |
| `flex-wrap` | `nowrap`, `wrap`, `wrap-reverse` | Allow wrapping | `wrap` (responsive layouts) |
| `gap` | `px`, `rem`, `em` | Spacing between items | `gap: 20px;` (cards) |

**Item Properties:**
| **Property** | **Values** | **When to Use** | **Example** |
|--------------|------------|-----------------|-------------|
| `flex` | `grow shrink basis` | Item sizing | `flex: 1;` (equal distribution) |
| `align-self` | Same as `align-items` | Override alignment | `align-self: flex-end;` |
| `order` | Integer | Visual reordering | `order: 2;` |

**Common Flexbox Patterns:**
```css
/* Perfect centering */
.centered {
    display: flex;
    justify-content: center;
    align-items: center;
}

/* Navbar pattern */
.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 5%;
}

/* Responsive row → column */
.container {
    display: flex;
    flex-direction: row;
    gap: 20px;
}
@media (max-width: 768px) {
    .container {
        flex-direction: column;
    }
}
```

### 🎯 **GRID PROPERTIES**

**Container Properties:**
| **Property** | **Values** | **When to Use** | **My Patterns** |
|--------------|------------|-----------------|-----------------|
| `grid-template-columns` | Track sizes | Define columns | `repeat(auto-fit, minmax(300px, 1fr))` |
| `grid-template-rows` | Track sizes | Define rows | `repeat(3, min-content)` |
| `grid-template-areas` | Area names | Visual layout | `"header header" "sidebar main"` |
| `gap` | `px`, `rem` | Spacing | `gap: 30px;` (galleries) |
| `justify-items` | `start`, `center`, `end`, `stretch` | Item alignment | `center` (centered content) |
| `align-items` | Same as above | Vertical alignment | `center` |
| `place-items` | Shorthand | Both alignments | `place-items: center;` |

**Item Properties:**
| **Property** | **Values** | **When to Use** | **Example** |
|--------------|------------|-----------------|-------------|
| `grid-column` | Line numbers | Column placement | `grid-column: 1 / 3;` |
| `grid-row` | Line numbers | Row placement | `grid-row: span 2;` |
| `grid-area` | Area name | Area assignment | `grid-area: sidebar;` |

**Common Grid Patterns:**
```css
/* Responsive card grid */
.card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
}

/* Magazine layout */
.magazine {
    display: grid;
    grid-template-columns: 2fr 1fr;
    grid-template-rows: auto auto 1fr;
    grid-template-areas: 
        "header header"
        "main sidebar"
        "footer footer";
}

/* Centering */
.centered-grid {
    display: grid;
    place-items: center; /* Both axes */
}
```

### 📦 **BOX MODEL**

**`box-sizing`**
- **Values:** `content-box` (default), `border-box`
- **When:** **Always set globally**
- **Why:** Includes padding/border in width calculation
- **My pattern:** Universal reset
```css
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}
```

**`width` & `height`**
| **Unit** | **When to Use** | **Example** | **Responsive?** |
|----------|-----------------|-------------|-----------------|
| `px` | Fixed elements (borders, icons) | `width: 24px;` | No |
| `%` | Fluid layouts (relative to parent) | `width: 100%;` | Yes |
| `vw`/`vh` | Viewport-relative (full-screen sections) | `height: 100vh;` | Yes |
| `rem` | Root-relative (typography, spacing) | `width: 20rem;` | Yes |
| `em` | Component-relative (buttons, cards) | `padding: 1em;` | Yes |
| `ch` | Character-based (text containers) | `max-width: 70ch;` | Yes |
| `min-content`/`max-content` | Intrinsic sizing | `width: min-content;` | Yes |

**`margin` & `padding`**
- **Shorthand:** `top right bottom left` (clockwise)
- **Common patterns:**
  - Symmetric: `margin: 20px;` (all sides)
  - Vertical/horizontal: `padding: 20px 40px;` (top/bottom, left/right)
  - Auto centering: `margin: 0 auto;` (horizontal center)
  - Negative margins: `margin-top: -50px;` (overlap effects)
- **Performance:** Use `gap` instead of margins in flex/grid containers

### 🌈 **COLORS & BACKGROUNDS**

**Color Formats:**
| **Format** | **Syntax** | **When to Use** | **Example** |
|------------|------------|-----------------|-------------|
| **Hex** | `#RRGGBB` or `#RGB` | Solid colors | `#0a192f` (dark blue) |
| **RGB** | `rgb(255, 255, 255)` | Opaque colors | `rgb(100, 255, 218)` |
| **RGBA** | `rgba(255, 255, 255, 0.5)` | Transparency | `rgba(255, 255, 255, 0.1)` |
| **HSL** | `hsl(186, 76%, 16%)` | Human-readable | `hsl(186, 76%, 16%)` |
| **HSLA** | `hsla(186, 76%, 16%, 0.8)` | HSL + alpha | `hsla(186, 76%, 16%, 0.8)` |
| **Named** | `white`, `transparent` | Common colors | `transparent` |

**Background Properties:**
| **Property** | **Values** | **When to Use** | **My Examples** |
|--------------|------------|-----------------|-----------------|
| `background` | Shorthand | Combine multiple | `background: #0a192f url(bg.jpg) center/cover;` |
| `background-color` | Color values | Solid backgrounds | `background-color: var(--bg-dark);` |
| `background-image` | `url()`, gradients | Images, gradients | `background-image: linear-gradient(...);` |
| `background-size` | `cover`, `contain`, `100% 100%` | Image scaling | `background-size: cover;` (hero) |
| `background-position` | `center`, `top left`, etc. | Image position | `background-position: center;` |
| `background-repeat` | `repeat`, `no-repeat` | Tiling | `background-repeat: no-repeat;` |
| `background-attachment` | `scroll`, `fixed` | Parallax effects | `background-attachment: fixed;` |

**Gradient Patterns:**
```css
/* Linear gradient */
.hero {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Radial gradient */
.glow {
    background: radial-gradient(circle at 50% 80%, #ffd194 0%, #70e1f5 50%);
}

/* Multiple backgrounds */
.starry-sky {
    background-image: 
        radial-gradient(circle at 20% 30%, rgba(77, 124, 254, 0.15) 0%, transparent 50%),
        radial-gradient(circle at 80% 70%, rgba(147, 51, 234, 0.15) 0%, transparent 50%);
}

/* Glassmorphism effect */
.glass {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
}
```

### ✍️ **TYPOGRAPHY**

**Font Properties:**
| **Property** | **Values** | **When to Use** | **Best Practices** |
|--------------|------------|-----------------|--------------------|
| `font-family` | Font stack | Early in CSS | Include fallbacks: `'Inter', sans-serif;` |
| `font-size` | `px`, `rem`, `em`, `vw` | Type scale | Use `rem` for accessibility |
| `font-weight` | `100-900` or names | Emphasis | `400` (normal), `700` (bold) |
| `line-height` | Unitless (1.6) or units | Readability | 1.5-1.8 for body text |
| `letter-spacing` | `px`, `em` | Uppercase text | `1px` for headings |
| `text-align` | `left`, `center`, `right`, `justify` | Text alignment | Avoid `justify` on short lines |

**Text Properties:**
| **Property** | **Values** | **When to Use** | **Example** |
|--------------|------------|-----------------|-------------|
| `text-transform` | `uppercase`, `lowercase`, `capitalize` | Text casing | `text-transform: uppercase;` (nav) |
| `text-decoration` | `none`, `underline`, `overline` | Link styling | `text-decoration: none;` (remove default) |
| `text-shadow` | `x y blur color` | Text effects | `text-shadow: 0 0 10px rgba(0, 242, 255, 0.5);` |
| `white-space` | `normal`, `nowrap`, `pre` | Whitespace handling | `white-space: nowrap;` (buttons) |
| `word-break` | `normal`, `break-all`, `keep-all` | Long word handling | `word-break: break-word;` |
| `overflow-wrap` | `normal`, `break-word` | Text wrapping | `overflow-wrap: break-word;` |

**Responsive Typography:**
```css
/* Fluid typography with clamp() */
h1 {
    font-size: clamp(2rem, 5vw, 4rem);
}

/* Root font size for easy rem calculations */
html {
    font-size: 62.5%; /* 1rem = 10px */
}
body {
    font-size: 1.6rem; /* 16px */
}

/* Viewport-based typography */
.hero-title {
    font-size: min(5vw, 4.5rem);
}
```

### 🖼️ **BORDERS & SHADOWS**

**Border Properties:**
| **Property** | **Values** | **When to Use** | **Example** |
|--------------|------------|-----------------|-------------|
| `border` | `width style color` | All borders | `border: 2px solid #64ffda;` |
| `border-radius` | `px`, `%`, multiple values | Rounded corners | `border-radius: 20px;` (cards) |
| `border-color` | Color values | Border color | `border-color: rgba(255, 255, 255, 0.1);` |
| `border-style` | `solid`, `dashed`, `dotted` | Border style | `border-style: dashed;` |
| `border-width` | `px`, `rem`, `em` | Border thickness | `border-width: 2px;` |

**Shadow Properties:**
| **Property** | **Syntax** | **When to Use** | **My Patterns** |
|--------------|------------|-----------------|-----------------|
| `box-shadow` | `x-offset y-offset blur spread color inset` | Depth, elevation | `box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);` |
| `text-shadow` | `x-offset y-offset blur color` | Text effects | `text-shadow: 0 0 10px currentColor;` |
| `drop-shadow()` | `filter: drop-shadow(...)` | Irregular shapes | `filter: drop-shadow(0 5px 10px #000);` |

**Common Border/Shadow Patterns:**
```css
/* Card styling */
.card {
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    transition: box-shadow 0.3s ease;
}
.card:hover {
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

/* Pill-shaped buttons */
.btn {
    border-radius: 50px;
    border: 2px solid transparent;
    background-clip: padding-box;
}

/* Neon glow effect */
.neon {
    text-shadow: 0 0 5px #fff, 0 0 10px #fff, 0 0 20px #64ffda;
    box-shadow: 0 0 20px rgba(100, 255, 218, 0.5);
}
```

### 🔄 **TRANSFORMS**

**Transform Functions:**
| **Function** | **Effect** | **When to Use** | **Example** |
|--------------|------------|-----------------|-------------|
| `translate(x, y)` | Move element | Hover effects, animations | `transform: translateY(-10px);` |
| `scale(x, y)` | Resize element | Hover zoom | `transform: scale(1.05);` |
| `rotate(deg)` | Rotate element | Loading spinners | `transform: rotate(45deg);` |
| `skew(x, y)` | Skew element | Creative layouts | `transform: skew(0deg, 44deg);` |
| `matrix()` | Combine transforms | Complex transformations | `transform: matrix(...);` |

**Transform Properties:**
| **Property** | **Values** | **When to Use** | **Example** |
|--------------|------------|-----------------|-------------|
| `transform` | Transform functions | Apply transformations | `transform: rotate(45deg) scale(1.1);` |
| `transform-origin` | `50% 50%`, `top left`, etc. | Change pivot point | `transform-origin: 0% 0%;` |
| `transform-style` | `flat`, `preserve-3d` | 3D transformations | `transform-style: preserve-3d;` |
| `perspective` | `px`, `none` | 3D perspective | `perspective: 1000px;` |

**Performance Notes:**
- Use `transform` and `opacity` for animations (GPU accelerated)
- Avoid animating `height`, `width`, `margin`, `padding` (causes layout thrashing)
- **Hardware acceleration:** `transform: translateZ(0);`

### ✨ **TRANSITIONS & ANIMATIONS**

**`transition`**
- **Syntax:** `property duration timing-function delay`
- **Properties:**
  - `transition-property`: Specific properties or `all`
  - `transition-duration`: Time in `s` or `ms`
  - `transition-timing-function`: `ease`, `linear`, `ease-in-out`, `cubic-bezier()`
  - `transition-delay`: Delay before starting
- **My patterns:**
```css
/* Simple hover */
.btn {
    transition: all 0.3s ease;
}

/* Multiple properties */
.card {
    transition: transform 0.4s ease, box-shadow 0.4s ease;
}

/* Custom timing */
.modal {
    transition: all 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);
}
```

**`animation` & `@keyframes`**
- **Animation properties:**
  - `animation-name`: Keyframes name
  - `animation-duration`: Total time
  - `animation-timing-function`: Timing function
  - `animation-delay`: Start delay
  - `animation-iteration-count`: `infinite`, number
  - `animation-direction`: `normal`, `reverse`, `alternate`
  - `animation-fill-mode`: `forwards`, `backwards`, `both`
  - `animation-play-state`: `running`, `paused`
- **Keyframes syntax:**
```css
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

@keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-20px); }
}
```

**Animation Patterns:**
```css
/* Usage */
.loading {
    animation: spin 1s linear infinite;
}

/* Page load animation */
.fade-in {
    animation: fadeIn 0.8s ease-out;
}

/* Respect user preferences */
@media (prefers-reduced-motion: no-preference) {
    .animated {
        animation: fadeIn 0.8s ease-out;
    }
}
```

### 🎛️ **CSS VARIABLES (CUSTOM PROPERTIES)**

**Definition & Usage:**
```css
/* Define in :root for global scope */
:root {
    --primary-color: #64ffda;
    --bg-dark: #0a192f;
    --spacing: 1rem;
    --font-heading: 'Orbitron', sans-serif;
}

/* Define in component for local scope */
.card {
    --card-padding: 2rem;
    padding: var(--card-padding);
}

/* Usage */
.element {
    color: var(--primary-color);
    background-color: var(--bg-dark);
    margin: calc(var(--spacing) * 2);
}

/* Fallback value */
.element {
    color: var(--custom-color, #000); /* Falls back to #000 */
}
```

**Advanced Patterns:**
```css
/* Theme switching */
:root {
    --bg-color: #fff;
    --text-color: #000;
}
[data-theme="dark"] {
    --bg-color: #000;
    --text-color: #fff;
}

/* Dynamic values with calc() */
.container {
    --columns: 3;
    --gap: 20px;
    width: calc(100% - (var(--gap) * (var(--columns) - 1)));
}

/* Media query adjustments */
:root {
    --font-size: 16px;
}
@media (min-width: 768px) {
    :root {
        --font-size: 18px;
    }
}
```

### 📱 **RESPONSIVE DESIGN**

**Media Queries:**
```css
/* Mobile-first approach (min-width) */
/* Base styles (mobile) */
.container { padding: 1rem; }

/* Tablet */
@media (min-width: 768px) {
    .container { padding: 2rem; }
}

/* Desktop */
@media (min-width: 1024px) {
    .container { padding: 3rem; }
}

/* Desktop-first approach (max-width) */
/* Base styles (desktop) */
.container { padding: 3rem; }

/* Tablet */
@media (max-width: 1023px) {
    .container { padding: 2rem; }
}

/* Mobile */
@media (max-width: 767px) {
    .container { padding: 1rem; }
}
```

**Common Breakpoints:**
| **Device** | **Breakpoint** | **Use Case** |
|------------|----------------|--------------|
| Mobile | `max-width: 480px` | Small phones |
| Mobile | `max-width: 768px` | Most phones, small tablets |
| Tablet | `max-width: 992px` | Tablets in portrait |
| Desktop | `max-width: 1200px` | Small laptops |
| Large Desktop | `min-width: 1201px` | Large screens |

**Responsive Patterns:**
```css
/* Responsive grid */
.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
}

/* Responsive images */
.responsive-img {
    max-width: 100%;
    height: auto;
}

/* Fluid typography */
.fluid-text {
    font-size: clamp(1rem, 2.5vw, 2rem);
}

/* Hide/show elements */
.mobile-only { display: block; }
.desktop-only { display: none; }

@media (min-width: 768px) {
    .mobile-only { display: none; }
    .desktop-only { display: block; }
}
```

### 🎭 **PSEUDO-CLASSES & PSEUDO-ELEMENTS**

**Common Pseudo-classes:**
| **Pseudo-class** | **When Active** | **Use Case** | **Example** |
|------------------|-----------------|--------------|-------------|
| `:hover` | Mouse over element | Interactive states | `a:hover { color: blue; }` |
| `:focus` | Element focused (keyboard/mouse) | Accessibility | `input:focus { outline: 2px solid blue; }` |
| `:active` | Element being activated | Click feedback | `button:active { transform: scale(0.98); }` |
| `:visited` | Visited link | Link styling | `a:visited { color: purple; }` |
| `:checked` | Checked radio/checkbox | Form states | `input:checked + label { font-weight: bold; }` |
| `:disabled` | Disabled form element | UI states | `input:disabled { opacity: 0.5; }` |
| `:first-child` | First child of parent | Styling lists | `li:first-child { border-top: none; }` |
| `:last-child` | Last child of parent | Styling lists | `li:last-child { border-bottom: none; }` |
| `:nth-child(n)` | Specific child position | Zebra striping | `tr:nth-child(even) { background: #f5f5f5; }` |
| `:not(selector)` | Elements not matching selector | Exclusions | `input:not([type="submit"]) { width: 100%; }` |

**Pseudo-elements:**
| **Pseudo-element** | **Creates** | **Content Required** | **Example** |
|--------------------|-------------|---------------------|-------------|
| `::before` | First child of element | `content: "";` | `.btn::before { content: "★ "; }` |
| `::after` | Last child of element | `content: "";` | `.link::after { content: " ↗"; }` |
| `::first-letter` | First letter of text | None | `p::first-letter { font-size: 2em; }` |
| `::first-line` | First line of text | None | `p::first-line { font-weight: bold; }` |
| `::selection` | Selected text | None | `::selection { background: yellow; }` |
| `::placeholder` | Input placeholder text | None | `input::placeholder { color: #999; }` |

**Patterns with Pseudo-elements:**
```css
/* Underline animation */
.link {
    position: relative;
}
.link::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 2px;
    background: var(--primary-color);
    transition: width 0.3s ease;
}
.link:hover::after {
    width: 100%;
}

/* Custom bullet points */
.custom-list li::before {
    content: '→ ';
    color: var(--primary-color);
    margin-right: 10px;
}

/* Gradient borders */
.gradient-border {
    position: relative;
}
.gradient-border::before {
    content: '';
    position: absolute;
    top: -2px; left: -2px; right: -2px; bottom: -2px;
    background: linear-gradient(45deg, red, blue);
    border-radius: inherit;
    z-index: -1;
}
```

### 🚀 **ADVANCED PROPERTIES**

**`clip-path`**
- **When:** Custom shapes, masking
- **Values:** `polygon()`, `circle()`, `ellipse()`, `inset()`
- **Example:**
```css
.triangle {
    clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
}
.speech-bubble {
    clip-path: polygon(0% 0%, 100% 0%, 100% 75%, 75% 75%, 75% 100%, 50% 75%, 0% 75%);
}
```

**`object-fit`**
- **When:** Control image/video aspect ratio in container
- **Values:**
  - `cover`: Fill container, maintain ratio, crop if needed
  - `contain`: Fit entirely, maintain ratio, letterbox if needed
  - `fill`: Stretch to fit, ignore ratio
  - `none`: Original size, crop if needed
- **Example:** `img { object-fit: cover; width: 100%; height: 300px; }`

**`aspect-ratio`**
- **When:** Maintain element proportions
- **Values:** `16/9`, `4/3`, `1/1`
- **Example:** `.video-container { aspect-ratio: 16/9; }`

**`scroll-behavior`**
- **When:** Smooth scrolling for anchor links
- **Values:** `auto`, `smooth`
- **Example:**
```css
html {
    scroll-behavior: smooth;
    scroll-padding-top: 80px; /* Account for fixed header */
}
```

**`will-change`**
- **When:** Hint browser about upcoming changes
- **Use sparingly:** Only for elements that will animate
- **Example:** `.animated { will-change: transform, opacity; }`

**`backface-visibility`**
- **When:** 3D transformations
- **Values:** `visible`, `hidden`
- **Example:** `.card { backface-visibility: hidden; }`

### 📏 **UNITS REFERENCE**

| **Unit** | **Relative To** | **When to Use** | **Example** |
|----------|-----------------|-----------------|-------------|
| `px` | Pixels (absolute) | Borders, small details | `border: 1px solid;` |
| `%` | Parent element | Fluid layouts | `width: 100%;` |
| `em` | Parent font size | Component-relative sizing | `padding: 1em;` |
| `rem` | Root font size | Global scaling | `font-size: 1.6rem;` |
| `vw` | Viewport width | Full-width elements | `width: 100vw;` |
| `vh` | Viewport height | Full-height sections | `height: 100vh;` |
| `vmin` | Smaller viewport dimension | Responsive squares | `width: 100vmin;` |
| `vmax` | Larger viewport dimension | Large background elements | `font-size: 5vmax;` |
| `ch` | Width of "0" character | Text containers | `max-width: 70ch;` |
| `ex` | Height of "x" character | Vertical typography | Rarely used |
| `fr` | Fraction of available space | Grid layouts | `grid-template-columns: 1fr 2fr;` |

---

## 💼 **3. PATTERNS FROM MY CODEBASE**

### 🧭 **NAVIGATION STRUCTURES**

**Fixed Header Pattern:**
```html
<!-- HTML -->
<header id="header">
    <nav id="navbar">
        <div class="logo">Brand</div>
        <ul class="nav-links">
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
        </ul>
    </nav>
</header>
```
```css
/* CSS */
#header {
    position: fixed;
    top: 0;
    width: 100%;
    background: rgba(10, 25, 47, 0.95);
    backdrop-filter: blur(10px);
    z-index: 1000;
}

#navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 5%;
    max-width: 1200px;
    margin: 0 auto;
}

.nav-links {
    display: flex;
    gap: 2rem;
    list-style: none;
}

.nav-links a {
    color: white;
    text-decoration: none;
    transition: color 0.3s ease;
}

.nav-links a:hover {
    color: var(--primary-color);
}

/* Active link */
.nav-links a.active {
    color: var(--primary-color);
    border-bottom: 2px solid var(--primary-color);
}

/* Mobile menu */
@media (max-width: 768px) {
    .nav-links {
        display: none; /* Transform to hamburger menu */
    }
}
```

**Sidebar Navigation (Documentation Page):**
```html
<nav id="navbar">
    <header>Documentation</header>
    <ul>
        <li><a class="nav-link" href="#introduction">Introduction</a></li>
        <li><a class="nav-link" href="#getting_started">Getting Started</a></li>
    </ul>
</nav>
<main id="main-doc">...</main>
```
```css
#navbar {
    position: fixed;
    left: 0;
    top: 0;
    width: 300px;
    height: 100vh;
    border-right: 2px solid #ddd;
    overflow-y: auto;
}
#main-doc {
    margin-left: 310px;
    padding: 20px;
}
@media (max-width: 768px) {
    #navbar {
        position: relative;
        width: 100%;
        height: auto;
        border-right: none;
        border-bottom: 2px solid #ddd;
    }
    #main-doc {
        margin-left: 0;
    }
}
```

**Responsive Hamburger Menu:**
```html
<button class="hamburger" aria-label="Menu" aria-expanded="false">
    <span></span>
    <span></span>
    <span></span>
</button>
<nav class="mobile-nav">
    <ul>...</ul>
</nav>
```
```css
.hamburger {
    display: none;
    background: none;
    border: none;
    cursor: pointer;
    padding: 10px;
}

.hamburger span {
    display: block;
    width: 25px;
    height: 3px;
    background: white;
    margin: 5px 0;
    transition: 0.3s;
}

@media (max-width: 768px) {
    .hamburger {
        display: block;
    }
    .nav-links {
        display: none;
    }
    .nav-links.active {
        display: flex;
        flex-direction: column;
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        background: var(--bg-dark);
    }
}
```

### 🃏 **CARD COMPONENTS**

**Basic Card Pattern:**
```html
<div class="card">
    <img src="image.jpg" alt="Description" class="card-img">
    <div class="card-content">
        <h3 class="card-title">Card Title</h3>
        <p class="card-text">Card description goes here.</p>
        <a href="#" class="card-link">Learn More</a>
    </div>
</div>
```
```css
.card {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 20px;
    overflow: hidden;
    transition: all 0.3s ease;
}

.card:hover {
    transform: translateY(-10px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.card-img {
    width: 100%;
    height: 200px;
    object-fit: cover;
}

.card-content {
    padding: 1.5rem;
}

.card-title {
    margin-bottom: 0.5rem;
    font-size: 1.5rem;
}

.card-text {
    color: var(--text-muted);
    margin-bottom: 1rem;
}

.card-link {
    display: inline-block;
    color: var(--primary-color);
    text-decoration: none;
    font-weight: 500;
}
```

**Card Grid Layout:**
```css
.card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
    padding: 2rem;
}
```

### 📋 **FORM PATTERNS**

**Form Group Pattern:**
```html
<div class="form-group">
    <label for="email">Email Address</label>
    <input type="email" id="email" name="email" 
           placeholder="you@example.com" required>
    <div class="error-message">Please enter a valid email</div>
</div>
```
```css
.form-group {
    margin-bottom: 1.5rem;
}

label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
}

input, textarea, select {
    width: 100%;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.05);
    border: 2px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: white;
    font-family: inherit;
    font-size: 1rem;
    transition: all 0.3s ease;
}

input:focus, textarea:focus, select:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 10px rgba(100, 255, 218, 0.3);
}

.error-message {
    color: #ff6b6b;
    font-size: 0.875rem;
    margin-top: 0.25rem;
    display: none;
}

input:invalid:not(:placeholder-shown) + .error-message {
    display: block;
}
```

**Checkbox/Radio Group:**
```html
<fieldset>
    <legend>Choose your interests:</legend>
    <div class="checkbox-group">
        <label>
            <input type="checkbox" name="interests" value="web-dev">
            <span class="checkmark"></span>
            Web Development
        </label>
        <label>
            <input type="checkbox" name="interests" value="design">
            <span class="checkmark"></span>
            Design
        </label>
    </div>
</fieldset>
```

### 🦸 **HERO SECTIONS**

**Full-Screen Hero:**
```html
<section class="hero">
    <div class="hero-content">
        <h1 class="hero-title">Build Amazing Things</h1>
        <p class="hero-subtitle">A tagline that describes your product</p>
        <div class="hero-buttons">
            <a href="#features" class="btn btn-primary">Get Started</a>
            <a href="#demo" class="btn btn-secondary">Watch Demo</a>
        </div>
    </div>
</section>
```
```css
.hero {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #0a192f 0%, #112240 100%);
    position: relative;
    overflow: hidden;
}

.hero::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('pattern.svg') repeat;
    opacity: 0.1;
}

.hero-content {
    text-align: center;
    max-width: 800px;
    padding: 2rem;
    z-index: 1;
}

.hero-title {
    font-size: clamp(2.5rem, 5vw, 4rem);
    margin-bottom: 1rem;
    background: linear-gradient(135deg, #64ffda 0%, #00b4d8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.hero-subtitle {
    font-size: 1.25rem;
    color: var(--text-muted);
    margin-bottom: 2rem;
}

.hero-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
}
```

### 👣 **FOOTER PATTERNS**

**Multi-Column Footer:**
```html
<footer class="footer">
    <div class="footer-content">
        <div class="footer-section">
            <h3>Company</h3>
            <ul>
                <li><a href="#about">About</a></li>
                <li><a href="#careers">Careers</a></li>
            </ul>
        </div>
        <div class="footer-section">
            <h3>Resources</h3>
            <ul>
                <li><a href="#docs">Documentation</a></li>
                <li><a href="#blog">Blog</a></li>
            </ul>
        </div>
        <div class="footer-section">
            <h3>Connect</h3>
            <div class="social-links">
                <a href="#" aria-label="GitHub"><i class="fab fa-github"></i></a>
                <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
            </div>
        </div>
    </div>
    <div class="footer-bottom">
        <p>&copy; 2024 Company Name. All rights reserved.</p>
    </div>
</footer>
```
```css
.footer {
    background: var(--bg-dark);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding: 3rem 0 1rem;
}

.footer-content {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
    max-width: 1200px;
    margin: 0 auto 2rem;
    padding: 0 1rem;
}

.footer-section h3 {
    margin-bottom: 1rem;
    font-size: 1.1rem;
}

.footer-section ul {
    list-style: none;
}

.footer-section li {
    margin-bottom: 0.5rem;
}

.footer-section a {
    color: var(--text-muted);
    text-decoration: none;
    transition: color 0.3s ease;
}

.footer-section a:hover {
    color: var(--primary-color);
}

.social-links {
    display: flex;
    gap: 1rem;
}

.social-links a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 50%;
    transition: all 0.3s ease;
}

.social-links a:hover {
    background: var(--primary-color);
    transform: translateY(-3px);
}

.footer-bottom {
    text-align: center;
    padding-top: 2rem;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    color: var(--text-muted);
}
```

### 🪟 **MODAL/DIALOG PATTERN**

```html
<button onclick="openModal()">Open Modal</button>

<div class="modal" id="modal" aria-hidden="true" role="dialog" aria-modal="false">
    <div class="modal-content">
        <button class="modal-close" onclick="closeModal()" aria-label="Close">
            &times;
        </button>
        <h2>Modal Title</h2>
        <p>Modal content goes here.</p>
    </div>
</div>
```
```css
.modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
}

.modal[aria-hidden="false"] {
    opacity: 1;
    visibility: visible;
}

.modal-content {
    background: var(--bg-dark);
    border-radius: 20px;
    padding: 2rem;
    max-width: 500px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    position: relative;
    transform: translateY(20px);
    transition: transform 0.3s ease;
}

.modal[aria-hidden="false"] .modal-content {
    transform: translateY(0);
}

.modal-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: none;
    border: none;
    font-size: 1.5rem;
    color: var(--text-muted);
    cursor: pointer;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
}
```

### ⏳ **LOADING STATES**

**Skeleton Loading:**
```html
<div class="skeleton-card">
    <div class="skeleton-image"></div>
    <div class="skeleton-line"></div>
    <div class="skeleton-line short"></div>
</div>
```
```css
.skeleton-card {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
    padding: 1rem;
}

.skeleton-image {
    width: 100%;
    height: 200px;
    background: linear-gradient(90deg, 
        rgba(255, 255, 255, 0.05) 25%,
        rgba(255, 255, 255, 0.1) 50%,
        rgba(255, 255, 255, 0.05) 75%);
    background-size: 200% 100%;
    animation: loading 1.5s infinite;
    border-radius: 5px;
    margin-bottom: 1rem;
}

.skeleton-line {
    height: 20px;
    background: linear-gradient(90deg, 
        rgba(255, 255, 255, 0.05) 25%,
        rgba(255, 255, 255, 0.1) 50%,
        rgba(255, 255, 255, 0.05) 75%);
    background-size: 200% 100%;
    animation: loading 1.5s infinite;
    border-radius: 4px;
    margin-bottom: 0.5rem;
}

.skeleton-line.short {
    width: 60%;
}

@keyframes loading {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}
```

---

## 🎯 **4. QUICK DECISION GUIDE**

### 🗺️ **LAYOUT DECISIONS**

**Flexbox vs Grid:**
| **Use Flexbox when...** | **Use Grid when...** |
|-------------------------|----------------------|
| 1-dimensional layout (row OR column) | 2-dimensional layout (rows AND columns) |
| Distributing space along single axis | Creating complex layouts with overlapping |
| Aligning items within a container | Creating responsive grids with minimal media queries |
| Navigation bars, card rows, centering | Page layouts, galleries, dashboard grids |
| **Example:** `justify-content: space-between;` | **Example:** `grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));` |

**Positioning Strategy:**
| **Position Value** | **When to Use** | **Reference Point** | **Scroll Behavior** | **Stacking Context** |
|--------------------|-----------------|---------------------|---------------------|----------------------|
| `static` (default) | Normal document flow | Document flow | Scrolls normally | No |
| `relative` | "Nudge" element, create reference for absolute | Normal position | Scrolls normally | Yes |
| `absolute` | Position within nearest positioned parent | Nearest positioned ancestor | Scrolls with parent | Yes |
| `fixed` | Stick to viewport (navbars, modals) | Viewport | Doesn't scroll | Yes |
| `sticky` | Scroll then stick at threshold | Scroll container | Scrolls then sticks | Yes |

**Centering Methods:**
| **Method** | **Code** | **When to Use** | **Limitations** |
|------------|----------|-----------------|-----------------|
| **Flexbox** | `display: flex; justify-content: center; align-items: center;` | Modern, simple | Parent becomes flex container |
| **Grid** | `display: grid; place-items: center;` | Modern, concise | Parent becomes grid container |
| **Margin Auto** | `margin: 0 auto;` | Horizontal centering only | Requires explicit width |
| **Text Align** | `text-align: center;` | Inline/inline-block elements only | Affects all child text |
| **Absolute + Transform** | `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);` | Precise centering, any element | Removes from document flow |

### 📐 **UNIT DECISIONS**

**When to use which unit:**
| **Scenario** | **Recommended Unit** | **Why** | **Example** |
|--------------|---------------------|---------|-------------|
| **Font sizes** | `rem` | Accessibility friendly, consistent scaling | `font-size: 1.6rem;` |
| **Padding/margin** | `rem` or `em` | Scales with font size, consistent spacing | `padding: 1.5rem;` |
| **Component sizing** | `em` | Relative to component font size | `padding: 1em;` (inside button) |
| **Layout widths** | `%` or `fr` | Fluid, responsive | `width: 100%;`, `grid-template-columns: 1fr 2fr;` |
| **Viewport elements** | `vw`/`vh` | Full-screen sections | `height: 100vh;` (hero) |
| **Fixed elements** | `px` | Borders, small details | `border: 1px solid;` |
| **Container queries** | `cqw`/`cqh` | Container-based sizing | `width: 50cqw;` (new, limited support) |

**REM vs EM:**
| **Unit** | **Relative To** | **When to Use** | **Pitfalls** |
|----------|-----------------|-----------------|--------------|
| `rem` | Root element (`html`) | Global sizing, consistent spacing | Changing root font-size affects everything |
| `em` | Parent element | Component-relative sizing | Compounding effect in nested elements |

### 🎯 **SELECTOR STRATEGY**

**Specificity Hierarchy (from lowest to highest):**
1. Type selectors (`p`, `div`, `h1`)
2. Class selectors (`.class`, `.button-primary`)
3. ID selectors (`#header`, `#main-nav`)
4. Inline styles (`style="color: red;"`)
5. `!important` (avoid when possible)

**Selector Performance:**
| **Selector Type** | **Performance** | **When to Use** | **Example** |
|-------------------|-----------------|-----------------|-------------|
| **ID selectors** | Fastest | Unique elements, JavaScript hooks | `#navbar`, `#submit-button` |
| **Class selectors** | Fast | Reusable styles, components | `.card`, `.btn-primary` |
| **Type selectors** | Fast | Base styles, resets | `p`, `h1`, `ul` |
| **Attribute selectors** | Moderate | Form elements, custom attributes | `input[type="email"]` |
| **Pseudo-classes** | Moderate | Interactive states | `:hover`, `:focus`, `:nth-child()` |
| **Descendant selectors** | Slower | Nested components | `.card h3`, `.nav li a` |
| **Universal selector** | Slowest | Resets, careful use | `*`, `.modal *` |

**BEM (Block Element Modifier) Pattern:**
```css
/* Block */
.card { }

/* Element (part of block) */
.card__image { }
.card__title { }
.card__description { }

/* Modifier (variant of block/element) */
.card--featured { }
.card__button--primary { }
```
```html
<div class="card card--featured">
    <img class="card__image" src="...">
    <h3 class="card__title">Title</h3>
    <p class="card__description">Description</p>
    <button class="card__button card__button--primary">Click</button>
</div>
```

### 📱 **RESPONSIVE BREAKPOINT STRATEGY**

**Mobile-First Approach:**
```css
/* Base styles (mobile) */
.container { padding: 1rem; }

/* Tablet */
@media (min-width: 768px) {
    .container { padding: 2rem; }
}

/* Desktop */
@media (min-width: 1024px) {
    .container { padding: 3rem; }
}

/* Large desktop */
@media (min-width: 1280px) {
    .container { max-width: 1200px; margin: 0 auto; }
}
```

**Content-Based Breakpoints:**
```css
/* Instead of device sizes, break when content looks bad */
.card-grid {
    display: grid;
    gap: 1rem;
}

/* Break when cards get too narrow */
@media (min-width: 600px) {
    .card-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* Break when there's space for 3 cards */
@media (min-width: 900px) {
    .card-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}
```

### 🎬 **ANIMATION DECISIONS**

**CSS Transition vs Animation:**
| **Use Transitions when...** | **Use Animations when...** |
|-----------------------------|----------------------------|
| Simple state changes (hover, focus) | Complex multi-step animations |
| Two-state changes (on/off) | Looping animations |
| Simple timing (ease, linear) | Multiple keyframes, delays |
| **Example:** Button hover effect | **Example:** Loading spinner |

**Performance Considerations:**
| **Property** | **Performance** | **Why** | **Use For** |
|--------------|-----------------|---------|-------------|
| `transform`, `opacity` | Excellent | GPU accelerated | Movement, fades, scales |
| `color`, `background-color` | Good | Repaint only | Color changes |
| `width`, `height`, `margin` | Poor | Causes layout/reflow | Avoid animating |
| `box-shadow` | Moderate | Can be expensive | Use sparingly |

### ✅ **DAILY REFERENCE CHECKLIST**

**Before Starting:**
1. [ ] `box-sizing: border-box` set globally
2. [ ] `viewport` meta tag present
3. [ ] CSS reset/normalize included
4. [ ] Root CSS variables defined
5. [ ] Font families linked

**During Development:**
1. [ ] Semantic HTML structure
2. [ ] Images have descriptive `alt` text
3. [ ] Forms have proper `label` associations
4. [ ] Color contrast meets accessibility standards (4.5:1 minimum)
5. [ ] Interactive elements have focus states
6. [ ] Text remains readable at 200% zoom

**Before Deployment:**
1. [ ] Validate HTML (validator.w3.org)
2. [ ] Test keyboard navigation
3. [ ] Test on mobile/tablet/desktop
4. [ ] Check performance (Lighthouse)
5. [ ] Minify CSS/JS
6. [ ] Optimize images

### 🐛 **DEBUGGING CHECKLIST**

**Common Issues and Solutions:**
| **Problem** | **Possible Cause** | **Solution** |
|-------------|-------------------|--------------|
| Element not moving | Wrong `position` value | Check `position: relative/absolute/fixed` |
| Z-index not working | No `position` set | Add `position: relative/absolute/fixed` |
| Flexbox ignoring width | Flex items shrinking | Add `flex-shrink: 0;` or `min-width: 0;` |
| Grid items overflowing | No explicit sizing | Add `grid-template-columns` or `grid-auto-rows` |
| Space appearing randomly | Default browser margins | Reset margins on `body`, `h1-h6`, `p` |
| Images stretching | No `object-fit` | Add `object-fit: cover/contain;` |
| Animations janky | Animating layout properties | Use `transform` and `opacity` instead |

**Browser DevTools Tips:**
1. **Elements Panel:** Right-click → "Force state" (:hover, :focus, :active)
2. **Console:** `$0` references currently selected element
3. **Styles Panel:** Toggle properties, see computed styles
4. **Mobile View:** Test responsive designs, throttle network
5. **Performance Panel:** Record and analyze runtime performance
6. **Accessibility Panel:** Check ARIA attributes, color contrast

---

## 📂 **5. PROJECT-SPECIFIC NOTES**

### 🗂️ **PROJECT STRUCTURE**

**My Repository Organization:**
```
portfolio/
├── index.html                    # Main portfolio page
├── styles.css                    # Global styles
├── script.js                     # Main JavaScript
├── assets/
│   ├── images/                   # All project images
│   │   ├── projects/             # Project screenshots
│   │   ├── logos/                # Brand logos
│   │   └── icons/                # UI icons
│   ├── fonts/                    # Custom fonts (if not using CDN)
│   └── docs/                     # Documentation files
└── projects/                     # Individual project folders
    ├── tribute-page/
    │   ├── index.html
    │   ├── style.css
    │   └── assets/
    ├── survey-form/
    │   ├── index.html
    │   ├── style.css
    │   └── README.md
    └── product-landing/
        ├── index.html
        ├── style.css
        └── assets/
```

**CSS File Organization:**
```css
/* style.css structure */

/* 1. CSS Reset & Base Styles */
* { box-sizing: border-box; margin: 0; padding: 0; }

/* 2. CSS Variables */
:root { /* Global variables */ }

/* 3. Typography */
html { font-size: 62.5%; }
body { font-family: 'Inter', sans-serif; }

/* 4. Layout Components */
.container { }
.grid { }
.flex { }

/* 5. Reusable Components */
.btn { }
.card { }
.modal { }

/* 6. Page Sections */
.header { }
.hero { }
.footer { }

/* 7. Page-specific Styles */
.about-section { }
.projects-grid { }

/* 8. Utility Classes */
.text-center { text-align: center; }
.mt-2 { margin-top: 2rem; }

/* 9. Media Queries */
@media (max-width: 768px) { }
```

### 🏷️ **NAMING CONVENTIONS**

**CSS Class Naming:**
| **Pattern** | **Example** | **When to Use** |
|-------------|-------------|-----------------|
| **kebab-case** | `.nav-bar`, `.hero-section` | Most common, readable |
| **BEM-like** | `.card__title`, `.card--featured` | Component-based architecture |
| **Utility classes** | `.text-center`, `.mt-2` | Single-purpose helpers |
| **State classes** | `.is-active`, `.has-error` | JavaScript-toggled states |
| **JS hooks** | `.js-modal-trigger` | JavaScript selectors only |

**File Naming:**
- **HTML:** `index.html`, `about.html`, `contact.html`
- **CSS:** `style.css`, `main.css`, `components.css`
- **JavaScript:** `script.js`, `main.js`, `app.js`
- **Images:** `hero-image.jpg`, `logo-dark.svg`, `icon-menu.png`
- **Projects:** `tribute-page/`, `survey-form/`, `product-landing/`

### 🔗 **LINKING APPROACH**

**CSS Linking:**
```html
<head>
    <!-- Character encoding FIRST -->
    <meta charset="UTF-8">
    
    <!-- Viewport for responsiveness -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    
    <!-- Page title -->
    <title>Project Name</title>
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet">
    
    <!-- Font Awesome -->
    <script src="https://kit.fontawesome.com/your-kit-code.js" crossorigin="anonymous"></script>
    
    <!-- Main CSS (AFTER fonts) -->
    <link rel="stylesheet" href="styles.css">
    
    <!-- Favicon -->
    <link rel="icon" href="assets/favicon.ico" type="image/x-icon">
</head>
```

**JavaScript Linking:**
```html
<!-- At end of body for performance -->
<body>
    <!-- Content -->
    
    <!-- JavaScript -->
    <script src="script.js"></script>
    <!-- OR for modules -->
    <script type="module" src="main.js"></script>
</body>
```

### 🚀 **DEPLOYMENT WORKFLOW**

**Local Development:**
1. **VS Code** with extensions:
   - Live Server (right-click → "Open with Live Server")
   - Prettier (auto-format on save)
   - ESLint (JavaScript linting)
   - Auto Rename Tag (paired tag renaming)

2. **Git Workflow:**
```bash
# Initialize repository
git init

# Add all files
git add .

# Commit changes
git commit -m "Add project structure"

# Connect to remote
git remote add origin https://github.com/username/repo.git

# Push to main branch
git push -u origin main
```

**GitHub Pages Deployment:**
1. Repository → Settings → Pages
2. Source: `main` branch, `/root` folder
3. Custom domain (optional)
4. Wait for deployment (1-2 minutes)
5. Access at: `https://username.github.io/repo-name`

**Performance Optimization:**
1. **Images:** Compress with Squoosh, use WebP format
2. **CSS:** Minify with CSSNano or similar
3. **Fonts:** Subset fonts, use `font-display: swap`
4. **Lazy loading:** `loading="lazy"` for images below fold
5. **Critical CSS:** Inline above-fold styles

### 🛠️ **TOOLS & RESOURCES**

**Development Tools:**
- **Code Editor:** VS Code with Live Server
- **Version Control:** Git + GitHub
- **Design:** Figma (for mockups), Coolors (color palettes)
- **Testing:** BrowserStack (cross-browser), Lighthouse (performance)
- **Validation:** W3C Validator, Wave (accessibility)

**Useful Resources:**
- **CSS Tricks:** Complete guides to Flexbox, Grid
- **MDN Web Docs:** Authoritative HTML/CSS/JS documentation
- **Can I Use:** Browser compatibility tables
- **CSS Gradient Generator:** Create custom gradients
- **Google Fonts:** Free typography
- **Font Awesome:** Free icons
- **FormSubmit.co:** Simple form backend
- **Netlify/Vercel:** Alternative to GitHub Pages

**Learning Path:**
1. **Basics:** HTML structure, CSS selectors, box model
2. **Layout:** Flexbox, Grid, positioning
3. **Responsive:** Media queries, fluid typography
4. **Advanced:** CSS variables, animations, transforms
5. **Accessibility:** Semantic HTML, ARIA, focus management
6. **Performance:** Optimizing images, critical CSS, lazy loading

---

## 📚 **APPENDIX: CODE SNIPPETS LIBRARY**

### 🔄 **COMMON PATTERNS**

**Sticky Footer:**
```css
/* Flexbox method */
body {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}
main {
    flex: 1;
}

/* Grid method */
body {
    min-height: 100vh;
    display: grid;
    grid-template-rows: auto 1fr auto;
}
```

**Aspect Ratio Container:**
```css
/* Modern (CSS aspect-ratio) */
.video-container {
    aspect-ratio: 16/9;
    width: 100%;
}

/* Legacy (padding hack) */
.video-container {
    position: relative;
    padding-bottom: 56.25%; /* 16:9 */
    height: 0;
}
.video-container iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}
```

**CSS Only Tooltip:**
```css
.tooltip {
    position: relative;
}

.tooltip::after {
    content: attr(data-tooltip);
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: #333;
    color: white;
    padding: 0.5rem;
    border-radius: 4px;
    font-size: 0.875rem;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
}

.tooltip:hover::after {
    opacity: 1;
    visibility: visible;
}
```

**Dark/Light Mode Toggle:**
```css
:root {
    --bg-color: #ffffff;
    --text-color: #000000;
}

[data-theme="dark"] {
    --bg-color: #000000;
    --text-color: #ffffff;
}

body {
    background-color: var(--bg-color);
    color: var(--text-color);
    transition: background-color 0.3s, color 0.3s;
}
```

### ⚡ **PERFORMANCE OPTIMIZATIONS**

**Critical CSS Inlining:**
```html
<style>
/* Above-the-fold styles only */
.header { }
.hero { }
/* Rest loads asynchronously */
</style>
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="styles.css"></noscript>
```

**Image Optimization:**
```html
<!-- WebP with fallback -->
<picture>
    <source srcset="image.webp" type="image/webp">
    <img src="image.jpg" alt="Description" loading="lazy">
</picture>

<!-- Responsive images -->
<img src="image-small.jpg"
     srcset="image-medium.jpg 800w, image-large.jpg 1200w"
     sizes="(max-width: 600px) 100vw, 50vw"
     alt="Description">
```

**Font Loading Strategy:**
```css
@font-face {
    font-family: 'CustomFont';
    src: url('font.woff2') format('woff2');
    font-display: swap; /* Show fallback first */
    font-weight: 400;
    font-style: normal;
}
```