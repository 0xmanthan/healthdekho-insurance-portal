# Local setup

Local runs use the `dev` profile: no AWS account, no secrets, demo data loaded on first start.
You need JDK 21, Maven 3.8+, Node.js 20+ and PostgreSQL 14+.

- [Windows (PowerShell)](#windows-powershell)
- [Linux, macOS or WSL](#linux-macos-or-wsl)
- [Common problems](#common-problems)

## Windows (PowerShell)

### 1. Tools

With `winget`:

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
winget install Git.Git
winget install OpenJS.NodeJS.LTS
```

Without `winget`, use the installers from adoptium.net (JDK 21), git-scm.com and nodejs.org (LTS).

**Maven** has no installer. Download the binary zip from maven.apache.org, unzip it (for example to
`C:\tools\apache-maven-3.9.x`) and add its `bin` folder to your user **Path**: Start → "Edit environment
variables for your account" → Path → New.

**PostgreSQL:** download the 16.x Windows installer from postgresql.org (Download → Windows). Install with the
defaults and port 5432, and set a password for the `postgres` user. Then open **SQL Shell (psql)** from the
Start menu, press Enter at each prompt, type the `postgres` password, and run:

```sql
CREATE USER healthdekho WITH PASSWORD 'healthdekho';
CREATE DATABASE healthdekho OWNER healthdekho;
CREATE DATABASE healthdekho_test OWNER healthdekho;
```

Close and reopen PowerShell, then check:

```powershell
java -version; mvn -v; node -v; git --version    # 21, 3.8+, 20+
```

### 2. Code

Set this **before** cloning. Otherwise Git on Windows changes line endings, and the Beanstalk `Procfile`
stops working.

```powershell
git config --global core.autocrlf input
cd $HOME
git clone https://github.com/manthanatacn/capstone-java-fde.git
cd capstone-java-fde
```

### 3. Run (two windows)

```powershell
# Window 1: API on :8080 (creates the tables and demo data on first start)
cd $HOME\capstone-java-fde\backend
mvn spring-boot:run

# Window 2: web app on :5173
cd $HOME\capstone-java-fde\frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign in with `meera.iyer@example.com` / `Demo@1234`. The login page has a
"Demo accounts" list with the other logins.

### 4. Optional

- **AI recommendations:** in the repo folder, run `copy .env.example .env`. Open `.env` in Notepad, then
  uncomment and fill in `AI_API_KEY`. Without a key, recommendations use the rule-based ranking.
- **Tests:** run `mvn test` in `backend` and `npm test` in `frontend`.
- **Beanstalk bundle:** `deploy/build-beanstalk.sh` needs a Linux shell. On Windows, run the same steps
  from the repo folder:

  ```powershell
  cd frontend; npm ci; npm run build; cd ..\backend
  mvn -Pbundle-frontend -DskipTests clean package
  mkdir target\bundle -Force
  copy target\insurance-backend-*.jar target\bundle\healthdekho.jar
  copy -Recurse ..\deploy\beanstalk\* target\bundle -Force
  cd target\bundle; tar -a -cf ..\healthdekho-beanstalk.zip healthdekho.jar Procfile .ebextensions
  ```

  Use `tar` to make the zip. "Send to → Compressed folder" and the older `Compress-Archive` can write `\` in
  paths inside the zip, and Beanstalk's Linux instances can't unpack those.

## Linux, macOS or WSL

```bash
# tools (Ubuntu/WSL; on macOS use Homebrew: temurin@21, maven, node@20)
sudo apt update && sudo apt install -y openjdk-21-jdk maven git zip unzip
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc && nvm install 20

# code (in WSL, clone into your home folder, not /mnt/c: it is much faster)
cd ~ && git clone https://github.com/manthanatacn/capstone-java-fde.git && cd capstone-java-fde

# database: Docker...
docker compose -f dev/docker-compose.yml up -d
# ...or a local PostgreSQL
sudo apt install -y postgresql && sudo service postgresql start
sudo -u postgres psql -c "CREATE USER healthdekho WITH PASSWORD 'healthdekho';"
sudo -u postgres psql -c "CREATE DATABASE healthdekho OWNER healthdekho;"
sudo -u postgres psql -c "CREATE DATABASE healthdekho_test OWNER healthdekho;"

# run, in two terminals
cd backend && mvn spring-boot:run
cd frontend && npm install && npm run dev
```

Beanstalk bundle: `bash deploy/build-beanstalk.sh` writes `backend/target/healthdekho-beanstalk.zip`.

## Common problems

| Symptom | Fix |
|---|---|
| `mvn` or `npm install` times out | You are behind a company proxy. For npm: `npm config set proxy http://<proxy>:<port>`, and the same for `https-proxy`. For Maven: add a `<proxy>` block to `~/.m2/settings.xml` (`%USERPROFILE%\.m2\settings.xml` on Windows). |
| `PKIX path building failed` (Maven) or `SELF_SIGNED_CERT_IN_CHAIN` (npm) | The company inspects HTTPS traffic. Get its root certificate from IT, then run `keytool -importcert -cacerts -alias corp -file corp.crt` as admin (password `changeit`) and `npm config set cafile <path>\corp.crt`. |
| `password authentication failed for user "healthdekho"` | The database user isn't there. Run the `CREATE USER` / `CREATE DATABASE` statements again. |
| Port 5432 already in use | Another PostgreSQL is running. Use it (and create the user and databases there), or stop it. |
| `mvn` is not recognized (Windows) | Maven's `bin` folder isn't on Path, or PowerShell wasn't reopened after adding it. |
| "Invalid email or password" with a demo login | The browser autofilled a saved email. Clear the field and type the demo login. |
| `JWT secret must be at least 32 characters` | `.env` has an empty `JWT_SECRET=` line. Comment it out (dev has a default) or set 32+ characters. |
