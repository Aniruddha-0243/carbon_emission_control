const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { calculateEmissions } = require("./emissions");
const { runAdvancedAssessment } = require("./advanced-engine");
const { all, get, initDb, run } = require("./db");
const { createToken, requireAdmin, requireAuth } = require("./auth");

const app = express();
const PORT = process.env.PORT || 4000;
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();

app.use(cors());
app.use(express.json());

function hashResetToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function oneHourFromNowIso() {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "carbon-footprint-backend" });
});

app.post("/api/auth/signup", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!name || !email || !password) {
    return res.status(400).json({ ok: false, error: "Name, email, and password are required." });
  }

  if (!email.includes("@")) {
    return res.status(400).json({ ok: false, error: "Enter a valid email address." });
  }

  if (password.length < 6) {
    return res.status(400).json({ ok: false, error: "Password must be at least 6 characters." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const role = ADMIN_EMAIL && email === ADMIN_EMAIL ? "admin" : "member";
    const inserted = await run(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [name, email, passwordHash, role]
    );
    const user = { id: inserted.id, name, email, role };
    const token = createToken(user);
    return res.status(201).json({ ok: true, user, token });
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) {
      return res.status(409).json({ ok: false, error: "Email is already registered." });
    }
    return res.status(500).json({ ok: false, error: "Failed to create account." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ ok: false, error: "Email and password are required." });
  }

  try {
    const userRow = await get(
      "SELECT id, name, email, role, password_hash FROM users WHERE email = ?",
      [email]
    );

    if (!userRow) {
      return res.status(401).json({ ok: false, error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({ ok: false, error: "Invalid email or password." });
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role || "member",
    };
    const token = createToken(user);
    return res.json({ ok: true, user, token });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Login failed." });
  }
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ ok: false, error: "Email is required." });
  }

  try {
    const user = await get("SELECT id FROM users WHERE email = ?", [email]);
    if (!user) {
      return res.json({
        ok: true,
        message: "If the account exists, a reset token has been generated.",
      });
    }

    const token = crypto.randomBytes(24).toString("hex");
    const tokenHash = hashResetToken(token);
    await run(
      "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at, used) VALUES (?, ?, ?, 0)",
      [user.id, tokenHash, oneHourFromNowIso()]
    );

    return res.json({
      ok: true,
      message: "Reset token generated. Use it on the reset page.",
      resetToken: token,
    });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to create reset token." });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  const token = String(req.body?.token || "").trim();
  const password = String(req.body?.password || "");

  if (!token || !password) {
    return res.status(400).json({ ok: false, error: "Token and new password are required." });
  }

  if (password.length < 6) {
    return res.status(400).json({ ok: false, error: "Password must be at least 6 characters." });
  }

  try {
    const tokenHash = hashResetToken(token);
    const tokenRow = await get(
      `
        SELECT id, user_id, expires_at, used
        FROM password_reset_tokens
        WHERE token_hash = ?
        ORDER BY id DESC
        LIMIT 1
      `,
      [tokenHash]
    );

    if (!tokenRow || Number(tokenRow.used) === 1 || new Date(tokenRow.expires_at) < new Date()) {
      return res.status(400).json({ ok: false, error: "Token is invalid or expired." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await run("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, tokenRow.user_id]);
    await run("UPDATE password_reset_tokens SET used = 1 WHERE id = ?", [tokenRow.id]);

    return res.json({ ok: true, message: "Password reset successful." });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to reset password." });
  }
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  try {
    const user = await get("SELECT id, name, email, role, created_at FROM users WHERE id = ?", [
      req.auth.userId,
    ]);
    if (!user) {
      return res.status(404).json({ ok: false, error: "User not found." });
    }
    return res.json({ ok: true, user });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to fetch profile." });
  }
});

app.post("/api/calculate", (req, res) => {
  const result = calculateEmissions(req.body || {});
  if (!result.ok) {
    return res.status(400).json(result);
  }
  return res.json(result);
});

app.post("/api/ai/assessment", requireAuth, async (req, res) => {
  try {
    const input = req.body || {};
    const output = runAdvancedAssessment(input);
    const inserted = await run(
      `
        INSERT INTO ai_reports (user_id, input_json, output_json, weighted_impact_kg, profile)
        VALUES (?, ?, ?, ?, ?)
      `,
      [
        req.auth.userId,
        JSON.stringify(input),
        JSON.stringify(output),
        output.portfolioSignal.weightedImpactKg,
        output.portfolioSignal.profile,
      ]
    );

    const report = await get(
      `
        SELECT id, weighted_impact_kg, profile, created_at
        FROM ai_reports
        WHERE id = ?
      `,
      [inserted.id]
    );

    return res.status(201).json({ ok: true, report, output });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to run AI assessment." });
  }
});

app.get("/api/ai/reports", requireAuth, async (req, res) => {
  try {
    const rows = await all(
      `
        SELECT id, input_json, output_json, weighted_impact_kg, profile, created_at
        FROM ai_reports
        WHERE user_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
      `,
      [req.auth.userId]
    );
    const reports = rows.map((row) => ({
      id: row.id,
      input: JSON.parse(row.input_json),
      output: JSON.parse(row.output_json),
      weightedImpactKg: row.weighted_impact_kg,
      profile: row.profile,
      createdAt: row.created_at,
    }));
    return res.json({ ok: true, reports });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to load AI reports." });
  }
});

app.post("/api/records", requireAuth, async (req, res) => {
  const result = calculateEmissions(req.body || {});
  if (!result.ok) {
    return res.status(400).json(result);
  }

  const { inputs, monthlyTotal, annualTotal } = result.data;
  try {
    const inserted = await run(
      `
        INSERT INTO footprint_records (
          user_id, electricity_kwh, gas_therms, car_miles, flight_miles, monthly_total, annual_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        req.auth.userId,
        inputs.electricityKwh,
        inputs.gasTherms,
        inputs.carMiles,
        inputs.flightMiles,
        monthlyTotal,
        annualTotal,
      ]
    );
    const record = await get("SELECT * FROM footprint_records WHERE id = ?", [inserted.id]);
    return res.status(201).json({ ok: true, record, calculation: result.data });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to save record." });
  }
});

app.get("/api/records", requireAuth, async (req, res) => {
  try {
    const records = await all(
      `
        SELECT id, electricity_kwh, gas_therms, car_miles, flight_miles, monthly_total, annual_total, created_at
        FROM footprint_records
        WHERE user_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
      `,
      [req.auth.userId]
    );
    return res.json({ ok: true, records });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to load records." });
  }
});

app.put("/api/records/:id", requireAuth, async (req, res) => {
  const recordId = Number(req.params.id);
  if (!Number.isInteger(recordId) || recordId <= 0) {
    return res.status(400).json({ ok: false, error: "Invalid record id." });
  }

  const result = calculateEmissions(req.body || {});
  if (!result.ok) {
    return res.status(400).json(result);
  }

  try {
    const existing = await get("SELECT id FROM footprint_records WHERE id = ? AND user_id = ?", [
      recordId,
      req.auth.userId,
    ]);
    if (!existing) {
      return res.status(404).json({ ok: false, error: "Record not found." });
    }

    const { inputs, monthlyTotal, annualTotal } = result.data;
    await run(
      `
        UPDATE footprint_records
        SET electricity_kwh = ?, gas_therms = ?, car_miles = ?, flight_miles = ?, monthly_total = ?, annual_total = ?
        WHERE id = ? AND user_id = ?
      `,
      [
        inputs.electricityKwh,
        inputs.gasTherms,
        inputs.carMiles,
        inputs.flightMiles,
        monthlyTotal,
        annualTotal,
        recordId,
        req.auth.userId,
      ]
    );

    const updated = await get(
      `
        SELECT id, electricity_kwh, gas_therms, car_miles, flight_miles, monthly_total, annual_total, created_at
        FROM footprint_records
        WHERE id = ? AND user_id = ?
      `,
      [recordId, req.auth.userId]
    );
    return res.json({ ok: true, record: updated });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to update record." });
  }
});

app.delete("/api/records/:id", requireAuth, async (req, res) => {
  const recordId = Number(req.params.id);
  if (!Number.isInteger(recordId) || recordId <= 0) {
    return res.status(400).json({ ok: false, error: "Invalid record id." });
  }

  try {
    const deleted = await run("DELETE FROM footprint_records WHERE id = ? AND user_id = ?", [
      recordId,
      req.auth.userId,
    ]);

    if (!deleted.changes) {
      return res.status(404).json({ ok: false, error: "Record not found." });
    }

    return res.json({ ok: true, deletedId: recordId });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to delete record." });
  }
});

app.get("/api/admin/users", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const users = await all(
      "SELECT id, name, email, role, created_at FROM users ORDER BY datetime(created_at) DESC, id DESC"
    );
    return res.json({ ok: true, users });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to load users." });
  }
});

app.get("/api/admin/records", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const records = await all(
      `
        SELECT
          r.id,
          r.user_id,
          u.name AS user_name,
          u.email AS user_email,
          r.electricity_kwh,
          r.gas_therms,
          r.car_miles,
          r.flight_miles,
          r.monthly_total,
          r.annual_total,
          r.created_at
        FROM footprint_records r
        JOIN users u ON u.id = r.user_id
        ORDER BY datetime(r.created_at) DESC, r.id DESC
      `
    );
    return res.json({ ok: true, records });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to load records." });
  }
});

app.get("/api/admin/ai-reports", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await all(
      `
        SELECT
          a.id,
          a.user_id,
          u.name AS user_name,
          u.email AS user_email,
          a.weighted_impact_kg,
          a.profile,
          a.created_at
        FROM ai_reports a
        JOIN users u ON u.id = a.user_id
        ORDER BY datetime(a.created_at) DESC, a.id DESC
      `
    );
    return res.json({ ok: true, reports: rows });
  } catch (_error) {
    return res.status(500).json({ ok: false, error: "Failed to load admin AI reports." });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database initialization failed:", error);
    process.exit(1);
  });
