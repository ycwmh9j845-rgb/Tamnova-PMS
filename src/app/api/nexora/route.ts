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

  const requests = await prisma.serviceRequest.findMany({ where: { createdAt: { gte: startOfDay } }, orderBy: { createdAt: "desc" } });
  const reviews = await prisma.guestReview.findMany({ where: { createdAt: { gte: startOfDay } }, orderBy: { createdAt: "desc" } });
  const complaints = await prisma.guestComplaint.findMany({ where: { createdAt: { gte: startOfDay } }, orderBy: { createdAt: "desc" } });

  const avgRating = reviews.length > 0 ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1) : "N/A";
  const departments = ["Housekeeping", "Room Service", "Maintenance", "Concierge"];

  const summaryRows = departments
    .map((dept) => {
      const deptReqs = requests.filter((r: any) => r.category === dept);
      const closed = deptReqs.filter((r: any) => r.status === "Completed" && r.completedAt);
      const avgMins = closed.length > 0
        ? Math.round(closed.reduce((acc: number, r: any) => acc + Math.max(0, Math.floor((new Date(r.completedAt).getTime() - new Date(r.createdAt).getTime()) / 60000)), 0) / closed.length)
        : 0;
      return `<tr><td style="padding:8px;border:1px solid #ddd;">${dept}</td><td style="padding:8px;border:1px solid #ddd;">${deptReqs.length}</td><td style="padding:8px;border:1px solid #ddd;">${closed.length}</td><td style="padding:8px;border:1px solid #ddd;">${avgMins} mins</td></tr>`;
    })
    .join("");

  const complaintsRows = complaints
    .map((c: any) => `<tr><td style="padding:8px;border:1px solid #ddd;">Room ${c.room} (${c.department})</td><td style="padding:8px;border:1px solid #ddd;"><strong>${c.title}</strong><br/><small>${c.details}</small></td><td style="padding:8px;border:1px solid #ddd;"><small>${c.updates || "Pending"}</small></td><td style="padding:8px;border:1px solid #ddd;">${c.status} ${c.resolution ? `<br/><strong>Final:</strong> ${c.resolution}` : ""}</td></tr>`)
    .join("");

  const reviewsRows = reviews
    .map((r: any) => `<tr><td style="padding:8px;border:1px solid #ddd;">Room ${r.room}</td><td style="padding:8px;border:1px solid #ddd;">${r.service}</td><td style="padding:8px;border:1px solid #ddd;">${"⭐".repeat(r.rating)}</td><td style="padding:8px;border:1px solid #ddd;">${r.comment || "-"}</td></tr>`)
    .join("");

  const htmlReport = `
    <div style="font-family:sans-serif;color:#1e293b;">
      <h2>TAMNOVA PMS - Executive Manager Report (${new Date().toLocaleDateString()})</h2>
      <p>Requests: <strong>${requests.length}</strong> | Complaints: <strong>${complaints.length}</strong> | Rating: <strong>⭐ ${avgRating}/5</strong></p>
      <h3>1. Department Operations</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;margin-bottom:20px;">
        <thead><tr style="background:#f1f5f9;"><th style="padding:8px;border:1px solid #ddd;">Dept</th><th style="padding:8px;border:1px solid #ddd;">Total</th><th style="padding:8px;border:1px solid #ddd;">Closed</th><th style="padding:8px;border:1px solid #ddd;">Avg</th></tr></thead>
        <tbody>${summaryRows}</tbody>
      </table>
      <h3>2. Guest Complaints (${complaints.length})</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;margin-bottom:20px;">
        <thead><tr style="background:#fee2e2;"><th style="padding:8px;border:1px solid #ddd;">Room</th><th style="padding:8px;border:1px solid #ddd;">Issue</th><th style="padding:8px;border:1px solid #ddd;">Manager Log</th><th style="padding:8px;border:1px solid #ddd;">Status</th></tr></thead>
        <tbody>${complaintsRows || '<tr><td colspan="4" style="padding:8px;border:1px solid #ddd;">None</td></tr>'}</tbody>
      </table>
      <h3>3. Service Ratings (${reviews.length})</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;">
        <thead><tr style="background:#fef3c7;"><th style="padding:8px;border:1px solid #ddd;">Room</th><th style="padding:8px;border:1px solid #ddd;">Service</th><th style="padding:8px;border:1px solid #ddd;">Rating</th><th style="padding:8px;border:1px solid #ddd;">Comment</th></tr></thead>
        <tbody>${reviewsRows || '<tr><td colspan="4" style="padding:8px;border:1px solid #ddd;">None</td></tr>'}</tbody>
      </table>
    </div>
  `;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: `"TAMNOVA PMS Reports" <${process.env.EMAIL_USER}>`,
    to: targetEmail || process.env.MANAGER_EMAIL,
    subject: `TAMNOVA Manager Report - ${new Date().toLocaleDateString()}`,
    html: htmlReport,
  });

  return { success: true, count: requests.length };
}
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

  const requests = await prisma.serviceRequest.findMany({ where: { createdAt: { gte: startOfDay } }, orderBy: { createdAt: "desc" } });
  const reviews = await prisma.guestReview.findMany({ where: { createdAt: { gte: startOfDay } }, orderBy: { createdAt: "desc" } });
  const complaints = await prisma.guestComplaint.findMany({ where: { createdAt: { gte: startOfDay } }, orderBy: { createdAt: "desc" } });

  const avgRating = reviews.length > 0 ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1) : "N/A";
  const departments = ["Housekeeping", "Room Service", "Maintenance", "Concierge"];

  const summaryRows = departments
    .map((dept) => {
      const deptReqs = requests.filter((r: any) => r.category === dept);
      const closed = deptReqs.filter((r: any) => r.status === "Completed" && r.completedAt);
      const avgMins = closed.length > 0
        ? Math.round(closed.reduce((acc: number, r: any) => acc + Math.max(0, Math.floor((new Date(r.completedAt).getTime() - new Date(r.createdAt).getTime()) / 60000)), 0) / closed.length)
        : 0;
      return `<tr><td style="padding:8px;border:1px solid #ddd;">${dept}</td><td style="padding:8px;border:1px solid #ddd;">${deptReqs.length}</td><td style="padding:8px;border:1px solid #ddd;">${closed.length}</td><td style="padding:8px;border:1px solid #ddd;">${avgMins} mins</td></tr>`;
    })
    .join("");

  const complaintsRows = complaints
    .map((c: any) => `<tr><td style="padding:8px;border:1px solid #ddd;">Room ${c.room} (${c.department})</td><td style="padding:8px;border:1px solid #ddd;"><strong>${c.title}</strong><br/><small>${c.details}</small></td><td style="padding:8px;border:1px solid #ddd;"><small>${c.updates || "Pending"}</small></td><td style="padding:8px;border:1px solid #ddd;">${c.status} ${c.resolution ? `<br/><strong>Final:</strong> ${c.resolution}` : ""}</td></tr>`)
    .join("");

  const reviewsRows = reviews
    .map((r: any) => `<tr><td style="padding:8px;border:1px solid #ddd;">Room ${r.room}</td><td style="padding:8px;border:1px solid #ddd;">${r.service}</td><td style="padding:8px;border:1px solid #ddd;">${"⭐".repeat(r.rating)}</td><td style="padding:8px;border:1px solid #ddd;">${r.comment || "-"}</td></tr>`)
    .join("");

  const htmlReport = `
    <div style="font-family:sans-serif;color:#1e293b;">
      <h2>TAMNOVA PMS - Executive Manager Report (${new Date().toLocaleDateString()})</h2>
      <p>Requests: <strong>${requests.length}</strong> | Complaints: <strong>${complaints.length}</strong> | Rating: <strong>⭐ ${avgRating}/5</strong></p>
      <h3>1. Department Operations</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;margin-bottom:20px;">
        <thead><tr style="background:#f1f5f9;"><th style="padding:8px;border:1px solid #ddd;">Dept</th><th style="padding:8px;border:1px solid #ddd;">Total</th><th style="padding:8px;border:1px solid #ddd;">Closed</th><th style="padding:8px;border:1px solid #ddd;">Avg</th></tr></thead>
        <tbody>${summaryRows}</tbody>
      </table>
      <h3>2. Guest Complaints (${complaints.length})</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;margin-bottom:20px;">
        <thead><tr style="background:#fee2e2;"><th style="padding:8px;border:1px solid #ddd;">Room</th><th style="padding:8px;border:1px solid #ddd;">Issue</th><th style="padding:8px;border:1px solid #ddd;">Manager Log</th><th style="padding:8px;border:1px solid #ddd;">Status</th></tr></thead>
        <tbody>${complaintsRows || '<tr><td colspan="4" style="padding:8px;border:1px solid #ddd;">None</td></tr>'}</tbody>
      </table>
      <h3>3. Service Ratings (${reviews.length})</h3>
      <table style="border-collapse:collapse;width:100%;max-width:700px;text-align:left;">
        <thead><tr style="background:#fef3c7;"><th style="padding:8px;border:1px solid #ddd;">Room</th><th style="padding:8px;border:1px solid #ddd;">Service</th><th style="padding:8px;border:1px solid #ddd;">Rating</th><th style="padding:8px;border:1px solid #ddd;">Comment</th></tr></thead>
        <tbody>${reviewsRows || '<tr><td colspan="4" style="padding:8px;border:1px solid #ddd;">None</td></tr>'}</tbody>
      </table>
    </div>
  `;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: `"TAMNOVA PMS Reports" <${process.env.EMAIL_USER}>`,
    to: targetEmail || process.env.MANAGER_EMAIL,
    subject: `TAMNOVA Manager Report - ${new Date().toLocaleDateString()}`,
    html: htmlReport,
  });

  return { success: true, count: requests.length };
}
