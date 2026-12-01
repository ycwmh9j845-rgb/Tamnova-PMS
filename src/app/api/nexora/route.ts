import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";
import cron from "node-cron";

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

const DEFAULT_ROOMS = [
  { number: "101", type: "Deluxe King", guestName: "John Miller", status: "Occupied" },
  { number: "102", type: "Twin Standard", guestName: null, status: "Available" },
  { number: "103", type: "Executive Suite", guestName: "Sarah Connor", status: "Occupied" },
  { number: "104", type: "Deluxe King", guestName: null, status: "Dirty" },
];

async function sendDailyHotelReport(targetEmail?: string) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const requests = await prisma.serviceRequest.findMany({
    where: { createdAt: { gte: startOfDay } },
    orderBy: { createdAt: "desc" },
  });

  const reviews = await prisma.guestReview.findMany({
    where: { createdAt: { gte: startOfDay } },
    orderBy: { createdAt: "desc" },
  });

  const complaints = await prisma.guestComplaint.findMany({
    where: { createdAt: { gte: startOfDay } },
    orderBy: { createdAt: "desc" },
  });

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "N/A";

  const departments = ["Housekeeping", "Room Service", "Maintenance", "Concierge"];
  const summaryRows = departments
    .map((dept) => {
      const deptReqs = requests.filter((r: any) => r.category === dept);
      const closed = deptReqs.filter((r: any) => r.status === "Completed" && r.completedAt);
      const avgMins =
        closed.length > 0
          ? Math.round(
              closed.reduce(
                (acc: number, r: any) =>
                  acc +
                  Math.max(
                    0,
                    Math.floor((new Date(r.completedAt).getTime() - new Date(r.createdAt).getTime()) / 60000)
                  ),
                0
              ) / closed.length
            )
          : 0;
      return `<tr>
        <td style="padding:8px;border:1px solid #ddd;">${dept}</td>
        <td style="padding:8px;border:1px solid #ddd;">${deptReqs.length}</td>
        <td style="padding:8px;border:1px solid #ddd;">${closed.length}</td>
        <td style="padding:8px;border:1px solid #ddd;">${avgMins} mins</td>
      </tr>`;
    })
    .join("");

  const complaintsRows = complaints
    .map(
      (c: any) => `<tr>
        <td style="padding:8px;border:1px solid #ddd;">Room ${c.room} (${c.department})</td>
        <td style="padding:8px;border:1px solid #ddd;"><strong>${c.title}</strong><br/><small>${c.details}</small></td>
        <td style="padding:8px;border:1px solid #ddd;"><small>${c.updates || "No intermediate updates"}</small></td>
        <td style="padding:8px;border:1px solid #ddd;">${c.status} ${c.resolution ? `<br/><strong>Final:</strong> ${c.resolution}` : ""}</td>
      </tr>`
    )
    .join("");

  const reviewsRows = reviews
    .map(
      (r: any) => `<tr>
        <td style="padding:8px;border:1px solid #ddd;">Room ${r.room}</td>
        <td style="padding:8px;border:1px solid #ddd;">${r.service}</td>
        <td style="padding:8px;border:1px solid #ddd;">${"⭐".repeat(r.rating)}</td>
        <td style="padding:8px;border:1px solid #ddd;">${r.comment || "-"}</td>
      </tr>`
    )
    .join("");

  const htmlReport = `
    <div style="font-family:sans-serif;color:#1e293b;">
      <h2>TAMNOVA PMS - Executive Manager Report (${new Date().toLocaleDateString()})</h2>
      <p>Requests: <strong>${requests.length}</strong> | Complaints: <strong>${complaints.length}</strong> | Rating: <strong>⭐ ${avgRating}/5</strong></p>
      
      <h3>1. Department Operations</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;margin-bottom:20px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:8px;border:1px solid #ddd;">Department</th>
            <th style="padding:8px;border:1px solid #ddd;">Total</th>
            <th style="padding:8px;border:1px solid #ddd;">Closed</th>
            <th style="padding:8px;border:1px solid #ddd;">Avg Closure</th>
          </tr>
        </thead>
        <tbody>${summaryRows}</tbody>
      </table>

      <h3>2. Guest Complaints Lifecycle Report (${complaints.length})</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;margin-bottom:20px;">
        <thead>
          <tr style="background:#fee2e2;">
            <th style="padding:8px;border:1px solid #ddd;">Room / Dept</th>
            <th style="padding:8px;border:1px solid #ddd;">Issue</th>
            <th style="padding:8px;border:1px solid #ddd;">Staff Action Log</th>
            <th style="padding:8px;border:1px solid #ddd;">Status & Resolution</th>
          </tr>
        </thead>
        <tbody>${complaintsRows || '<tr><td colspan="4" style="padding:8px;border:1px solid #ddd;">No complaints today</td></tr>'}</tbody>
      </table>

      <h3>3. Service Ratings (${reviews.length})</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;">
        <thead>
          <tr style="background:#fef3c7;">
            <th style="padding:8px;border:1px solid #ddd;">Room</th>
            <th style="padding:8px;border:1px solid #ddd;">Service</th>
            <th style="padding:8px;border:1px solid #ddd;">Rating</th>
            <th style="padding:8px;border:1px solid #ddd;">Comment</th>
          </tr>
        </thead>
        <tbody>${reviewsRows || '<tr><td colspan="4" style="padding:8px;border:1px solid #ddd;">No service reviews today</td></tr>'}</tbody>
      </table>
    </div>
  `;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"TAMNOVA PMS Reports" <${process.env.EMAIL_USER}>`,
    to: targetEmail || process.env.MANAGER_EMAIL,
    subject: `TAMNOVA Manager Report - ${new Date().toLocaleDateString()}`,
    html: htmlReport,
  });

  return { success: true, count: requests.length };
}

const globalForCron = global as unknown as { cronStarted?: boolean };
if (!globalForCron.cronStarted) {
  cron.schedule("59 23 * * *", async () => {
    try {
      await sendDailyHotelReport();
    } catch (err) {
      console.error("Failed to send 23:59 report:", err);
    }
  });
  globalForCron.cronStarted = true;
}

export async function GET() {
  try {
    let rooms = await prisma.room.findMany({ orderBy: { number: "asc" } });
    if (rooms.length === 0) {
      await prisma.room.createMany({ data: DEFAULT_ROOMS });
      rooms = await prisma.room.findMany({ orderBy: { number: "asc" } });
    }
    const requests = await prisma.serviceRequest.findMany({ orderBy: { createdAt: "desc" } });
    const reviews = await prisma.guestReview.findMany({ orderBy: { createdAt: "desc" } });
    const complaints = await prisma.guestComplaint.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ rooms, requests, reviews, complaints });
  } catch (e) {
    return NextResponse.json({ rooms: DEFAULT_ROOMS, requests: [], reviews: [], complaints: [], error: String(e) });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.action === "createRequest") {
      const newReq = await prisma.serviceRequest.create({
        data: { room: body.room, category: body.category, details: body.details },
      });
      return NextResponse.json(newReq);
    }

    if (body.action === "createReview") {
      const newRev = await prisma.guestReview.create({
        data: {
          room: body.room,
          service: body.service || "General Service",
          rating: Number(body.rating),
          comment: body.comment || "",
        },
      });
      return NextResponse.json(newRev);
    }

    if (body.action === "createComplaint") {
      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const newComp = await prisma.guestComplaint.create({
        data: {
          room: body.room,
          department: body.department,
          title: body.title,
          details: body.details,
          severity: body.severity || "Medium",
          reportedBy: body.reportedBy || "Staff",
          updates: `[${timeStr}] Opened by ${body.reportedBy || "Staff"}`,
        },
      });
      return NextResponse.json(newComp);
    }

    if (body.action === "updateComplaintLog") {
      const existing = await prisma.guestComplaint.findUnique({ where: { id: body.id } });
      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const newEntry = `[${timeStr}] ${body.note}`;
      const combined = existing?.updates ? `${existing.updates}\n${newEntry}` : newEntry;

      const updated = await prisma.guestComplaint.update({
        where: { id: body.id },
        data: {
          updates: combined,
          status: body.closeIssue ? "Closed" : "In Progress",
          resolution: body.closeIssue ? body.note : existing?.resolution,
          resolvedAt: body.closeIssue ? new Date() : existing?.resolvedAt,
        },
      });
      return NextResponse.json(updated);
    }

    if (body.action === "updateRequest") {
      const updated = await prisma.serviceRequest.update({
        where: { id: body.id },
        data: {
          status: body.status,
          completedAt: body.status === "Completed" ? new Date() : null,
        },
      });
      return NextResponse.json(updated);
    }

    if (body.action === "updateRoom") {
      const updated = await prisma.room.update({
        where: { number: body.number },
        data: {
    if (body.action === "updateRoom") {
      const updated = await prisma.room.update({
        where: { number: body.number },
        data: {
          status: body.status,
          guestName: body.status === "Occupied" ? body.guestName || "Guest" : null,
        },
      });
      return NextResponse.json(updated);
    }

    if (body.action === "addRoom") {
      const created = await prisma.room.create({
        data: { number: body.number, type: body.type, status: "Available" },
      });
      return NextResponse.json(created);
    }

    if (body.action === "sendReportNow") {
      const result = await sendDailyHotelReport(body.email);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
