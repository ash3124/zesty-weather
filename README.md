# ZestyWeather

A lightweight, responsive weather forecast web application built with vanilla HTML, CSS, and JavaScript. It displays real-time current weather and a 5-day forecast for any city using the OpenWeatherMap API. The project is fully containerized with Docker and deployed automatically through a Jenkins CI/CD pipeline — no manual steps required after a code push.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [CI/CD Pipeline](#cicd-pipeline)
- [Prerequisites](#prerequisites)
- [Setup and Installation](#setup-and-installation)
- [Jenkins Configuration](#jenkins-configuration)
- [Running Locally Without Jenkins](#running-locally-without-jenkins)
- [Security](#security)

---

## Project Overview

ZestyWeather fetches live weather data from the OpenWeatherMap API and presents it in a clean interface. The user can search any city and get:

- Current temperature, weather description, humidity, and wind speed
- A 5-day forecast with daily icons and temperatures

The application is a static frontend — three files: `index.html`, `style.css`, and `script.js` — served via an Nginx container.

---

## Tech Stack

**Frontend**
- HTML5, CSS3, Vanilla JavaScript
- OpenWeatherMap API (current weather + 5-day forecast)
- Google Fonts (Inter)
- Font Awesome 6 (icons)

**Infrastructure**
- Docker and Docker Compose
- Nginx Alpine (static file server)
- Jenkins (CI/CD automation)
- GitHub (source control)

---

## Project Structure

```
zesty-weather/
├── index.html              # Main HTML structure
├── style.css               # Styling and layout
├── script.js               # API calls and DOM logic
├── Dockerfile              # Nginx-based container definition
├── docker-compose.yml      # Compose configuration for local use
└── Jenkinsfile             # Full CI/CD pipeline definition
```

---

## How It Works

The API key is never stored in the repository. Instead, `script.js` contains a placeholder:

```javascript
const apiKey = '__API_KEY_PLACEHOLDER__';
```

At build time, Jenkins retrieves the real API key from its credentials store and replaces the placeholder in `script.js` before the Docker image is built. The final image contains the real key baked in — it never touches the source code or the repository.

---

## CI/CD Pipeline

The Jenkins pipeline is the core of this project. It handles everything from code to deployment automatically.

**Pipeline Stages**

1. **Clone Repository** — pulls the latest code from GitHub
2. **Secure Secret Injection** — retrieves the API key from Jenkins credentials and replaces `__API_KEY_PLACEHOLDER__` in `script.js` using PowerShell
3. **Verify Injection** — confirms the placeholder was successfully replaced; fails the build immediately if not
4. **Build Docker Image** — builds the Nginx Docker image with the injected `script.js`
5. **Deploy** — stops and removes any existing container, then runs the new one on port 8081

**Post-build actions** report success or failure in the console output.

The app is accessible at `http://localhost:8081` after a successful pipeline run.

---

## Prerequisites

Make sure the following are installed on the machine running Jenkins:

- Jenkins (with the Pipeline plugin)
- Docker Desktop (or Docker Engine on Linux)
- PowerShell (available on Windows; Jenkins agent must be Windows for the current Jenkinsfile)
- Git

---

## Setup and Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/zesty-weather.git
cd zesty-weather
```

**2. Get an OpenWeatherMap API key**

- Sign up at [openweathermap.org](https://openweathermap.org)
- Go to your account dashboard and copy your API key
- Free tier is sufficient for this project

**3. Set up Jenkins (see Jenkins Configuration below)**

**4. Run the pipeline**

Trigger a build in Jenkins. Once the pipeline completes, the app will be live at:

```
http://localhost:8081
```

---

## Jenkins Configuration

This is the most important setup step. The pipeline will fail without the credential configured correctly.

**Step 1 — Add the API key as a Jenkins credential**

1. Go to **Manage Jenkins** in the Jenkins dashboard
2. Click **Credentials**
3. Click **System**
4. Click **Global credentials (unrestricted)**
5. Click **Add Credentials**
6. Fill in the form:
   - Kind: `Secret text`
   - Secret: your OpenWeatherMap API key
   - ID: `weather-key`
   - Description: `OpenWeatherMap API Key` (optional)
7. Click **Save**

The credential ID must be exactly `weather-key` — this is what the Jenkinsfile references.

**Step 2 — Create a Pipeline job**

1. From the Jenkins dashboard, click **New Item**
2. Enter a name, select **Pipeline**, and click OK
3. Under **Pipeline**, set **Definition** to `Pipeline script from SCM`
4. Set **SCM** to `Git` and enter your repository URL
5. Set the **Script Path** to `Jenkinsfile`
6. Save and run the build

---

## Running Locally Without Jenkins

If you want to run the app without the CI/CD pipeline, you need to manually replace the placeholder with your real API key.

**Step 1 — Edit script.js**

Replace this line:
```javascript
const apiKey = '__API_KEY_PLACEHOLDER__';
```
with:
```javascript
const apiKey = 'your_actual_api_key_here';
```

**Step 2 — Run with Docker Compose**

```bash
docker compose up -d --build
```

The app will be available at `http://localhost:8081`.

To stop it:
```bash
docker compose down
```

Note: Do not commit `script.js` with the real API key in it. Revert the placeholder before pushing.

---

## Security

- The API key is stored exclusively in Jenkins credentials, not in any file in the repository
- The placeholder pattern (`__API_KEY_PLACEHOLDER__`) ensures the key cannot accidentally be committed
- The Verify Injection stage in the pipeline acts as a safeguard — it will fail the build if the key was not injected, preventing a broken or insecure image from being deployed
- The Docker image is rebuilt fresh on every pipeline run, ensuring the deployed container always reflects the latest code and a freshly injected key