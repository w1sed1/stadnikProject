import { sql } from "@vercel/postgres";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { teacher } = req.query;

    if (!teacher) {
      return res.status(400).json({ error: "Teacher is required" });
    }

    const { rows } = await sql`
      SELECT TO_CHAR(date, 'YYYY-MM-DD') as date, TO_CHAR(time, 'HH24:MI') as time 
      FROM bookings 
      WHERE teacher = ${teacher};
    `;

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
