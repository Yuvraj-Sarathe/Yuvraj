# Internet Protocol Suite & Web Protocols

## 1. Network Protocol Layers

```
+-----------------------------------------------------------------------+
|  Application Layer  |  HTTP, WebSockets, TLS/SSL, IMAP, POP3          |
+-----------------------------------------------------------------------+
|  Transport Layer    |  TCP (Reliable, Ordered) | UDP (Connectionless) |
+-----------------------------------------------------------------------+
|  Internet Layer     |  IPv4 (32-bit), IPv6 (128-bit)                  |
+-----------------------------------------------------------------------+
|  Link / Physical    |  Ethernet, Wi-Fi, Fiber                           |
+-----------------------------------------------------------------------+
```

---

## 2. Core Transport & Network Protocols

### Transport Layer: TCP vs. UDP
* **TCP (Transmission Control Protocol):** Guarantees reliable, ordered, and error-checked delivery via a 3-way handshake (`SYN` $\rightarrow$ `SYN-ACK` $\rightarrow$ `ACK`). Packets are acknowledged, and dropped packets are retransmitted.
* **UDP (User Datagram Protocol):** Connectionless and fire-and-forget. Provides faster transmission with zero ordering or delivery guarantees (ideal for gaming, voice/video streaming).

### Internet Layer: IPv4 vs. IPv6
Defines unique IP addressing and routing across network boundaries.
* **IPv4:** 32-bit addresses (e.g., `192.168.1.1`), limited to ~4.3 billion addresses.
* **IPv6:** 128-bit hexadecimal addresses (e.g., `2001:db8::8a2e:370:7334`), supporting $3.4 \times 10^{38}$ addresses.

---

## 3. HTTP (Hypertext Transfer Protocol)

HTTP is a stateless, request-response application-layer protocol operating on top of TCP.

### Request / Response Cycle

```
  Client (Browser)                               Server
     |                                             |
     | ----- Request (GET /api/user Header) -----> |  (Processing)
     |                                             |
     | <----- Response (200 OK + Payload) -------- |
     |                                             |
 (TCP Connection closed / reused via Keep-Alive)
```

### Key Characteristics
* **Stateless:** Each request is independent. Server does not retain client state between requests without explicit tokens (e.g., Session Cookies, JWTs).
* **HTTP Verbs:**
  * `GET` – Retrieve data (safe & idempotent)
  * `POST` – Create new resources
  * `PUT` / `PATCH` – Replace or modify resources
  * `DELETE` – Remove resources
* **Header Overhead:** Every request/response includes metadata headers ($800\text{ B}$ to $2\text{ KB}+$ per message).

---

## 4. Asynchronous HTTP: AJAX & Chunked Loading

AJAX allows client-side code (via `fetch()` or `XMLHttpRequest`) to send and receive data asynchronously in the background without triggering a full page refresh.

```
 [ User Interaction ] 
          |
          v
  [ DOM Unchanged ] ---> JavaScript (fetch API) ---> HTTP Request
          |                                               |
          |                                               v
  [ Dynamic Render ] <--- Update UI Components <--- JSON Payload
```

---

## 5. Real-Time Web Techniques: Polling vs SSE vs WebSockets

| Protocol / Technique | Communication Direction | Connection Type | Per-Message Overhead | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Short Polling** | Client $\rightarrow$ Server | Repeated HTTP connections | Very High (Full HTTP Headers) | Low-frequency periodic checks |
| **Long Polling** | Client $\rightarrow$ Server | Suspended HTTP connection | High | Legacy real-time updates |
| **Server-Sent Events (SSE)** | Server $\rightarrow$ Client (Unidirectional) | Single Persistent HTTP connection | Low (Text Event Stream) | Live feeds, news tickers, dashboards |
| **WebSockets** | Client $\leftrightarrow$ Server (Bi-directional) | Single Persistent TCP connection | Ultra-Low ($2\text{--}14\text{ Bytes}$) | Chat apps, multiplayer games, trading |

---

## 6. WebSockets Mechanics

### 1. The HTTP Upgrade Handshake

WebSockets begin as a standard HTTP connection and upgrade to a persistent TCP stream.

```
Client                                                  Server
  |                                                       |
  | --- HTTP GET /chat (Headers: Upgrade: websocket) ---> |
  |                                                       |
  | <--- HTTP 101 Switching Protocols ------------------- |
  |                                                       |
================ Persistent Duplex Channel Est. ================
  |                                                       |
  | ================= Message Frame (2-14 B) ===========> |
  | <================ Message Frame (2-14 B) ============ |
```

### 2. Header Overhead Benchmark

$$\text{HTTP Request Overhead: } \approx 1000 \text{ Bytes/msg}$$
$$\text{WebSocket Frame Overhead: } \approx 2\text{--}14 \text{ Bytes/msg}$$

By eliminating repeated HTTP headers, WebSockets significantly reduce bandwidth consumption for high-frequency messaging (e.g., updates every $100\text{ ms}$).

---

## 7. HTTP vs. WebSockets: Architectural Trade-Offs

```
                      +-------------------+-------------------+
                      |       HTTP        |    WebSockets     |
+---------------------+-------------------+-------------------+
| Caching / CDN       | Native Support    | No Native Caching |
+---------------------+-------------------+-------------------+
| Load Balancing      | Standard L7 (ALB) | Requires Sticky   |
|                     |                   | Sessions / PubSub |
+---------------------+-------------------+-------------------+
| Architecture        | RESTful / CRUD    | Event-Driven      |
+---------------------+-------------------+-------------------+
```

### When to use which:
* **Use HTTP:** Static pages, document delivery, cached REST/GraphQL APIs, simple form submissions.
* **Use WebSockets:** Chat systems, collaborative editing tools (e.g., Figma), financial tickers, real-time multiplayer gaming.