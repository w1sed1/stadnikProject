import { sql } from "@vercel/postgres";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, subject, teacher, date, time } = req.body;

    const { rowCount } = await sql`
      SELECT 1 FROM bookings 
      WHERE teacher = ${teacher} AND date = ${date} AND time = ${time};
    `;

    if (rowCount > 0) {
      return res.status(400).json({ error: "Цей час вже зайнято" });
    }

    await sql`
      INSERT INTO bookings (name, subject, teacher, date, time)
      VALUES (${name}, ${subject}, ${teacher}, ${date}, ${time});
    `;

    return res.status(200).json({ message: "Success" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
